import { DataTexture, Frustum, FloatType, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, MeshDepthMaterial, RGBAFormat, Sphere, type BufferGeometry, type Camera, type Color, type IUniform, type MeshStandardMaterial, type SkinnedMesh } from 'three'
import { LAYER } from '@/shared/config/scene'

// Everybody but the player is drawn together: one call for all who share a body, and one table that says how each of them
// stands. A material and a skeleton of their own for every single person took more time than the whole landscape.

/** One person among the others. */
export interface Member {
  /** Where the feet are. */
  root: Group
  hip: number
  /** The model for the present distance. Its skeleton says how they stand. */
  mesh: SkinnedMesh
  material: MeshStandardMaterial
  shadow: boolean
  shirt: Color
  trousers: Color
  tan: number
  /** Set after every movement. */
  moved: boolean
  /** Whether they were in the picture last time. */
  seen: boolean
}

/** Texels at the start of a row: where the person is (3), shirt and tan, trousers. */
const HEAD = 5
const BONES_MOST = 96, WIDE = HEAD + BONES_MOST * 3
/** Of one body at one distance. More are never close together. */
const MOST = 64
const ROWS = 192

const table = new DataTexture(new Float32Array(WIDE * ROWS * 4), WIDE, ROWS, RGBAFormat, FloatType), rows = table.image.data as unknown as Float32Array
const poses: IUniform<DataTexture> = { value: table }

const VERTEX = /* glsl */ `
  attribute vec4 skinIndex, skinWeight; attribute float aRow; uniform highp sampler2D uPoses;
  vec4 rowAt(int x) { return texelFetch(uPoses, ivec2(x, int(aRow)), 0); }
  mat3x4 poseOf(float bone) { int x = ${HEAD} + int(bone) * 3; return mat3x4(rowAt(x), rowAt(x + 1), rowAt(x + 2)); }`
const POSE = 'mat3x4 pose = poseOf(skinIndex.x) * skinWeight.x + poseOf(skinIndex.y) * skinWeight.y + poseOf(skinIndex.z) * skinWeight.z + poseOf(skinIndex.w) * skinWeight.w, place = mat3x4(rowAt(0), rowAt(1), rowAt(2));'

/** Has a vertex shader look up its person in the table. */
function lookUp(shader: { uniforms: Record<string, IUniform>; vertexShader: string }) {
  shader.uniforms.uPoses = poses
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>${VERTEX}`)
    .replace('#include <skinbase_vertex>', POSE)
    .replace('#include <skinnormal_vertex>', 'objectNormal = vec4(vec4(objectNormal, 0.0) * pose, 0.0) * place;')
    .replace('#include <skinning_vertex>', 'transformed = vec4(vec4(transformed, 1.0) * pose, 1.0) * place;')
}

/** Lets a material for one person dress everybody: the colours come from the table. */
export function shared(material: MeshStandardMaterial) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey()
  material.onBeforeCompile = (shader, gl) => {
    before.call(material, shader, gl)
    lookUp(shader)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float uTan; varying vec3 uShirt, uTrousers;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 one = rowAt(3); uShirt = one.rgb; uTan = one.a; uTrousers = rowAt(4).rgb; }')
    shader.fragmentShader = shader.fragmentShader.replace('uniform float uBig, uTan;', 'uniform float uBig; varying float uTan;').replace('uniform float uTan;', 'varying float uTan;').replace('uniform vec3 uShirt, uTrousers;', 'varying vec3 uShirt, uTrousers;')
  }
  material.customProgramCacheKey = () => `${key} crowd`
  return material
}

interface Troop { mesh: Mesh<InstancedBufferGeometry>; row: InstancedBufferAttribute; /** From the packed points to each bone at rest, in rows. */ rest: Matrix4[]; here: Member[]; shadows: number }
const troops = new Map<BufferGeometry, Troop>(), members = new Set<Member>()
/** Goes into the scene. Has the name of the people, because some pictures are taken without them. */
export const crowd = new Group()
crowd.name = LAYER.people
crowd.matrixAutoUpdate = false

function troopOf({ mesh: { geometry, skeleton, bindMatrix }, material }: Member) {
  const known = troops.get(geometry)
  if (known) return known
  if (skeleton.bones.length > BONES_MOST) throw new Error(`${skeleton.bones.length} bones are too many`)
  const shape = new InstancedBufferGeometry(), row = new InstancedBufferAttribute(new Float32Array(MOST).fill(-1), 1)
  shape.setIndex(geometry.index)
  for (const [name, attribute] of Object.entries(geometry.attributes)) shape.setAttribute(name, attribute)
  shape.setAttribute('aRow', row)
  shape.instanceCount = 0
  const mesh = new Mesh(shape, material), dark = new MeshDepthMaterial(), troop: Troop = { mesh, row, rest: skeleton.boneInverses.map((inverse) => inverse.clone().multiply(bindMatrix)), here: [], shadows: 0 }
  dark.onBeforeCompile = lookUp
  dark.customProgramCacheKey = () => 'crowd shadow'
  mesh.customDepthMaterial = dark
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = false
  mesh.castShadow = mesh.receiveShadow = true
  // Those with a shadow stand first in the row.
  mesh.onBeforeShadow = () => { shape.instanceCount = troop.shadows }
  mesh.onAfterShadow = () => { shape.instanceCount = troop.here.length }
  crowd.add(mesh)
  troops.set(geometry, troop)
  return troop
}

/** Returns how to leave. */
export function join(member: Member, levels: Iterable<SkinnedMesh>) {
  for (const mesh of levels) troopOf({ ...member, mesh })          // so that the shaders are made before anybody is seen
  members.add(member)
  return () => { members.delete(member) }
}

const one = new Matrix4(), eye = new Frustum(), ball = new Sphere(), kept = new WeakMap<Member, { mesh: SkinnedMesh; pose: Float32Array }>()

/** The first three rows of a matrix, as the shader reads them. */
function write({ elements: e }: Matrix4, to: Float32Array, at: number) {
  for (let i = 0; i < 3; i++) { to[at + i * 4] = e[i]!; to[at + i * 4 + 1] = e[i + 4]!; to[at + i * 4 + 2] = e[i + 8]!; to[at + i * 4 + 3] = e[i + 12]! }
}

/** How somebody stands, worked out again only after they have moved. */
function poseOf(member: Member, { rest }: Troop) {
  let last = kept.get(member)
  if (last && !member.moved && last.mesh === member.mesh) return last.pose
  const { bones } = member.mesh.skeleton
  if (last?.pose.length !== bones.length * 12) kept.set(member, (last = { mesh: member.mesh, pose: new Float32Array(bones.length * 12) }))
  last.mesh = member.mesh
  member.moved = false
  for (const [i, bone] of bones.entries()) write(one.multiplyMatrices(bone.matrixWorld, rest[i]!), last.pose, i * 12)
  return last.pose
}

const shown = ({ root }: Member) => { for (let thing: Group['parent'] = root; thing; thing = thing.parent) if (!thing.visible) return false; return true }

/** Writes down where everybody is. `everyone` leaves nobody out who is behind the camera, for pictures through another one. */
export function gather(camera: Camera, everyone = false) {
  camera.updateMatrixWorld()
  eye.setFromProjectionMatrix(one.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
  for (const troop of troops.values()) troop.here.length = 0
  for (const member of members) {
    member.seen = false
    if (!shown(member)) continue
    member.root.updateWorldMatrix(true, false)
    const { matrixWorld } = member.root, size = matrixWorld.getMaxScaleOnAxis()
    ball.center.set(0, member.hip, 0).applyMatrix4(matrixWorld)
    ball.radius = member.hip * 1.35 * size + 0.6
    member.seen = everyone || eye.intersectsSphere(ball)
    if (member.seen || member.shadow) troopOf(member).here.push(member)
  }
  let row = 0
  for (const troop of troops.values()) {
    const { mesh, here, row: where } = troop, places = where.array as Float32Array
    here.sort((a, b) => Number(b.shadow) - Number(a.shadow))
    here.length = Math.min(here.length, MOST, ROWS - row)
    troop.shadows = here.filter(({ shadow }) => shadow).length
    let changed = false
    for (const [i, member] of here.entries()) {
      const at = row * WIDE * 4
      write(member.root.matrixWorld, rows, at)
      member.shirt.toArray(rows, at + 12)
      rows[at + 15] = member.tan
      member.trousers.toArray(rows, at + 16)
      rows.set(poseOf(member, troop), at + HEAD * 4)
      if (places[i] !== row) { places[i] = row; changed = true }
      row++
    }
    if (changed) where.needsUpdate = true
    mesh.geometry.instanceCount = here.length
    mesh.visible = here.length > 0
  }
  if (row) table.needsUpdate = true
  return row
}

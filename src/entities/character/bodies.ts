import { BufferAttribute, Matrix4, Mesh, MeshStandardMaterial, SkinnedMesh, Vector3, type Bone, type BufferGeometry, type Object3D, type Texture } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { BodyName } from '@/shared/config/look'
import gearUrl from './assets/gear.glb?url'
import helmetUrl from './assets/helmet.glb?url'

const files = import.meta.glob<string>(['./assets/*.glb', '!./assets/gear.glb', '!./assets/helmet.glb'], { eager: true, query: '?url', import: 'default' })
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

export interface BodyModel {
  scene: Object3D
  colour: Texture
  relief: Texture
  /** From the packed corner points to metres, at rest. */
  rest: Matrix4
  /** Average brightness of what covers the upper body and the legs, so that other colours keep the folds. */
  shirt: number
  trousers: number
  hip: number
  /** Whether the points have colours of their own. */
  painted: boolean
}
export interface Gear { pack: BufferGeometry; hat: BufferGeometry; helmet: BufferGeometry }

/** Where clothes end, in metres. The shaders in figure.ts use the same numbers. */
export const WAIST = 0.98, ANKLE = 0.06, COLLAR = 1.7

function brightness(mesh: SkinnedMesh, rest: Matrix4, colour: Texture, hip: number) {
  const canvas = document.createElement('canvas'), size = 160, sums = { shirt: [0, 0], trousers: [0, 0] }
  canvas.width = size * 2.5
  canvas.height = size
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  pen.drawImage(colour.image as CanvasImageSource, 0, 0, canvas.width, size)
  const { data } = pen.getImageData(0, 0, canvas.width, size), position = mesh.geometry.getAttribute('position'), uv = mesh.geometry.getAttribute('uv'), at = new Vector3(), big = hip / 0.9
  const linear = (value: number) => (value / 255) ** 2.2
  for (let i = 0; i < position.count; i += 3) {
    at.fromBufferAttribute(position, i).applyMatrix4(rest)
    const u = uv.getX(i), kind = u > 0.4 || Math.abs(at.x) > 0.6 * big ? null : at.y > WAIST * big && at.y < COLLAR * big ? sums.shirt : at.y > ANKLE * big && at.y < WAIST * big ? sums.trousers : null
    if (!kind) continue
    const p = (Math.min(Math.floor(uv.getY(i) * size), size - 1) * canvas.width + Math.floor(u * canvas.width)) * 4
    kind[0]! += 0.2126 * linear(data[p]!) + 0.7152 * linear(data[p + 1]!) + 0.0722 * linear(data[p + 2]!)
    kind[1]!++
  }
  const mean = ([sum, count]: number[]) => Math.max(sum! / Math.max(count!, 1), 0.01)
  return { shirt: mean(sums.shirt), trousers: mean(sums.trousers) }
}

const bodies = new Map<BodyName, Promise<BodyModel>>()
export function loadBody(name: BodyName): Promise<BodyModel> {
  let body = bodies.get(name)
  if (!body) {
    body = loader.loadAsync(files[`./assets/${name}.glb`]!).then(({ scene }) => {
      scene.updateMatrixWorld(true)
      let first: SkinnedMesh | undefined, pelvis: Bone | undefined
      scene.traverse((object) => {
        if ((object as Bone).isBone && object.name.endsWith('Pelvis')) pelvis = object as Bone
        if ((object as SkinnedMesh).isSkinnedMesh) {
          const mesh = object as SkinnedMesh
          if (mesh.name === 'near' || !first) first = mesh
        }
      })
      if (!first || !pelvis) throw new Error(`${name} is not a person`)
      const { map, normalMap } = first.material as MeshStandardMaterial, rest = new Matrix4().multiplyMatrices(first.skeleton.bones[0]!.matrixWorld, first.skeleton.boneInverses[0]!).multiply(first.bindMatrix)
      const hip = pelvis.getWorldPosition(new Vector3()).y
      map!.anisotropy = 4
      return { scene, colour: map!, relief: normalMap!, rest, hip, painted: first.geometry.hasAttribute('color'), ...brightness(first, rest, map!, hip) }
    })
    bodies.set(name, body)
  }
  return body
}

let gear: Promise<Gear> | undefined
export const loadGear = () => (gear ??= Promise.all([loader.loadAsync(gearUrl), loader.loadAsync(helmetUrl)]).then(([worn, ridden]) => {
  const find = (name: string, { scene } = worn) => {
    const mesh = scene.getObjectByName(name)
    if (!(mesh instanceof Mesh)) throw new Error(`There is no ${name}`)
    mesh.updateMatrixWorld(true)
    const { geometry, matrixWorld } = mesh as Mesh<BufferGeometry>
    // Unpacked once: these few points are then ordinary metres.
    const points = geometry.getAttribute('position'), plain = geometry.clone(), at = new Vector3(), metres = new Float32Array(points.count * 3)
    for (let i = 0; i < points.count; i++) at.fromBufferAttribute(points, i).applyMatrix4(matrixWorld).toArray(metres, i * 3)
    plain.setAttribute('position', new BufferAttribute(metres, 3))
    return plain
  }
  return { pack: find('pack'), hat: find('hat'), helmet: find('helmet', ridden) }
}))

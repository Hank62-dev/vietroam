import { Bone, Color, CylinderGeometry, DetachedBindMode, type BufferGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Object3D, Quaternion, Sphere, Vector2, Vector3, type SkinnedMesh } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Look } from '@/shared/config/look'
import { clamp, easeShare } from '@/shared/lib/math'
import { ANKLE, COLLAR, WAIST, type BodyModel, type Gear } from './bodies'
import { BONES, PELVIS, RECORDED_HIP, type Clip } from './moves'

/** Movements on the spot. Without one, people stand, walk or run, whatever their speed asks for. */
export type Act = 'sit' | 'look' | 'table' | 'eat' | 'drink' | 'talk' | 'phone' | 'picture' | 'crouch' | 'work' | 'ride' | 'breathe'

export interface Motion {
  speed: number
  grounded: boolean
  act?: Act | null
  /** Where the hands hold on, seen from the feet. */
  hands?: { left: Vector3; right: Vector3 }
  /** Where the backpack stands while its owner sits, seen from the feet. */
  pack?: Vector3
}

const SEATED = new Set<Act>(['sit', 'look', 'table', 'eat', 'drink'])

const CLIP: Partial<Record<Act, string>> = { eat: 'table', ride: 'sit' }
/** Only the men were recorded doing everything. The skeletons are the same. */
const either = (moves: Map<string, Clip>, kind: 'm' | 'f', name: string) => moves.get(`${kind}-${name}`) ?? moves.get(`m-${name}`)!

const from = new Quaternion(), to = new Quaternion(), a = new Vector3(), b = new Vector3(), c = new Vector3(), aim = new Vector3(), bend = new Vector3(), want = new Vector3(), turn = new Quaternion(), above = new Quaternion(), inverse = new Quaternion()

/** Skin in the sun, and clothes in other colours: what is cloth is known from where it was at rest. */
function dress(material: MeshStandardMaterial, { rest, shirt, trousers, hip }: BodyModel, look: Look) {
  const uniforms = {
    uRest: { value: rest }, uBig: { value: hip / 0.9 }, uTan: { value: look.tan ?? 0.35 },
    uShirt: { value: new Color(look.shirt ?? '#ffffff').multiplyScalar(look.shirt ? 1 : 0) }, uTrousers: { value: new Color(look.trousers ?? '#ffffff').multiplyScalar(look.trousers ? 1 : 0) }, uMeans: { value: new Vector2(shirt, trousers) },
  }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uRest; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = (uRest * vec4(position, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform float uBig, uTan; uniform vec2 uMeans; uniform vec3 uShirt, uTrousers;')
      .replace('#include <map_fragment>', /* glsl */ `#include <map_fragment>
        {
          vec3 c = diffuseColor.rgb; vec3 at = vRest / uBig;
          float ratio = c.r / max(c.g, 0.001), warm = c.g / max(c.b, 0.001), skin = smoothstep(1.15, 1.3, ratio) * smoothstep(2.9, 2.4, ratio) * smoothstep(1.02, 1.12, warm) * smoothstep(0.02, 0.08, c.r);
          bool body = vMapUv.x < 0.4;
          // Folds keep their shadows, but bright stripes calm down.
          float cloth = body && abs(at.x) < 0.64 ? (at.y < 1.0 && abs(at.x) < 0.36 && uTrousers.r > 0.0 ? 1.0 : 1.0 - skin) : 0.0, light = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float top = smoothstep(${WAIST - 0.012}, ${WAIST + 0.012}, at.y) * step(at.y, ${COLLAR.toFixed(2)}), low = smoothstep(${ANKLE - 0.01}, ${ANKLE + 0.02}, at.y) * (1.0 - smoothstep(${WAIST - 0.012}, ${WAIST + 0.012}, at.y));
          if (uShirt.r + uShirt.g + uShirt.b > 0.0) c = mix(c, uShirt * pow(light / uMeans.x, 0.6), cloth * top);
          if (uTrousers.r + uTrousers.g + uTrousers.b > 0.0) c = mix(c, uTrousers * pow(light / uMeans.y, 0.6), cloth * low);
          c *= mix(vec3(1.0), vec3(0.70, 0.62, 0.55), skin * uTan * (body ? step(cloth * (top + low), 0.5) : 1.0));
          diffuseColor.rgb = c;
        }`)
  }
  material.customProgramCacheKey = () => 'person'
  return material
}

let gearMaterial: MeshStandardMaterial | undefined
/** Canvas, leather, brass: roughness and metal come with each point. */
function materialOfGear() {
  if (gearMaterial) return gearMaterial
  gearMaterial = new MeshStandardMaterial({ vertexColors: true })
  gearMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uv1; varying vec2 vKind, vWeave;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind = vec2(uv1.x, 1.0 - uv1.y); vWeave = uv;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vKind, vWeave;')
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        vec2 thread = vWeave * 70.0; float fine = 1.0 - smoothstep(0.15, 0.6, max(fwidth(thread.x), fwidth(thread.y)));
        float weave = sin(thread.x * 6.2832) * sin(thread.y * 6.2832) + 0.5 * sin((thread.x + thread.y) * 3.1416);
        diffuseColor.rgb *= 1.0 + fine * 0.16 * weave * smoothstep(0.9, 0.94, vKind.x);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vKind.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(vKind.y, 0.0, 1.0);')
  }
  return gearMaterial
}

const coats = new Map<string, MeshStandardMaterial>()
/** Shiny paint. The dark parts of a helmet stay dark. */
function coat(color: string) {
  let paint = coats.get(color)
  if (!paint) coats.set(color, (paint = new MeshStandardMaterial({ vertexColors: true, color, roughness: 0.3 })))
  return paint
}

/** Steps between the nearest, the middle and the farthest model, in metres. */
const NEAR = 9, FAR = 34
/** Farther away a shadow is only a few pixels. */
const SHADOW = 30

/** A body that moves. `update` puts it into the pose of the moment. */
export function createFigure(body: BodyModel, moves: Map<string, Clip>, look: Look, gear: Gear | null, offset: number) {
  // The skeleton stays out of the scene: three.js would walk through eighty bones for everyone in every frame. Its space is
  // that of the feet, and it is only worked out anew when the person moves.
  const root = new Group(), scene = clone(body.scene), kind = look.body.includes('female') ? 'f' : 'm', size = body.hip / RECORDED_HIP[kind]
  scene.rotation.y = Math.PI                                       // the models look towards +z
  const levels = new Map<string, SkinnedMesh>(), bones = new Map<string, Bone>(), material = dress(new MeshStandardMaterial({ map: body.colour, normalMap: body.relief, roughness: 0.78, alphaTest: 0.4 }), body, look)
  scene.traverse((object) => {
    if ((object as Bone).isBone) bones.set(object.name, object as Bone)
    if ((object as SkinnedMesh).isSkinnedMesh) levels.set(object.name, object as SkinnedMesh)
  })
  for (const mesh of levels.values()) {
    mesh.material = material
    mesh.receiveShadow = true
  }
  scene.updateMatrixWorld(true)
  // Whoever moves stays inside this ball, which spares three.js from looking at every point.
  for (const mesh of levels.values()) mesh.boundingSphere = new Sphere(new Vector3(0, body.hip, 0), body.hip * 1.35).applyMatrix4(mesh.bindMatrix.clone().invert())
  for (const mesh of levels.values()) {
    mesh.bindMode = DetachedBindMode
    mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert()
    mesh.matrixAutoUpdate = false
    root.add(mesh)
    mesh.matrix.copy(mesh.bindMatrix)
  }
  const list = BONES.map((name) => bones.get(name) ?? new Bone()), pelvis = bones.get(PELVIS)!, holder = pelvis.parent!, hold = (name: string) => bones.get(name)!
  const holderTurn = scene.getWorldQuaternion(new Quaternion()).invert().multiply(holder.getWorldQuaternion(new Quaternion())).invert(), holderScale = holder.getWorldScale(new Vector3()).x, holderAt = scene.worldToLocal(holder.getWorldPosition(new Vector3()))

  /** Things that go along with a bone. */
  const worn: { mesh: Mesh; bone: Bone; at: Matrix4 }[] = []
  const wear = (geometry: BufferGeometry, bone: Bone, skin = materialOfGear(), at = new Vector3()) => {
    const mesh = new Mesh(geometry, skin)
    mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    root.add(mesh)
    worn.push({ mesh, bone, at: new Matrix4().copy(bone.matrixWorld).invert().multiply(new Matrix4().makeRotationY(Math.PI).multiply(new Matrix4().setPosition(at))) })
    return mesh
  }
  /** Made for the head of a man of 1.83 m. */
  const onHead = (geometry: BufferGeometry, skin?: MeshStandardMaterial) => {
    const head = hold('Bip01_Head').getWorldPosition(new Vector3())
    wear(geometry, hold('Bip01_Head'), skin, new Vector3(0, Math.abs(body.hip / 0.8952 - 1) > 0.01 ? head.y - 1.587 : 0, 0))
  }
  if (gear && look.hat) onHead(gear.hat)
  if (gear && look.helmet) onHead(gear.helmet, coat(look.helmet))
  const onBack = gear && look.backpack ? wear(gear.pack, hold('Bip01_Spine2')) : null, put = gear && onBack ? new Mesh(gear.pack, materialOfGear()) : null
  let packFoot = 0
  if (put) {
    gear!.pack.computeBoundingBox()
    packFoot = gear!.pack.boundingBox!.min.y
    put.castShadow = put.receiveShadow = true
    put.visible = false
    root.add(put)
  }
  // Two chopsticks, from the fingers (at the origin) to their tips at -z.
  let sticks: Mesh | null = null
  const takeSticks = () => {
    if (!sticks) {
      const one = new CylinderGeometry(0.0034, 0.0022, 0.23, 6).rotateX(Math.PI / 2).translate(0, 0, -0.085)
      sticks = new Mesh(mergeGeometries([one.clone().rotateY(0.035).translate(0.006, 0, 0), one.rotateY(-0.035).translate(-0.006, 0, 0)])!, new MeshStandardMaterial({ color: '#7a3f22', roughness: 0.5 }))
      sticks.castShadow = true
      root.add(sticks)
    }
    return sticks
  }

  let now = either(moves, kind, 'idle'), before = now, time = offset % now.duration, timeBefore = 0, mix = 1, sinceStart = offset, air = 0

  function sample(clip: Clip, at: number, i: number, out: Quaternion) {
    const f = clamp(at / clip.duration, 0, 1) * (clip.frames - 1), low = Math.min(Math.floor(f), clip.frames - 2), base = (low * BONES.length + i) * 4
    from.fromArray(clip.turns, base)
    return out.fromArray(clip.turns, base + BONES.length * 4).slerp(from, 1 - (f - low))
  }
  function place(clip: Clip, at: number, out: Vector3) {
    const f = clamp(at / clip.duration, 0, 1) * (clip.frames - 1), low = Math.min(Math.floor(f), clip.frames - 2)
    return out.fromArray(clip.pelvis, low * 3).lerp(b.fromArray(clip.pelvis, low * 3 + 3), f - low)
  }

  /** Bends an arm so that the hand is at `target`, seen from the feet. The elbow points down and outwards. */
  function reach(side: 'L' | 'R', target: Vector3, share: number) {
    const upper = hold(`Bip01_${side}_UpperArm`), fore = hold(`Bip01_${side}_Forearm`), hand = hold(`Bip01_${side}_Hand`)
    upper.updateWorldMatrix(true, false); fore.updateWorldMatrix(false, false); hand.updateWorldMatrix(false, false)
    upper.getWorldPosition(a); fore.getWorldPosition(b); hand.getWorldPosition(c)
    const long = a.distanceTo(b), short = b.distanceTo(c)
    want.copy(c).lerp(target, share)
    aim.copy(want).sub(a)
    const away = clamp(aim.length(), Math.abs(long - short) + 0.01, long + short - 0.002)
    aim.normalize()
    bend.set(side === 'L' ? -0.55 : 0.55, -1, 0.25)
    bend.addScaledVector(aim, -bend.dot(aim)).normalize()
    const along = (long * long + away * away - short * short) / (2 * away), aside = Math.sqrt(Math.max(long * long - along * along, 0))
    const elbow = a.clone().addScaledVector(aim, along).addScaledVector(bend, aside), end = a.clone().addScaledVector(aim, away)
    point(upper, b.sub(a), elbow.clone().sub(a))
    fore.updateWorldMatrix(true, false); hand.updateWorldMatrix(false, false)
    fore.getWorldPosition(b); hand.getWorldPosition(c)
    point(fore, c.sub(b), end.sub(b))
  }
  /** Turns a bone in the world so that `is` becomes `should`. */
  function point(bone: Object3D, is: Vector3, should: Vector3) {
    turn.setFromUnitVectors(is.normalize(), should.normalize())
    bone.getWorldQuaternion(to)
    bone.parent!.getWorldQuaternion(above)
    bone.quaternion.copy(inverse.copy(above).invert()).multiply(turn).multiply(to)
  }

  return {
    root,
    bones,
    /** `away` is the distance from the eye. */
    update(delta: number, { speed, grounded, act, hands, pack }: Motion, away: number) {
      const level = away < NEAR || look.backpack ? 'near' : away < FAR ? 'middle' : 'far'
      for (const [name, mesh] of levels) { mesh.visible = name === level; mesh.castShadow = away < SHADOW }
      for (const { mesh } of worn) mesh.castShadow = away < SHADOW
      sinceStart += delta

      const gait = !act && speed > 0.12, name = act ? CLIP[act] ?? act : gait ? (speed < 1.05 ? 'stroll' : speed < 2.35 ? 'walk' : 'run') : 'idle', next = either(moves, kind, name)
      if (next !== now) {
        const phase = now.speed && next.speed ? (time / now.duration - now.lead + next.lead + 2) % 1 : act ? 0 : (offset * 0.37) % 1
        before = now; timeBefore = time; now = next; time = phase * next.duration; mix = 0
      }
      const pace = (clip: Clip) => (clip.speed ? clamp(speed / clip.speed / size, 0.5, 2.1) : 1)
      time += delta * pace(now)
      if (act === 'picture' || act === 'drink') time = act === 'drink' ? time % now.duration : Math.min(time, now.duration)
      else time %= now.duration
      if (mix < 1) { mix = Math.min(mix + delta / (act || before.name.includes('sit') || before.name.includes('table') ? 0.55 : 0.22), 1); timeBefore = (timeBefore + delta * pace(before)) % before.duration }
      const share = mix * mix * (3 - 2 * mix)

      for (const [i, bone] of list.entries()) {
        sample(now, time, i, to)
        if (share < 1) { turn.copy(to); sample(before, timeBefore, i, to); to.slerp(turn, share) }
        bone.quaternion.copy(to)
      }
      place(now, time, c)
      if (share < 1) { aim.copy(c); place(before, timeBefore, c); c.lerp(aim, share) }
      pelvis.quaternion.premultiply(holderTurn)
      air += ((grounded ? 0 : 1) - air) * easeShare(12, delta)
      c.multiplyScalar(size)
      pelvis.position.copy(c.sub(holderAt).applyQuaternion(holderTurn).divideScalar(holderScale))
      if (air > 0.02) for (const [bone, angle] of [['Bip01_L_Calf', -0.7], ['Bip01_R_Calf', -0.35]] as const) hold(bone).rotateZ(angle * air)

      if (onBack && put) {
        const down = !!act && SEATED.has(act) && share > 0.45
        onBack.visible = !down
        put.visible = down
        if (down) { put.position.copy(pack ?? put.position.set(0.55, 0, 0)); put.position.y -= packFoot; put.position.z -= 0.2 }
      }
      if (sticks) sticks.visible = act === 'eat' && share > 0.6
      if (away < FAR) guideHands()
      scene.updateMatrixWorld(true)
      for (const { mesh, bone, at } of worn) mesh.matrix.multiplyMatrices(bone.matrixWorld, at)

      /** Hands that have to be in a certain place. */
      function guideHands() {
      if (act === 'eat') {
        // From the bowl to the mouth and back, with a pause to chew.
        const beat = (sinceStart * 0.32) % 1, lift = clamp(Math.min(beat / 0.16, (0.46 - beat) / 0.16), 0, 1), eased = lift * lift * (3 - 2 * lift)
        hold('Bip01_Head').rotateZ(-0.22 + 0.1 * eased)
        const mouth = hold('Bip01_Head').getWorldPosition(new Vector3()).add(want.set(0.01, 0.045, -0.135)), tip = new Vector3(0.02, 0.80, -0.44).lerp(mouth, eased)
        // The hand holds the sticks behind their tips: above the bowl, and beside the mouth.
        const fingers = tip.clone().add(new Vector3(0.045, 0.13, 0.085).lerp(want.set(0.1, -0.075, -0.1), eased)), wrist = fingers.clone().add(want.set(0.05, 0.0, 0.085))
        reach('R', wrist, share)
        const pair = takeSticks()
        pair.visible = share > 0.6
        pair.position.copy(fingers)
        pair.quaternion.setFromUnitVectors(want.set(0, 0, -1), tip.sub(fingers).normalize())
        reach('L', new Vector3(-0.16, 0.78, -0.36), share)
      }
      if (hands) { reach('L', hands.left, 1); reach('R', hands.right, 1) }
      }
    },
    dispose() { material.dispose(); for (const mesh of levels.values()) mesh.skeleton.dispose() },
  }
}
export type Figure = ReturnType<typeof createFigure>

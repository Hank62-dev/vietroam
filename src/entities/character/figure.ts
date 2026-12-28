import { Bone, Color, CylinderGeometry, DetachedBindMode, type BufferGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Object3D, Quaternion, Sphere, Vector2, Vector3, type SkinnedMesh } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { isWoman, type Look } from '@/shared/config/look'
import { gameClock } from '@/shared/lib/game-clock'
import { clamp, easeShare } from '@/shared/lib/math'
import { ANKLE, COLLAR, WAIST, type BodyModel, type Gear } from './bodies'
import { join, shared, type Member } from './gathering'
import { createHolding, staffOnPack, TOOL_REACH, type Holding } from './holdings'
import { BONES, PELVIS, RECORDED_HIP, type Clip } from './moves'
import { strokeAt } from './strokes'

/** Movements on the spot. Without one, people stand, walk or run, whatever their speed asks for. */
export type Act = 'tell' | 'hail' | 'bow' | 'listen' | 'sit' | 'look' | 'table' | 'eat' | 'drink' | 'talk' | 'phone' | 'picture' | 'crouch' | 'work' | 'ride' | 'breathe' | 'swim' | 'tread' | 'snack' | 'dig' | 'chop' | 'light' | 'map' | 'row' | 'mount' | 'plant' | 'gather' | 'pour' | 'pick' | 'hang' | 'beat' | 'fish' | 'lie' | 'scull' | 'stretch' | 'kite'
/** What somebody with a rod is doing. */
export type Angling = 'cast' | 'wait' | 'bite' | 'reel' | 'caught'

/** The end of the player's fishing rod, in the world. */
export const rodTip = new Vector3()

export interface Motion {
  speed: number
  grounded: boolean
  act?: Act | null
  /** Eats without chopsticks. */
  byHand?: boolean
  /** Where the hands hold on, seen from the feet. */
  hands?: { left: Vector3; right: Vector3 }
  /** On a motorbike: to the left, and forwards under the brake; `foot` is 1 with a foot on the ground. */
  ride?: { lean: number; steer: number; push: number; foot: number }
  /** Where the backpack stands while its owner sits, seen from the feet, and how it is turned. */
  pack?: Vector3
  packTurn?: Quaternion
  /** Strokes since the start, for someone who swims; `crawl` is 0 for breaststroke and 1 for crawl. */
  stroke?: number
  crawl?: number
  /** What is in the hands, and how many seconds ago it was taken. */
  holding?: Holding | null
  beat?: number
  /** For someone who fishes: at what they are, and how tight the line is, 0 to 1. */
  angling?: Angling
  strain?: number
}

/** The hand in breaststroke, every quarter: outwards, towards the head, to the front. */
const STROKE: [number, number, number][] = [[0.09, 1.95, -0.12], [0.5, 1.72, -0.2], [0.3, 1.3, -0.34], [0.12, 1.42, -0.3]]
const aimAt = new Vector3(), crawling = new Vector3(), outward = new Vector3(), sole = new Quaternion()
/** Seconds in which one movement turns into the next. */
const BLEND = 0.38

/** Where the hands go in the morning exercise: aside, up, back. */
const STRETCH = [[0.2, 0.82, -0.26], [0.2, 1.36, -0.5], [0.17, 1.92, -0.12], [0.62, 1.3, -0.06]] as const

const SEATED = new Set<Act>(['sit', 'look', 'table', 'eat', 'drink'])

const CLIP: Partial<Record<Act, string>> = { tell: 'talk', hail: 'idle', bow: 'idle', listen: 'idle', eat: 'table', ride: 'sit', swim: 'idle', tread: 'idle', snack: 'idle', lie: 'idle', scull: 'idle', dig: 'idle', chop: 'idle', light: 'crouch', map: 'idle', row: 'sit', mount: 'sit', plant: 'crouch', gather: 'crouch', pour: 'idle', pick: 'idle', hang: 'idle', beat: 'idle', fish: 'idle', stretch: 'idle', kite: 'idle' }
/** Only the men were recorded doing everything. The skeletons are the same. */
const either = (moves: Map<string, Clip>, kind: 'm' | 'f', name: string) => moves.get(`${kind}-${name}`) ?? moves.get(`m-${name}`)!

/** What the hands do while somebody speaks, seen from the feet: outwards, up, back. */
const GESTURES: { left?: [number, number, number]; right?: [number, number, number]; turn?: number }[] = [
  { right: [0.26, 1.14, -0.38] }, { left: [0.27, 1.1, -0.36], right: [0.27, 1.1, -0.36] }, { right: [0.05, 1.27, -0.19] },
  { right: [0.62, 1.3, -0.34], turn: -0.16 }, { left: [0.24, 1.16, -0.38] }, { left: [0.09, 1.1, -0.33], right: [0.09, 1.15, -0.35] },
]
const GESTURE_SECONDS = 2.5
/** How long a greeting takes. */
export const HAIL_SECONDS = 1.9, BOW_SECONDS = 1.7
/** How long the paper map is read before it is folded. */
export const MAP_SECONDS = 17.5

const from = new Quaternion(), to = new Quaternion(), a = new Vector3(), b = new Vector3(), c = new Vector3(), aim = new Vector3(), bend = new Vector3(), want = new Vector3(), turn = new Quaternion(), above = new Quaternion(), inverse = new Quaternion()

/** Skin in the sun, and clothes in other colours: what is cloth is known from where it was at rest. */
function dress(material: MeshStandardMaterial, { rest, shirt, trousers, hip }: BodyModel, look: Look) {
  const uniforms = {
    uRest: { value: rest }, uBig: { value: hip / 0.9 }, uTan: { value: look.tan ?? 0.35 },
    uShirt: { value: dye(look.shirt) }, uTrousers: { value: dye(look.trousers) }, uMeans: { value: new Vector2(shirt, trousers) },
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
  if (look.body.startsWith('local-')) material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    // The cloth of these is grey with folds, and marked: magenta is dyed like the shirt, cyan like the trousers, and darker marks give darker cloth.
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTan; uniform vec3 uShirt, uTrousers;').replace('#include <color_fragment>', /* glsl */ `
      {
        vec3 c = diffuseColor.rgb; float main_ = step(0.15, vColor.r) * step(vColor.g, 0.04) * step(abs(vColor.r - vColor.b), 0.04), second = step(0.15, vColor.g) * step(vColor.r, 0.04) * step(abs(vColor.g - vColor.b), 0.04);
        vec3 plain = c * vColor.rgb; float ratio = plain.r / max(plain.g, 0.001), warm = plain.g / max(plain.b, 0.001), skin = smoothstep(1.15, 1.3, ratio) * smoothstep(2.9, 2.4, ratio) * smoothstep(1.02, 1.12, warm) * smoothstep(0.02, 0.08, plain.r);
        plain *= mix(vec3(1.0), vec3(0.70, 0.62, 0.55), skin * uTan);
        diffuseColor.rgb = mix(mix(plain, c * uShirt * 1.05 * vColor.r, main_), c * uTrousers * 1.05 * vColor.g, second);
      }`)
  }
  material.customProgramCacheKey = () => (look.body.startsWith('local-') ? 'local' : 'person')
  return material
}

/** The leaf hat upright on the backpack, its top away from the back. */
let backHat: BufferGeometry | undefined
const hatOnBack = (hat: BufferGeometry) => (backHat ??= hat.clone().translate(0, -1.72, 0).rotateX(-Math.PI / 2 + 0.12).translate(0, 1.27, -0.40))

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

const wardrobe = new Map<BodyModel, MeshStandardMaterial>()
/** One material for everybody with this body. */
function dressAll(body: BodyModel, look: Look) {
  let cloth = wardrobe.get(body)
  if (!cloth) wardrobe.set(body, (cloth = shared(dress(clothOf(body), body, look))))
  return cloth
}
const clothOf = (body: BodyModel) => new MeshStandardMaterial({ map: body.colour, normalMap: body.relief, roughness: 0.78, alphaTest: 0.4, vertexColors: body.painted })
const dye = (color: string | undefined) => new Color(color ?? '#ffffff').multiplyScalar(color ? 1 : 0)

/** A body that moves. `update` puts it into the pose of the moment. Only the player is drawn `alone`. */
export function createFigure(body: BodyModel, moves: Map<string, Clip>, look: Look, gear: Gear | null, offset: number, alone: boolean) {
  // The skeleton stays out of the scene: three.js would walk through eighty bones for everyone in every frame. Its space is
  // that of the feet, and it is only worked out anew when the person moves.
  const root = new Group(), scene = clone(body.scene), kind = isWoman(look.body) ? 'f' : 'm', size = body.hip / RECORDED_HIP[kind]
  scene.rotation.y = Math.PI                                       // the models look towards +z
  // The costumes of the player have one level only, and perhaps a cap that comes off.
  const levels = new Map<string, SkinnedMesh>(), bones = new Map<string, Bone>(), material = alone ? dress(clothOf(body), body, look) : dressAll(body, look)
  scene.traverse((object) => {
    if ((object as Bone).isBone) bones.set(object.name, object as Bone)
    if ((object as SkinnedMesh).isSkinnedMesh) levels.set(object.name, object as SkinnedMesh)
  })
  for (const mesh of levels.values()) {
    mesh.material = material
    mesh.receiveShadow = true
  }
  const cap = levels.get('cap') ?? null, member: Member | null = alone ? null : { root, hip: body.hip, mesh: [...levels.values()][0]!, material, shadow: false, shirt: dye(look.shirt), trousers: dye(look.trousers), tan: look.tan ?? 0.35, moved: true, seen: true }
  scene.updateMatrixWorld(true)
  // Whoever moves stays inside this ball, which spares three.js from looking at every point.
  for (const mesh of levels.values()) mesh.boundingSphere = new Sphere(new Vector3(0, body.hip, 0), body.hip * 1.35).applyMatrix4(mesh.bindMatrix.clone().invert())
  for (const mesh of levels.values()) {
    mesh.bindMode = DetachedBindMode
    mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert()
    mesh.matrixAutoUpdate = false
    if (alone) root.add(mesh)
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
    return wear(geometry, hold('Bip01_Head'), skin, new Vector3(0, Math.abs(body.hip / 0.8952 - 1) > 0.01 ? head.y - 1.587 : 0, 0))
  }
  const onHat = gear && look.hat === true ? onHead(gear.hat) : null, hat = onHat ?? cap, slung = gear && look.hat === 'back' ? wear(hatOnBack(gear.hat), hold('Bip01_Spine2')) : null, staff = gear && look.staff ? wear(staffOnPack(), hold('Bip01_Spine2')) : null, helmet = gear && look.helmet ? onHead(gear.helmet, coat(look.helmet)) : null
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

  let held: { kind: Holding; mesh: Mesh } | null = null
  const hold_ = (kind: Holding | null) => {
    if (held?.kind === (kind ?? undefined)) return held?.mesh ?? null
    if (held) root.remove(held.mesh)
    held = kind ? { kind, mesh: createHolding(kind) } : null
    if (held) root.add(held.mesh)
    return held?.mesh ?? null
  }

  let blend = 1, last: Act | null = null
  const frozen = list.map(() => new Quaternion()), hips = new Vector3(), palm = new Vector3(), palmNow = new Vector3()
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

  /** Bends an arm so that the hand is at `target`, seen from the feet. The elbow points down and outwards, if nothing else is asked for. */
  const reach = (side: 'L' | 'R', target: Vector3, share: number, elbow?: Vector3) => limb(hold(`Bip01_${side}_UpperArm`), hold(`Bip01_${side}_Forearm`), hold(`Bip01_${side}_Hand`), target, elbow ?? outward.set(side === 'L' ? -0.55 : 0.55, -1, 0.25), share)
  /** Puts an ankle at `target`, with the knee ahead. The foot keeps its angle to the ground. */
  function stand(side: 'L' | 'R', target: Vector3, share: number) {
    const foot = hold(`Bip01_${side}_Foot`)
    foot.updateWorldMatrix(true, false)
    foot.getWorldQuaternion(sole)
    limb(hold(`Bip01_${side}_Thigh`), hold(`Bip01_${side}_Calf`), foot, target, outward.set(side === 'L' ? -0.12 : 0.12, 0.1, -1), share)
    foot.parent!.updateWorldMatrix(true, false)
    foot.parent!.getWorldQuaternion(above)
    foot.quaternion.copy(above.invert()).multiply(sole)
  }
  /** Hips down and back over feet that stay on the ground, `apart` metres one ahead of the other. */
  function crouch(down: number, behind: number, apart: number) {
    const ankles = (['L', 'R'] as const).map((side) => { const foot = hold(`Bip01_${side}_Foot`); foot.updateWorldMatrix(true, false); return foot.getWorldPosition(new Vector3()) })
    pelvis.position.add(want.set(0, -down * size, behind * size).applyQuaternion(holderTurn).divideScalar(holderScale))
    ankles[0]!.z -= apart * size; ankles[1]!.z += apart * 0.6 * size
    ankles[0]!.x -= 0.05; ankles[1]!.x += 0.05
    stand('L', ankles[0]!, 1)
    stand('R', ankles[1]!, 1)
  }
  /** Two bones and a joint between them, which points towards `side`. */
  function limb(upper: Object3D, fore: Object3D, hand: Object3D, target: Vector3, side: Vector3, share: number) {
    upper.updateWorldMatrix(true, false); fore.updateWorldMatrix(false, false); hand.updateWorldMatrix(false, false)
    upper.getWorldPosition(a); fore.getWorldPosition(b); hand.getWorldPosition(c)
    const long = a.distanceTo(b), short = b.distanceTo(c)
    want.copy(c).lerp(target, share)
    aim.copy(want).sub(a)
    const away = clamp(aim.length(), Math.abs(long - short) + 0.01, long + short - 0.002)
    aim.normalize()
    bend.copy(side)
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
    update(delta: number, { speed, grounded, act, byHand, hands, ride, pack, packTurn, stroke: rowed, crawl = 0, holding = null, beat = 0, angling = 'wait', strain = 0 }: Motion, away: number) {
      const level = away < NEAR || look.backpack || !levels.has('middle') ? 'near' : away < FAR ? 'middle' : 'far'
      if (member) Object.assign(member, { mesh: levels.get(level) ?? member.mesh, shadow: away < SHADOW, moved: true })
      else for (const [name, mesh] of levels) { mesh.visible = name === level || mesh === cap; mesh.castShadow = away < SHADOW }
      for (const { mesh } of worn) mesh.castShadow = away < SHADOW
      sinceStart += delta
      const stroke = rowed ?? sinceStart * 0.5
      // Whatever the body does next, it starts from where it is.
      if ((act ?? null) !== last) {
        last = act ?? null
        blend = 0
        for (const [i, bone] of list.entries()) frozen[i]!.copy(bone.quaternion)
        hips.copy(pelvis.position)
      } else blend = Math.min(blend + delta / BLEND, 1)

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

      const inWater = act === 'swim' || act === 'tread'
      // Whoever owns both wears the helmet on the road and the hat elsewhere.
      if (hat) hat.visible = !inWater && act !== 'lie' && !(helmet && act === 'ride')
      if (helmet && hat) helmet.visible = act === 'ride'
      if (act === 'mount') for (const [side, way] of [['L', 1], ['R', -1]] as const) { hold(`Bip01_${side}_Thigh`).rotateY(way * 0.42 * share); hold(`Bip01_${side}_Thigh`).rotateZ(-0.35 * share); hold(`Bip01_${side}_Calf`).rotateZ(-0.12 * share) }
      if (inWater) kick()
      if (onBack && put) {
        const down = !!act && ((SEATED.has(act) && share > 0.45) || act === 'lie')
        onBack.visible = !down && !inWater
        for (const thing of [slung, staff]) if (thing) thing.visible = onBack.visible
        put.visible = down
        if (down) {
          put.position.copy(pack ?? put.position.set(0.55, 0, 0)); put.quaternion.identity()
          if (packTurn) put.quaternion.copy(packTurn)
          put.position.add(want.set(0, -packFoot, -0.2).applyQuaternion(put.quaternion))
        }
      }
      const thing = hold_(holding)
      if (sticks) sticks.visible = act === 'eat' && !byHand && share > 0.6
      if (away < FAR) guideHands()
      if (blend < 1) {
        const soft = blend * blend * (3 - 2 * blend), hand = hold('Bip01_R_Hand')
        if (thing) { hand.updateWorldMatrix(true, false); hand.getWorldPosition(palm) }
        for (const [i, bone] of list.entries()) { turn.copy(bone.quaternion); bone.quaternion.copy(frozen[i]!).slerp(turn, soft) }
        pelvis.position.lerp(hips, 1 - soft)
        // What is held goes along with the hand.
        if (thing) { hand.updateWorldMatrix(true, false); thing.position.add(hand.getWorldPosition(palmNow).sub(palm)) }
      }
      scene.updateMatrixWorld(true)
      for (const { mesh, bone, at } of worn) mesh.matrix.multiplyMatrices(bone.matrixWorld, at)

      /** Legs in the water. */
      function kick() {
        const beat = stroke * Math.PI * 2, prone = act === 'swim', deep = prone ? 0.2 + 0.06 * crawl : 0.42
        for (const [side, way] of [['L', 1], ['R', -1]] as const) {
          const swing = Math.sin(beat * (prone ? 1 + crawl * 2 : 1) + (way > 0 ? 0 : Math.PI))
          hold(`Bip01_${side}_Thigh`).rotateZ((prone ? 0 : 0.35) + deep * swing)
          hold(`Bip01_${side}_Calf`).rotateZ(-(prone ? 0.22 : 0.75) - deep * 0.7 * Math.cos(beat * (prone ? 1 + crawl * 2 : 1) + (way > 0 ? 0 : Math.PI)))
          if (prone) hold(`Bip01_${side}_Foot`).rotateZ(-0.75)
        }
        if (prone) { hold('Bip01_Neck').rotateZ(0.3); hold('Bip01_Head').rotateZ(0.34) }
      }
      /** Hands that have to be in a certain place. */
      function guideHands() {
      if (act === 'swim' || act === 'tread') {
        for (const [side, way] of [['L', -1], ['R', 1]] as const) {
          if (act === 'tread') { const a_ = stroke * Math.PI * 2; reach(side, aimAt.set(way * (0.44 + 0.13 * Math.cos(a_)), 1.12 + 0.04 * Math.sin(a_ * 2), -0.34 + 0.1 * Math.sin(a_)).multiplyScalar(size), share); continue }
          // Crawl: one arm after the other in large circles. Breaststroke: both together, out, in, and forward again.
          const round = (stroke + (way > 0 ? 0.5 : 0)) * Math.PI * 2
          crawling.set(way * 0.2, 1.42 + 0.56 * Math.cos(round), Math.sin(round) > 0 ? -0.46 * Math.sin(round) - 0.06 : -0.26 * Math.sin(round) - 0.02)
          const beat = ((stroke % 1) + 1) % 1 * 4, k = Math.floor(beat), t_ = beat - k, soft = t_ * t_ * (3 - 2 * t_), p = STROKE[k]!, q = STROKE[(k + 1) % 4]!
          aimAt.set(way * (p[0] + (q[0] - p[0]) * soft), p[1] + (q[1] - p[1]) * soft, p[2] + (q[2] - p[2]) * soft).lerp(crawling, crawl).multiplyScalar(size)
          reach(side, aimAt, share)
        }
      }
      if (act === 'hail') {
        // A hand up beside the shoulder, a short wave, and a nod.
        const up = clamp(Math.min(beat / 0.4, (HAIL_SECONDS - beat) / 0.45), 0, 1), eased = up * up * (3 - 2 * up), wave = 0.055 * Math.sin(beat * 11) * eased
        hold('Bip01_Head').rotateZ(-0.2 * Math.max(Math.sin((beat - 0.35) * 4), 0) * eased)
        hold('Bip01_Spine2').rotateX(0.05 * eased)
        reach('R', aimAt.set(0.4 + wave, 1.6 - Math.abs(wave) * 0.4, -0.27).multiplyScalar(size), share * eased, want.set(0.4, -1, 0.1).clone())
      }
      if (act === 'tell') {
        // One gesture after the other while speaking, with the hands down in between.
        const turn_ = beat / GESTURE_SECONDS + offset, one = GESTURES[Math.floor(turn_) % GESTURES.length]!, t_ = (turn_ % 1) * GESTURE_SECONDS, up = clamp(Math.min(t_ / 0.45, (GESTURE_SECONDS - 0.35 - t_) / 0.5), 0, 1), eased = up * up * (3 - 2 * up), stress = 0.028 * Math.sin(t_ * 7.5) * eased
        hold('Bip01_Head').rotateZ((-0.05 - 0.07 * Math.max(Math.sin(t_ * 4.2), 0)) * share)
        hold('Bip01_Spine1').rotateX((one.turn ?? 0) * eased * share)
        hold('Bip01_Head').rotateX((one.turn ?? 0) * 1.4 * eased * share)
        for (const [side, at, way] of [['L', one.left, -1], ['R', one.right, 1]] as const) if (at) reach(side, aimAt.set(way * at[0], at[1] + stress, at[2] - stress * 0.6).multiplyScalar(size), share * eased)
      }
      if (act === 'bow') {
        // One hand over the other in front of the belly, and the head and the back go down a little.
        const down = clamp(Math.min((beat - 0.15) / 0.5, (BOW_SECONDS - beat) / 0.55), 0, 1), eased = down * down * (3 - 2 * down), folded = clamp(Math.min(beat / 0.4, (BOW_SECONDS - beat) / 0.4), 0, 1)
        hold('Bip01_Spine').rotateZ(0.26 * eased)
        hold('Bip01_Spine1').rotateZ(0.1 * eased)
        hold('Bip01_Head').rotateZ(-0.2 * eased)
        for (const [side, way] of [['L', -1], ['R', 1]] as const) reach(side, aimAt.set(way * 0.075, 0.98 - 0.05 * eased + way * 0.015, -0.21 - 0.1 * eased).multiplyScalar(size), share * folded)
      }
      if (act === 'stretch') {
        // Morning exercise, all together: the arms go forward, up, and down again to the sides, as slowly as one breathes.
        const round = (gameClock.elapsed / 2.2) % 4, k = Math.floor(round), t_ = round - k, soft = t_ * t_ * (3 - 2 * t_), p = STRETCH[k]!, q = STRETCH[(k + 1) % 4]!, high = clamp((p[1] + (q[1] - p[1]) * soft - 1.3) / 0.6, 0, 1)
        hold('Bip01_Head').rotateZ(0.16 * high)
        crouch(0.05 * (1 - high) * share, 0.03 * (1 - high) * share, 0.13)
        for (const [side, way] of [['L', -1], ['R', 1]] as const) reach(side, aimAt.set(way * (p[0] + (q[0] - p[0]) * soft), p[1] + (q[1] - p[1]) * soft, p[2] + (q[2] - p[2]) * soft).multiplyScalar(size), share)
      }
      if (act === 'kite') {
        // The string in a raised hand, a pull now and then, and the eyes on the sky.
        const pull = Math.max(Math.sin(beat * 1.3 + offset), 0) ** 6
        hold('Bip01_Head').rotateZ(0.36 * share)
        hold('Bip01_Spine1').rotateZ(0.07 * share)
        reach('R', aimAt.set(0.2, 1.74 - 0.2 * pull, -0.3 + 0.16 * pull).multiplyScalar(size), share, want.set(0.4, -1, 0.1).clone())
        reach('L', aimAt.set(-0.14, 1.14, -0.32).multiplyScalar(size), share)
      }
      if (act === 'listen') {
        // The head a little to the side, and now and then two small nods.
        const round = (beat % 3.4) - 1.1, nod = round > 0 && round < 1.1 ? Math.sin((round / 1.1) * Math.PI * 2) ** 2 * (round < 0.55 ? 1 : 0.6) : 0
        hold('Bip01_Head').rotateX(0.05 * Math.sin(beat * 0.45))
        hold('Bip01_Head').rotateZ(-0.15 * nod * share)
      }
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
      if (thing && !act && holding?.startsWith('du-')) {
        // An umbrella: the fist in front of the shoulder, the cloth over the head
        reach('R', aimAt.set(0.17, 1.2, -0.2).multiplyScalar(size), share, want.set(0.35, -1, 0.15).clone())
        thing.position.copy(aimAt).add(want.set(-0.02, 0.03, -0.07))
        thing.rotation.set(-0.06, offset, 0.1)
        thing.scale.setScalar(size)
      }
      if (thing && act === 'snack') {
        // Held in front of the chest, and every few seconds to the mouth.
        const round = (beat * 0.42 + 0.72) % 1, lift = clamp(Math.min(round / 0.2, (0.62 - round) / 0.2), 0, 1), eased = lift * lift * (3 - 2 * lift), bread = holding === 'banh-mi'
        const mouth = hold('Bip01_Head').getWorldPosition(new Vector3()).add(want.set(0.02, 0.03, -0.12)), size_ = holding === 'dua' ? 0.15 : 0.11
        const at = new Vector3(0.13, 1.16, -0.36).multiplyScalar(size).lerp(mouth.add(want.set(0.02, bread ? -0.06 : -0.03, -size_ * 0.8)), eased)
        if (!bread) hold('Bip01_Head').rotateZ(0.16 * eased)
        reach('R', aimAt.copy(at).add(want.set(0.05, -0.035, 0.08)), share)
        reach('L', holding === 'dua' ? aimAt.copy(at).add(want.set(-0.1, -0.05, 0.07)) : aimAt.set(-0.25, 0.92, -0.12).multiplyScalar(size), share)
        thing.position.copy(at)
        thing.rotation.set(bread ? 0.9 - 0.5 * eased : 0.05 + eased * (holding === 'nuoc-suoi' ? 1.75 : 0.5), 0, bread ? 0.25 : 0.05)
      }
      if (thing && (act === 'dig' || act === 'chop')) {
        const { y, z, up, slide, bend: low, twist } = strokeAt(act, beat)
        // The feet stay where they are, one ahead of the other, while the hips go down and back.
        crouch(0.13 * low, 0.1 * low, 0.16)
        hold('Bip01_Spine').rotateZ(0.03 + 0.42 * low)
        hold('Bip01_Spine1').rotateZ(0.2 * low - 0.1 * (1 - low))
        hold('Bip01_Spine1').rotateX(twist)
        hold('Bip01_Head').rotateZ(-0.12 + 0.1 * low)
        const grip = new Vector3(0.03, y, z).multiplyScalar(size), way = new Vector3(-0.02, Math.sin(up), -Math.cos(up)).normalize()
        thing.position.copy(grip)
        thing.quaternion.setFromUnitVectors(want.set(0, 0, -1), way)
        reach('L', aimAt.copy(grip).addScaledVector(way, 0.02).add(want.set(-0.03, 0, 0.05)), share)
        reach('R', aimAt.copy(grip).addScaledVector(way, slide).add(want.set(0.03, 0, 0.05)), share)
      }
      if (thing && act === 'light') {
        const at = new Vector3(0.06, 0.34, -0.5).multiplyScalar(size)
        reach('R', aimAt.copy(at).add(want.set(0.03, 0.02, 0.08)), share)
        thing.position.copy(at)
        thing.rotation.set(-0.5, 0.3, 0)
      }
      if (thing && act === 'map') {
        // Spread out in front of the chest; in the last moments it is folded and goes into the pocket at the hip.
        const folded = clamp((beat - MAP_SECONDS) / 1.5, 0, 1), eased = folded * folded * (3 - 2 * folded), away_ = clamp((beat - MAP_SECONDS - 1.7) / 1.1, 0, 1), down = away_ * away_ * (3 - 2 * away_)
        const half = 0.235 * (1 - 0.74 * eased), nod = 0.52 * (1 - eased) * (0.8 + 0.2 * Math.sin(beat * 0.5)), at = new Vector3(0, 1.14, -0.37).lerp(want.set(0.2, 0.9, -0.1), down).multiplyScalar(size)
        hold('Bip01_Head').rotateZ(-nod * share)
        thing.position.copy(at)
        thing.rotation.set(-0.72 + 0.3 * down, 0, 0)
        thing.scale.set(half / 0.235, 1, 1)
        thing.visible = down < 0.98
        reach('R', aimAt.copy(at).add(want.set(half * size + 0.015, -0.03, 0.05)), share)
        if (down < 0.5) reach('L', aimAt.copy(at).add(want.set(-half * size - 0.015, -0.03, 0.05)), share * (1 - down * 2))
      }
      if (act === 'row') {
        // A basket boat has no front: the paddle sweeps from side to side ahead of it, and the whole body goes along.
        const round = stroke * Math.PI * 2, side_ = Math.cos(round), push = Math.abs(Math.sin(round))
        hold('Bip01_Spine').rotateZ(0.12 + 0.14 * push)
        hold('Bip01_Spine1').rotateX(-0.2 * side_)
        hold('Bip01_Head').rotateZ(-0.1 - 0.06 * push)
        const top = new Vector3(0.03 - 0.1 * side_, 1.2 - 0.04 * push, -0.42 - 0.05 * push), way = new Vector3(0.05 + 0.46 * side_, 0.02 + 0.16 * (1 - push), -1.28 - 0.04 * push).sub(top).normalize()
        reach('L', aimAt.copy(top).add(want.set(-0.02, 0.02, 0.05)), share)
        reach('R', aimAt.copy(top).addScaledVector(way, 0.46).add(want.set(0.04, 0.02, 0.06)), share)
        if (thing) { thing.position.copy(top); thing.quaternion.setFromUnitVectors(want.set(0, 0, -1), way) }
      }
      if (thing && act === 'scull') {
        // Standing at the stern: the whole weight goes into the oar, then it comes back through the air.
        const round = sinceStart * 2.5, push = 0.5 - 0.5 * Math.cos(round), high = Math.sin(round) < 0 ? -Math.sin(round) : 0
        crouch(0.05 * push, -0.1 * push, 0.3)
        hold('Bip01_Spine').rotateZ(0.06 + 0.24 * push)
        hold('Bip01_Head').rotateZ(-0.04 - 0.16 * push)
        const grip = new Vector3(0.12, 1.2 - 0.14 * push - 0.1 * high, -0.24 - 0.34 * push).multiplyScalar(size), way = new Vector3(0.62, 0.52, 0.02).multiplyScalar(size).sub(grip).normalize()
        thing.position.copy(grip)
        thing.quaternion.setFromUnitVectors(want.set(0, 0, -1), way)
        reach('R', aimAt.copy(grip).addScaledVector(way, 0.2).add(want.set(0.02, 0.02, 0.05)), share)
        reach('L', aimAt.copy(grip).add(want.set(-0.03, 0.02, 0.05)), share)
      }
      if (act === 'lie') {
        // Along the hollow of the cloth: chest and legs a little up, one knee bent, a hand under the head and one on the belly.
        hold('Bip01_Spine').rotateZ(0.26 * share)
        hold('Bip01_Spine2').rotateZ(0.1 * share)
        hold('Bip01_Head').rotateZ(0.2 * share)
        for (const [side, thigh, calf] of [['L', 0.74, -0.98], ['R', 0.24, -0.1]] as const) { hold(`Bip01_${side}_Thigh`).rotateZ(thigh * share); hold(`Bip01_${side}_Calf`).rotateZ(calf * share); hold(`Bip01_${side}_Foot`).rotateZ(-0.35 * share) }
        const breath = 0.006 * Math.sin(sinceStart * 1.5), head = hold('Bip01_Head').getWorldPosition(new Vector3())
        reach('L', aimAt.set(0.03, 1.08, -0.2 - breath).multiplyScalar(size), share)
        reach('R', aimAt.copy(head).add(want.set(0.1, 0.09, 0.1)), share, want.set(1, 0.25, -0.1).clone())
      }
      if (act === 'ride' && ride) {
        // The back follows the gas and the brake, the shoulders go with the bar, and the head stays level and looks into the turn.
        hold('Bip01_Spine').rotateZ(0.1 - 1.6 * ride.push)
        hold('Bip01_Spine1').rotateX(0.35 * ride.steer)
        hold('Bip01_Head').rotateX(0.7 * ride.steer + 0.45 * ride.lean)
        hold('Bip01_Head').rotateZ(-0.06 + 1.2 * ride.push)
        if (ride.foot > 0.01) stand('L', aimAt.set(-0.36, -0.215, -0.02), ride.foot)
      }
      if (act === 'plant' || act === 'gather') {
        // Down into the mud with both hands, a short push, and up again for the next one.
        const round = (beat / 1.3) % 1, dip = Math.min(round / 0.42, (1 - round) / 0.4, 1), eased = dip * dip * (3 - 2 * dip), press = 0.02 * Math.sin(beat * 16) * (eased > 0.9 ? 1 : 0)
        hold('Bip01_Spine').rotateZ(0.2 + 0.24 * eased)
        hold('Bip01_Head').rotateZ(-0.2)
        const at = new Vector3(0.02, 0.44 - 0.34 * eased + press, -0.52 - 0.08 * eased).multiplyScalar(size)
        reach('R', aimAt.copy(at).add(want.set(0.05, 0.05, 0.07)), share)
        reach('L', act === 'plant' ? aimAt.copy(at).add(want.set(-0.07, 0.04, 0.07)) : aimAt.set(-0.2, 0.42, -0.26).multiplyScalar(size), share)
        if (thing) { thing.position.copy(at); thing.position.y -= 0.02; thing.visible = round < 0.5 }
      }
      if (thing && act === 'pour') {
        const tip = Math.min(beat / 0.5, 1), sway = Math.sin(beat * 2.1)
        hold('Bip01_Spine').rotateZ(0.12 * tip)
        hold('Bip01_Head').rotateZ(-0.24 * tip)
        thing.position.copy(aimAt.set(0.1 + 0.1 * sway, 1.02, -0.4).multiplyScalar(size))
        thing.rotation.set(-0.62 * tip, -0.25 * sway, 0)
        reach('R', aimAt.copy(thing.position).add(want.set(0.04, 0.02, 0.06)), share)
        reach('L', aimAt.copy(thing.position).add(want.set(-0.1, -0.14, 0.08)), share)
      }
      if (act === 'pick') {
        // One hand after the other goes into the leaves, and back to the bag at the belly.
        const round = (beat / 0.86) % 2, first = round < 1, t_ = round % 1, out = Math.sin(Math.min(t_ / 0.72, 1) * Math.PI), side = first ? 'R' : 'L', way = first ? 1 : -1, high = 1.12 + 0.2 * Math.sin(Math.floor(beat / 0.86) * 2.3)
        hold('Bip01_Spine').rotateZ(0.08 + 0.05 * out)
        hold('Bip01_Head').rotateZ(-0.12)
        reach(side, aimAt.set(way * 0.14, 0.94, -0.2).lerp(want.set(way * 0.16, high, -0.52), out).multiplyScalar(size), share)
        reach(first ? 'L' : 'R', aimAt.set(-way * 0.13, 0.94, -0.2).multiplyScalar(size), share)
      }
      if (act === 'hang') {
        const up = clamp(beat / 0.9, 0, 1), eased = up * up * (3 - 2 * up), fuss = beat > 0.9 ? 0.02 * Math.sin(beat * 9) : 0
        hold('Bip01_Head').rotateZ(0.32 * eased)
        for (const [side, way] of [['L', -1], ['R', 1]] as const) reach(side, aimAt.set(way * (0.09 + fuss), 1.02 + 0.86 * eased + fuss, -0.36).multiplyScalar(size), share)
        if (thing) thing.position.copy(aimAt.set(0, 1.0 + 0.86 * eased + fuss, -0.38).multiplyScalar(size))
      }
      if (act === 'beat') {
        // `beat` is counted from the last stroke: down at once, and slowly up again.
        const down = beat < 0.09 ? beat / 0.09 : Math.max(1 - (beat - 0.14) / 0.45, 0), eased = down * down * (3 - 2 * down)
        hold('Bip01_Spine').rotateZ(0.1 + 0.09 * eased)
        hold('Bip01_Head').rotateZ(-0.16)
        const at = new Vector3(0.24, 1.26, -0.24).lerp(want.set(0.1, 0.98, -0.44), eased).multiplyScalar(size)
        reach('R', aimAt.copy(at).add(want.set(0.02, 0, 0.05)), share)
        reach('L', aimAt.set(-0.17, 0.96, -0.4).multiplyScalar(size), share)
        if (thing) { thing.position.copy(at); thing.rotation.set(0.9 - 1.5 * eased, 0.1, 0) }
      }
      if (thing && act === 'fish') {
        // The angle of the rod above the ground. Straight up is a quarter turn.
        const swing = clamp((beat - 0.55) / 0.22, 0, 1), back = clamp(beat / 0.5, 0, 1), wound = beat * 7
        const angle = angling === 'cast' ? 0.45 + 1.75 * back * back * (3 - 2 * back) * (1 - swing) : angling === 'bite' ? 0.34 + 0.07 * Math.sin(beat * 21) : angling === 'reel' ? 0.72 + 0.35 * strain + 0.03 * Math.sin(beat * 13) * strain : angling === 'caught' ? 0.72 + 0.55 * Math.min(beat / 0.5, 1) : 0.4 + 0.012 * Math.sin(beat * 1.3)
        const pull = angling === 'reel' ? 0.1 + 0.16 * strain : 0
        hold('Bip01_Spine').rotateZ(0.04 - pull)
        for (const side of ['L', 'R']) hold(`Bip01_${side}_Calf`).rotateZ(-pull * 0.5)
        const grip = new Vector3(0.1, 1.02 + 0.06 * Math.min(angle, 1), -0.32).multiplyScalar(size), way = new Vector3(0, Math.sin(angle), -Math.cos(angle))
        thing.position.copy(grip)
        thing.quaternion.setFromUnitVectors(want.set(0, 0, -1), way)
        reach('R', aimAt.copy(grip).addScaledVector(way, -0.06).add(want.set(0.03, 0, 0.05)), share)
        reach('L', angling === 'reel' ? aimAt.copy(grip).add(want.set(-0.07, -0.05 + 0.045 * Math.sin(wound), -0.06 + 0.045 * Math.cos(wound))) : aimAt.copy(grip).addScaledVector(way, 0.16).add(want.set(-0.04, -0.03, 0.04)), share)
        root.localToWorld(rodTip.copy(grip).addScaledVector(way, TOOL_REACH.rod))
      }
      if (thing && !act && holding === 'parcel') {
        const at = new Vector3(0, 1.0, -0.37).multiplyScalar(size)
        thing.position.copy(at)
        thing.rotation.set(0, 0, 0)
        for (const [side, way] of [['L', -1], ['R', 1]] as const) reach(side, aimAt.copy(at).add(want.set(way * 0.17, 0.02, 0.08)), 1)
      }
      if (hands) { reach('L', hands.left, 1); reach('R', hands.right, 1) }
      }
    },
    /** Has them drawn with the others, until the function it returns is called. */
    join: () => (member ? join(member, levels.values()) : undefined),
    /** Whether anybody can see them. */
    seen: () => !member || member.seen || member.shadow,
    dispose() { if (alone) material.dispose(); for (const mesh of levels.values()) mesh.skeleton.dispose() },
  }
}
export type Figure = ReturnType<typeof createFigure>

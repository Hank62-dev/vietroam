import { useFrame } from '@react-three/fiber'
import { Suspense, use, useLayoutEffect, useMemo, useRef } from 'react'
import { BufferAttribute, Color, Matrix4, Object3D, Vector3, type BufferGeometry, type Group, type InstancedMesh, type Points } from 'three'
import { Person, type Motion } from '@/entities/character'
import { playerView, type Perch } from '@/entities/player'
import { endFair, useFair } from '@/features/ride-fair'
import { gameClock } from '@/shared/lib/game-clock'
import { loadModels } from '@/shared/lib/model'
import url from '../assets/things/carousel.glb?url'
import { someone } from '@/features/locals'
import { CAROUSEL, CAROUSEL_FENCE, inPark } from '../lib/park'
import { bulbPoints, createSparkle, sizeSparkle, type Bulb } from '@/shared/nature/shaders/sparkle'
import { createVehicleMaterial } from '@/shared/nature/vehicles/material'

const TAU = Math.PI * 2, SLICES = 12
/** Radians a second at full speed, and how fast it gets there. */
const SPEED = 0.25, EASE = 0.11
const KINDS = ['a', 'b', 'c'] as const, COATS = ['#fbf7ee', '#c98a52', '#efe4cf', '#4a3a33', '#fbf7ee', '#b8b2ac', '#8a4f2c', '#f3ead8']
/** Two carriages stand among the outer horses. */
const CARRIAGES = [3, 10]

interface Mount { angle: number; radius: number; kind: (typeof KINDS)[number]; coat: string; phase: number }
const HORSES: Mount[] = [[14, 5.95], [10, 4.05]].flatMap(([count, radius], row) => Array.from({ length: count! }, (_, i): Mount | null => (row === 0 && CARRIAGES.includes(i) ? null : { angle: ((i + row * 0.5) / count!) * TAU, radius: radius!, kind: KINDS[(i + row) % 3]!, coat: COATS[(i * 3 + row * 2) % COATS.length]!, phase: (i % 2) * Math.PI + row * 1.4 })).filter((horse) => horse !== null))
/** Horses that somebody already sits on. */
const RIDDEN = [1, 5, 8, 13, 17, 20]
const FREE = HORSES.flatMap(({ radius }, i) => (radius > 5 && !RIDDEN.includes(i) ? [i] : []))

const LEVELS = ['', '-mid', '-far'] as const
const NEAR = 11, MIDDLE = 46
const material = createVehicleMaterial(), thing = new Object3D(), color = new Color(), eye = new Vector3(), saddle = new Vector3(), matrix = new Matrix4()
/** Around the pole in front of the chest. */
const HANDS = { left: new Vector3(-0.03, 0.98, -0.3), right: new Vector3(0.03, 1.12, -0.3) }
const perch: Perch = { yaw: 0, act: 'mount', hands: HANDS, eye: 1.2, reach: 4.2 }
/** Height of the feet of a rider under the middle of the horse. */
const FEET = -0.2
const [X, Y, Z] = inPark(CAROUSEL.x, CAROUSEL.z)

/** What moves is worked out once and read by everyone who draws. */
const now = { turn: 0, speed: SPEED }
const angleOf = ({ angle }: Mount) => angle + now.turn
const highOf = ({ phase }: Mount) => 1.44 + 0.21 * Math.sin(now.turn * 9 + phase)

function Rider({ horse, seed }: { horse: Mount; seed: number }) {
  const group = useRef<Group>(null), motion = useRef<Motion>({ speed: 0, grounded: true, act: 'mount', hands: HANDS }), look = useMemo(() => ({ ...someone(700 + seed * 13, seed % 3 === 1 ? 'child' : 'any'), hat: false }), [seed])
  useFrame(({ camera }) => {
    const a = angleOf(horse), on = group.current!
    on.position.set(Math.sin(a) * horse.radius, highOf(horse) + FEET, Math.cos(a) * horse.radius)
    on.rotation.y = a - Math.PI / 2
    on.visible = eye.set(X, Y, Z).distanceTo(camera.position) < 90
  })
  return <group ref={group}><Person look={look} motion={motion} offset={seed} /></group>
}

function Copies({ keep, geometry, size, shadow }: { keep: (mesh: InstancedMesh | null) => void; geometry: BufferGeometry; size: number; shadow: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    // The colours have to be there before the first picture, or the shader is made without them.
    for (let i = 0; i < size; i++) mesh.current!.setColorAt(i, color.set('#ffffff'))
    mesh.current!.count = 0
    keep(mesh.current)
    return () => keep(null)
  }, [keep, size])
  return <instancedMesh ref={mesh} args={[geometry, material, size]} castShadow={shadow} receiveShadow frustumCulled={false} />
}

const gold = createSparkle(0), GOLDEN = ['#ffc14a', '#ffd98a', '#ffae2e'], FESTIVE = ['#ffc14a', '#ff5a6e', '#ffc14a', '#5fd0ff', '#ffc14a', '#7dff9a', '#ffc14a', '#ff8ae0']
/** A light on every bulb of the house, more along the ribs of the roof, and a ring of them on the fence, which stands still. */
function lightsOf(slice: BufferGeometry) {
  const place = slice.getAttribute('position'), role = slice.getAttribute('uv1'), found: Vector3[] = []
  for (let i = 0; i < place.count; i++) {
    if (Math.round(role.getX(i) * 8) !== 6) continue
    const at = new Vector3().fromBufferAttribute(place, i)
    if (!found.some((other) => other.distanceToSquared(at) < 0.0081)) found.push(at)
  }
  const turning: Bulb[] = [], up = new Vector3(0, 1, 0), ribs: [number, number][] = [[8.32, 5.62], [6.4, 6.08], [4.4, 6.86], [2.4, 7.8], [1, 8.6]]
  for (let s = 0; s < SLICES; s++) {
    for (const [i, bulb] of found.entries()) { const at = bulb.clone().applyAxisAngle(up, (s / SLICES) * TAU); turning.push({ at: at.toArray(), color: GOLDEN[i % 3]!, turn: Math.atan2(at.x, at.z) * 3 + at.y * 0.4 }) }
    const a = ((s + 0.5) / SLICES) * TAU
    for (let k = 0; k < 17; k++) {
      const f = (k / 17) * (ribs.length - 1), low = Math.floor(f), [r0, y0] = ribs[low]!, [r1, y1] = ribs[low + 1]!, r = r0 + (r1 - r0) * (f - low)
      turning.push({ at: [Math.sin(a) * r, y0 + (y1 - y0) * (f - low) + 0.05, Math.cos(a) * r], color: FESTIVE[(k + s) % FESTIVE.length]!, turn: k / 8, size: 1.15 })
    }
  }
  const still = CAROUSEL_FENCE.flatMap((a, i): Bulb[] => [-0.09, 0, 0.09].map((aside, k) => ({ at: [Math.sin(a + aside) * CAROUSEL.fence, 1.16 - (k === 1 ? 0.06 : 0), Math.cos(a + aside) * CAROUSEL.fence], color: FESTIVE[(i * 3 + k) % FESTIVE.length]!, turn: (i * 3 + k) / 9, size: 0.8 })))
  return { turning: bulbPoints(turning), still: bulbPoints(still) }
}

/** A merry-go-round with carved horses. It stops for whoever wants to get on or off. */
export function Carousel() {
  const models = use(loadModels(url)), meshes = useRef(new Map<string, InstancedMesh>()), mine = useRef(-1), glitter = useRef<Points>(null), lights = useMemo(() => lightsOf(models.get('slice')!.geometry), [models])
  const slots = useMemo(() => [...KINDS.map((kind) => [`horse-${kind}`, HORSES.length] as const), ['pole', HORSES.length] as const, ['slice', SLICES] as const, ['chariot', CARRIAGES.length] as const, ['fence', CAROUSEL_FENCE.length] as const, ['finial', 1] as const].flatMap(([name, size]) =>
    LEVELS.filter((level) => models.has(name + level)).map((level) => ({ name: name + level, size, geometry: plain(models.get(name + level)!.geometry), shadow: name !== 'fence', keep: (mesh: InstancedMesh | null) => { if (mesh) meshes.current.set(name + level, mesh); else meshes.current.delete(name + level) } }))), [models])

  useFrame(({ camera }) => {
    const { ride, stage } = useFair.getState(), ours = ride === 'horse'
    if (!ours) mine.current = -1
    const wish = ours && stage !== 'riding' ? 0 : SPEED, step = EASE * gameClock.delta
    now.speed = Math.abs(wish - now.speed) < step ? wish : now.speed + Math.sign(wish - now.speed) * step
    now.turn += now.speed * gameClock.delta
    if (ours && now.speed === 0 && stage === 'coming') {
      // The free horse that has come to stand nearest to the gate
      mine.current = FREE.reduce((best, i) => (Math.cos(angleOf(HORSES[i]!)) > Math.cos(angleOf(HORSES[best]!)) ? i : best))
      playerView.carrier = saddle
      playerView.perch = perch
      useFair.setState({ stage: 'riding' })
    } else if (ours && now.speed === 0 && stage === 'leaving') endFair({ position: inPark(CAROUSEL.x, CAROUSEL.z + CAROUSEL.fence + 1.6, 0.15), yaw: Math.PI })
    const own = HORSES[mine.current]
    if (own) {
      const a = angleOf(own)
      saddle.set(X + Math.sin(a) * own.radius, Y + highOf(own) + FEET, Z + Math.cos(a) * own.radius)
      perch.yaw = a - Math.PI / 2
    }

    glitter.current!.rotation.y = now.turn

    const counts = new Map<string, number>(), far = eye.set(X, Y + 3, Z).distanceTo(camera.position)
    const add = (name: string, near: number, middle: number, coat?: string) => {
      thing.updateMatrix()
      const away = far > MIDDLE + 14 ? far : eye.set(X, Y, Z).add(thing.position).distanceTo(camera.position), full = name + (away < near ? '' : away < middle ? '-mid' : '-far'), mesh = meshes.current.get(full) ?? meshes.current.get(name), key = mesh === meshes.current.get(full) ? full : name, i = counts.get(key) ?? 0
      if (!mesh) return
      mesh.setMatrixAt(i, matrix.copy(thing.matrix))
      if (coat) mesh.setColorAt(i, color.set(coat))
      counts.set(key, i + 1)
    }
    for (const horse of HORSES) {
      const a = angleOf(horse)
      thing.position.set(Math.sin(a) * horse.radius, highOf(horse), Math.cos(a) * horse.radius)
      thing.rotation.set(0, a - Math.PI / 2, 0)
      add(`horse-${horse.kind}`, NEAR, MIDDLE, horse.coat)
      add('pole', NEAR, MIDDLE)
    }
    for (const i of CARRIAGES) { const a = (i / 14) * TAU + now.turn; thing.position.set(Math.sin(a) * 5.95, 0.42, Math.cos(a) * 5.95); thing.rotation.set(0, a - Math.PI / 2, 0); add('chariot', NEAR, MIDDLE) }
    for (let i = 0; i < SLICES; i++) {
      // Measured from the middle of the slice, but drawn from the axle
      const a = (i / SLICES) * TAU + now.turn, name = 'slice'
      thing.rotation.set(0, a, 0)
      thing.position.set(0, 0, 0)
      const away = eye.set(X - Math.sin(a) * 7, Y + 4, Z - Math.cos(a) * 7).distanceTo(camera.position)
      add(name, away < 15 ? Infinity : 0, away < 60 ? Infinity : 0)
    }
    thing.rotation.set(0, now.turn, 0); thing.position.set(0, 0, 0); add('finial', 0, 0)
    for (const a of CAROUSEL_FENCE) { thing.position.set(Math.sin(a) * CAROUSEL.fence, 0.08, Math.cos(a) * CAROUSEL.fence); thing.rotation.set(0, a, 0); add('fence', 12, 50) }
    for (const [name, mesh] of meshes.current) {
      mesh.count = counts.get(name) ?? 0
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }, -60)

  return (
    <group position={[X, Y, Z]}>
      {slots.map(({ name, size, geometry, shadow, keep }) => <Copies key={name} keep={keep} geometry={geometry} size={size} shadow={shadow} />)}
      <points ref={glitter} geometry={lights.turning} material={gold} onBeforeRender={sizeSparkle} frustumCulled={false} />
      <points geometry={lights.still} material={gold} onBeforeRender={sizeSparkle} frustumCulled={false} />
      {RIDDEN.map((i, seed) => <Suspense key={i}><Rider horse={HORSES[i]!} seed={seed} /></Suspense>)}
    </group>
  )
}

/** Colours come packed with an alpha that is not needed. */
function plain(geometry: BufferGeometry) {
  const colours = geometry.getAttribute('color')
  if (colours.itemSize === 3) return geometry
  const out = new Float32Array(colours.count * 3)
  for (let i = 0; i < colours.count; i++) { out[i * 3] = colours.getX(i); out[i * 3 + 1] = colours.getY(i); out[i * 3 + 2] = colours.getZ(i) }
  return geometry.setAttribute('color', new BufferAttribute(out, 3))
}

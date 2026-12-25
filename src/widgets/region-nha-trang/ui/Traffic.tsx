import { useFrame } from '@react-three/fiber'
import { Suspense, use, useLayoutEffect, useMemo, useRef } from 'react'
import { BufferAttribute, Color, Frustum, Matrix4, Object3D, PlaneGeometry, Sphere, Vector3, type BufferGeometry, type Group, type InstancedMesh, type Material } from 'three'
import { Person, type Motion } from '@/entities/character'
import { bike, HANDLEBAR, obstacles, playerView, SADDLE } from '@/entities/player'
import { useQuality } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { gameClock } from '@/shared/lib/game-clock'
import { loadModels } from '@/shared/lib/model'
import url from '../assets/things/vehicles.glb?url'
import { someone } from '@/features/locals'
import { PARKED } from '../lib/parked'
import { TOWN } from '../lib/terrain'
import { busyness, createTraffic, LENGTH, ROAD, stepTraffic, type Kind, type Vehicle } from '../lib/traffic'
import { createBeamMaterial, createVehicleMaterial } from '../shaders/vehicle'

const STREET = TOWN + 0.025
/** Middles of the wheels: to the right, up, and backwards. */
const WHEELS: Record<Kind, [number, number, number][]> = {
  bike: [[0, 0.285, -0.63], [0, 0.285, 0.63]],
  car: [-0.77, 0.77].flatMap((x): [number, number, number][] => [[x, 0.32, -1.3], [x, 0.32, 1.28]]),
  bus: [-1.05, 1.05].flatMap((x): [number, number, number][] => [[x, 0.48, -2.75], [x, 0.48, 2.55]]),
}
const RADIUS: Record<Kind, number> = { bike: 0.285, car: 0.32, bus: 0.48 }
/** Metres from which a lighter model will do. */
const FAR: Record<Kind, number> = { bike: 18, car: 26, bus: 45 }
const HANDS = { left: new Vector3(...HANDLEBAR.left), right: new Vector3(...HANDLEBAR.right) }
const HELMETS = ['#e8e4d8', '#22262b', '#b3282d', '#2c5f86', '#d8a13a', '#5d7f6a']

const material = createVehicleMaterial(), beamMaterial = createBeamMaterial()
const beam = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5)
const place = new Object3D(), part = new Matrix4(), whole = new Matrix4(), spin = new Matrix4(), color = new Color(), eye = new Vector3()
const sight = new Frustum(), ball = new Sphere(new Vector3(), 4)

/** Some of the vehicles as copies of one model. `count` says how many are there right now. */
function Fleet({ ref, geometry, size, skin = material, shadow = true }: { ref: (mesh: InstancedMesh | null) => void; geometry: BufferGeometry; size: number; skin?: Material; shadow?: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    // The colours have to be there before the first picture, or the shader is made without them.
    for (let i = 0; i < size; i++) mesh.current!.setColorAt(i, color.set('#ffffff'))
    mesh.current!.count = 0
    ref(mesh.current)
    return () => ref(null)
  }, [ref, size])
  return <instancedMesh ref={mesh} args={[geometry, skin, size]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} />
}

/** People on a bike: the one who steers, and often someone behind. */
function Riders({ vehicle, seed }: { vehicle: Vehicle; seed: number }) {
  const group = useRef<Group>(null), steer = useRef<Motion>({ speed: 0, grounded: true, act: 'ride', hands: HANDS }), sit = useRef<Motion>({ speed: 0, grounded: true, act: 'sit' })
  const looks = useMemo(() => [0, 1].map((k) => ({ ...someone(400 + seed * 2 + k), hat: false, helmet: HELMETS[(seed * 2 + k) % HELMETS.length]! })), [seed])
  useFrame(() => {
    const on = group.current!
    on.visible = vehicle.x > ROAD.from && vehicle.x < ROAD.to && isOut(vehicle)
    on.position.set(vehicle.x, STREET, vehicle.z)
    on.rotation.set(0, vehicle.way > 0 ? -Math.PI / 2 : Math.PI / 2, 0)
    on.rotateZ(vehicle.lean)
  })
  return (
    <group ref={group}>
      <group position={SADDLE}><Person look={looks[0]!} motion={steer} offset={seed} /></group>
      {seed % 3 === 0 && <group position={[0, 0.355, 0.5]}><Person look={looks[1]!} motion={sit} offset={seed + 0.5} /></group>}
    </group>
  )
}

const isOut = ({ seed }: Vehicle) => (seed * 0.317) % 1 < busyness(dayClock.hour)

function Vehicles({ all }: { all: Vehicle[] }) {
  const models = use(loadModels(url)), meshes = useRef(new Map<string, InstancedMesh>())
  const slots = useMemo(() => (['bike', 'car', 'bus'] as const).flatMap((kind) => {
    const size = all.filter((vehicle) => vehicle.kind === kind).length + (kind === 'bike' ? PARKED.length + 1 : 0), keep = (name: string) => (mesh: InstancedMesh | null) => { if (mesh) meshes.current.set(name, mesh); else meshes.current.delete(name) }
    return [{ name: kind, size, shadow: true }, { name: `${kind}-far`, size, shadow: true }, { name: `${kind}-wheel`, size: size * WHEELS[kind].length, shadow: false }].map((slot) => ({ ...slot, geometry: grey(models.get(slot.name)!.geometry), ref: keep(slot.name) }))
  }), [all, models])
  const beams = useMemo(() => (mesh: InstancedMesh | null) => { if (mesh) meshes.current.set('beam', mesh); else meshes.current.delete('beam') }, [])

  useFrame(({ camera }) => {
    const { x, z } = playerView.position, near = z > -200
    sight.setFromProjectionMatrix(whole.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    stepTraffic(all, [{ x, z, along: playerView.riding ? -Math.sin(bike.yaw) * bike.speed : 0 }], x, near ? Math.min(gameClock.delta, 0.1) : 0)
    const counts = new Map<string, number>()
    const add = (name: string, matrix: Matrix4, coat?: string) => {
      const mesh = meshes.current.get(name), i = counts.get(name) ?? 0
      if (!mesh) return
      mesh.setMatrixAt(i, matrix)
      if (coat) mesh.setColorAt(i, color.set(coat))
      counts.set(name, i + 1)
    }
    const show = (kind: Kind, coat: string, rolled: number, lit: boolean) => {
      place.updateMatrix()
      const away = eye.copy(camera.position).distanceTo(place.position)
      ball.center.copy(place.position)
      if (away > 24 && !sight.intersectsSphere(ball)) return            // near ones still throw a shadow into the picture
      add(away < FAR[kind] ? kind : `${kind}-far`, place.matrix, coat)
      if (away < FAR[kind]) for (const [wx, wy, wz] of WHEELS[kind]) add(`${kind}-wheel`, whole.multiplyMatrices(place.matrix, part.makeTranslation(wx, wy, wz)).multiply(spin.makeRotationX(-rolled / RADIUS[kind])))
      if (lit && away < 120) add('beam', whole.multiplyMatrices(place.matrix, part.makeScale(kind === 'bike' ? 3.4 : 6, 1, kind === 'bike' ? 8 : 13).setPosition(0, 0.03, -LENGTH[kind] / 2 + 0.2)))
    }
    const dark = dayClock.hour < 6 || dayClock.hour > 17.7
    // The player's own
    place.position.set(...bike.position)
    place.rotation.set(bike.pitch, bike.yaw, playerView.riding ? bike.lean : 0.16, 'YXZ')
    show('bike', bike.paint, bike.rolled, dark && playerView.riding)
    if (near) {
      for (const vehicle of all) {
        if (vehicle.x < ROAD.from || vehicle.x > ROAD.to || !isOut(vehicle)) continue
        if (Math.abs(vehicle.x - x) < 14 && Math.abs(vehicle.z - z) < 8) obstacles.push({ x: vehicle.x, z: vehicle.z, halfX: LENGTH[vehicle.kind] / 2, halfZ: vehicle.kind === 'bike' ? 0.3 : vehicle.kind === 'car' ? 0.85 : 1.2 })
        place.position.set(vehicle.x, STREET, vehicle.z)
        place.rotation.set(0, vehicle.way > 0 ? -Math.PI / 2 : Math.PI / 2, vehicle.lean, 'YXZ')
        show(vehicle.kind, vehicle.paint, vehicle.rolled, dark)
      }
      for (const { at, yaw, paint } of PARKED) {
        if (Math.abs(at[0] - x) > 160) continue
        place.position.set(...at)
        place.rotation.set(0, yaw, 0.16, 'YXZ')                      // on its side stand
        show('bike', paint, 0.3, false)
      }
    }
    settle(meshes.current, counts)
  })
  return (
    <>
      {slots.map(({ name, size, geometry, ref, shadow }) => <Fleet key={name} ref={ref} geometry={geometry} size={size} shadow={shadow} />)}
      <Fleet ref={beams} geometry={beam} size={all.length + 1} skin={beamMaterial} shadow={false} />
    </>
  )
}

/** Draws only as many copies as were placed. */
function settle(meshes: Map<string, InstancedMesh>, counts: Map<string, number>) {
  for (const [name, mesh] of meshes) {
    mesh.count = counts.get(name) ?? 0
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}

/** Colours come packed with an alpha that is not needed. */
function grey(geometry: BufferGeometry) {
  const colours = geometry.getAttribute('color')
  if (colours.itemSize === 3) return geometry
  const out = new Float32Array(colours.count * 3)
  for (let i = 0; i < colours.count; i++) { out[i * 3] = colours.getX(i); out[i * 3 + 1] = colours.getY(i); out[i * 3 + 2] = colours.getZ(i) }
  return geometry.setAttribute('color', new BufferAttribute(out, 3))
}

/** Motorbikes with their riders, cars and buses along the sea front, and the bikes parked in front of the shops. */
export function Traffic() {
  const low = useQuality() === 'low', all = useMemo(() => (low ? createTraffic(6, 2, 1) : createTraffic(14, 5, 2)), [low])
  return (
    <>
      <Suspense><Vehicles all={all} /></Suspense>
      {all.filter(({ kind }) => kind === 'bike').map((vehicle, i) => <Suspense key={i}><Riders vehicle={vehicle} seed={i} /></Suspense>)}
    </>
  )
}

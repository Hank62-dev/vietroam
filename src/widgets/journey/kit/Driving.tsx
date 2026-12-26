import { useFrame } from '@react-three/fiber'
import { Suspense, use, useMemo, useRef, useState } from 'react'
import { Vector3, type Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { bike, holdBar, obstacles, playerView, SADDLE, STAND } from '@/entities/player'
import { dayClock } from '@/entities/time-of-day'
import { someone } from '@/features/locals'
import { gameClock } from '@/shared/lib/game-clock'
import { createShow, loadVehicles, VehicleModels } from '@/shared/nature/vehicles'
import type { Parked, Stage } from './plan'
import { createTraffic, isOut, LENGTH, stepTraffic, trackOf, WIDTH, type Track, type Vehicle } from './roads'

/** Share of the lean that shows in the front wheel. */
const STEERS = 0.45, HELMETS = ['#e8e4d8', '#22262b', '#b3282d', '#2c5f86', '#d8a13a', '#5d7f6a']
/** Metres from which nobody can tell whether somebody sits on the bike. */
const SEEN = 110

/** People on a bike: the one who steers, and often someone behind. */
function Riders({ vehicle, seed }: { vehicle: Vehicle; seed: number }) {
  const group = useRef<Group>(null), steer = useRef<Motion>({ speed: 0, grounded: true, act: 'ride', hands: { left: new Vector3(), right: new Vector3() }, ride: { lean: 0, steer: 0, push: 0, foot: 0 } }), sit = useRef<Motion>({ speed: 0, grounded: true, act: 'sit' })
  const looks = useMemo(() => [0, 1].map((k) => ({ ...someone(400 + seed * 2 + k), hat: false, helmet: HELMETS[(seed * 2 + k) % HELMETS.length]! })), [seed])
  useFrame(({ camera }) => {
    const on = group.current!, { x, y, z, yaw, pitch, lean } = vehicle
    on.visible = isOut(vehicle, dayClock.hour) && Math.hypot(camera.position.x - x, camera.position.z - z) < SEEN
    const { hands, ride } = steer.current
    ride!.lean = vehicle.lean
    ride!.steer = vehicle.lean * STEERS
    holdBar(ride!.steer, hands!)
    on.position.set(x, y, z)
    on.rotation.set(pitch, yaw, lean, 'YXZ')
  })
  return (
    <group ref={group} visible={false}>
      <group position={SADDLE}><Person look={looks[0]!} motion={steer} offset={seed} /></group>
      {seed % 3 === 0 && <group position={[0, 0.355, 0.5]}><Person look={looks[1]!} motion={sit} offset={seed + 0.5} /></group>}
    </group>
  )
}

function Vehicles({ all, tracks, parked }: { all: Vehicle[]; tracks: Track[]; parked: readonly Parked[] }) {
  const models = use(loadVehicles()), [show] = useState(createShow), count = (kind: Vehicle['kind']) => all.filter((vehicle) => vehicle.kind === kind).length
  useFrame(({ camera }) => {
    const { x, z } = playerView.position, { place } = show, dark = dayClock.hour < 6 || dayClock.hour > 17.7
    stepTraffic(all, tracks, [{ x, z, ...(playerView.riding && { vx: -Math.sin(bike.yaw) * bike.speed, vz: -Math.cos(bike.yaw) * bike.speed }) }], Math.min(gameClock.delta, 0.1))
    show.begin(camera)
    place.position.set(bike.position[0], bike.position[1] + bike.lift, bike.position[2])
    place.rotation.set(bike.pitch + bike.nod, bike.yaw, bike.lean, 'YXZ')
    show.vehicle('bike', bike.paint, bike.rolled, dark && playerView.riding, bike.steer)
    for (const vehicle of all) {
      if (!isOut(vehicle, dayClock.hour)) continue
      const { kind, yaw } = vehicle, c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)), long = LENGTH[kind] / 2, wide = WIDTH[kind] / 2 - 0.05
      if (Math.abs(vehicle.x - x) < 14 && Math.abs(vehicle.z - z) < 14) obstacles.push({ x: vehicle.x, z: vehicle.z, halfX: s * long + c * wide, halfZ: c * long + s * wide })
      place.position.set(vehicle.x, vehicle.y, vehicle.z)
      place.rotation.set(vehicle.pitch, yaw, vehicle.lean, 'YXZ')
      show.vehicle(kind, vehicle.paint, vehicle.rolled, dark, vehicle.lean * STEERS)
    }
    for (const { at, yaw, paint } of parked) {
      if (Math.abs(at[0] - x) > 150 || Math.abs(at[2] - z) > 150) continue
      place.position.set(...at)
      place.rotation.set(0, yaw, STAND.lean, 'YXZ')                      // on its side stand
      show.vehicle('bike', paint, 0.3, false, STAND.steer)
    }
    show.settle()
  })
  return <VehicleModels show={show} models={models} most={{ bike: count('bike') + parked.length + 1, car: count('car'), bus: count('bus') }} />
}

/** What drives on the roads of a place, what is parked beside them, and the motorbike of the player. */
export function Traffic({ roads, parked = [], share }: NonNullable<Stage['traffic']> & { share: number }) {
  const all = useMemo(() => createTraffic(roads, share), [roads, share]), tracks = useMemo(() => roads.map(trackOf), [roads])
  return (
    <>
      <Suspense><Vehicles all={all} tracks={tracks} parked={parked} /></Suspense>
      {all.filter(({ kind }) => kind === 'bike').map((vehicle, i) => <Suspense key={i}><Riders vehicle={vehicle} seed={i} /></Suspense>)}
    </>
  )
}

import { useFrame } from '@react-three/fiber'
import { Suspense, use, useMemo, useRef, useState } from 'react'
import { Vector3, type Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { bike, holdBar, obstacles, playerView, SADDLE, STAND } from '@/entities/player'
import { useQuality } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { someone } from '@/features/locals'
import { gameClock } from '@/shared/lib/game-clock'
import { createShow, loadVehicles, VehicleModels, type Kind } from '@/shared/nature/vehicles'
import { PARKED } from '../lib/parked'
import { TOWN } from '../lib/terrain'
import { busyness, createTraffic, LENGTH, ROAD, stepTraffic, type Vehicle } from '../lib/traffic'

const STREET = TOWN + 0.025
/** Share of the lean that shows in the front wheel. */
const STEERS = 0.45
const HELMETS = ['#e8e4d8', '#22262b', '#b3282d', '#2c5f86', '#d8a13a', '#5d7f6a']

/** People on a bike: the one who steers, and often someone behind. */
function Riders({ vehicle, seed }: { vehicle: Vehicle; seed: number }) {
  const group = useRef<Group>(null), steer = useRef<Motion>({ speed: 0, grounded: true, act: 'ride', hands: { left: new Vector3(), right: new Vector3() }, ride: { lean: 0, steer: 0, push: 0, foot: 0 } }), sit = useRef<Motion>({ speed: 0, grounded: true, act: 'sit' })
  const looks = useMemo(() => [0, 1].map((k) => ({ ...someone(400 + seed * 2 + k), hat: false, helmet: HELMETS[(seed * 2 + k) % HELMETS.length]! })), [seed])
  useFrame(() => {
    const on = group.current!
    on.visible = vehicle.x > ROAD.from && vehicle.x < ROAD.to && isOut(vehicle)
    const { hands, ride } = steer.current
    ride!.lean = vehicle.lean
    ride!.steer = vehicle.lean * STEERS
    holdBar(ride!.steer, hands!)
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
  const models = use(loadVehicles()), [show] = useState(createShow), count = (kind: Kind) => all.filter((vehicle) => vehicle.kind === kind).length
  useFrame(({ camera }) => {
    const { x, z } = playerView.position, near = z > -200, { place } = show
    stepTraffic(all, [{ x, z, along: playerView.riding ? -Math.sin(bike.yaw) * bike.speed : 0 }], x, near ? Math.min(gameClock.delta, 0.1) : 0)
    show.begin(camera)
    const dark = dayClock.hour < 6 || dayClock.hour > 17.7
    // The player's own
    place.position.set(bike.position[0], bike.position[1] + bike.lift, bike.position[2])
    place.rotation.set(bike.pitch + bike.nod, bike.yaw, bike.lean, 'YXZ')
    show.vehicle('bike', bike.paint, bike.rolled, dark && playerView.riding, bike.steer)
    if (near) {
      for (const vehicle of all) {
        if (vehicle.x < ROAD.from || vehicle.x > ROAD.to || !isOut(vehicle)) continue
        if (Math.abs(vehicle.x - x) < 14 && Math.abs(vehicle.z - z) < 8) obstacles.push({ x: vehicle.x, z: vehicle.z, halfX: LENGTH[vehicle.kind] / 2, halfZ: vehicle.kind === 'bike' ? 0.3 : vehicle.kind === 'car' ? 0.85 : 1.2 })
        place.position.set(vehicle.x, STREET, vehicle.z)
        place.rotation.set(0, vehicle.way > 0 ? -Math.PI / 2 : Math.PI / 2, vehicle.lean, 'YXZ')
        show.vehicle(vehicle.kind, vehicle.paint, vehicle.rolled, dark, vehicle.lean * STEERS)
      }
      for (const { at, yaw, paint } of PARKED) {
        if (Math.abs(at[0] - x) > 160) continue
        place.position.set(...at)
        place.rotation.set(0, yaw, STAND.lean, 'YXZ')                      // on its side stand
        show.vehicle('bike', paint, 0.3, false, STAND.steer)
      }
    }
    show.settle()
  })
  return <VehicleModels show={show} models={models} most={{ bike: count('bike') + PARKED.length + 1, car: count('car'), bus: count('bus') }} />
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

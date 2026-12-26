import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Vector3, type Group } from 'three'
import { obstacles, playerView, requestTravel, type Perch } from '@/entities/player'
import { gameClock } from '@/shared/lib/game-clock'
import type { Vec3 } from '@/shared/lib/world'
import { afloat } from '@/shared/nature/lib/afloat'
import { useBoat } from './model'
import { createVoyage, paceAt, type Pose, type Stop } from './voyage'

interface Props {
  way: readonly (readonly [x: number, z: number])[]
  stops: readonly Stop[]
  half: readonly [long: number, wide: number]
  /** Where the passenger sits, seen from the middle of the boat. */
  seat: Vec3
  /** Its top speed in metres per second. */
  pace?: number
  /** It runs on rails at this height, to and fro, and the cars in front of it follow the bends on their own. */
  rail?: { height: (x: number, z: number) => number; cars: readonly { ahead: number; body: ReactNode }[] }
  children: ReactNode
}

/** Seconds at a berth before the boat goes on by itself. */
const STAY = 9
const floor = new Vector3(), at: Pose = { x: 0, z: 0, yaw: 0 }, car: Pose = { x: 0, z: 0, yaw: 0 }, perch: Perch = { yaw: 0, act: 'look', eye: 1.35, reach: 2.7 }

/** A boat that takes the player around the bay from stop to stop. Otherwise it waits where the player is. */
export function Ferry({ way, stops, half, seat, pace, rail, children }: Props) {
  const boat = useRef<Group>(null), front = useRef<Group>(null), voyage = useMemo(() => createVoyage(way, stops.map(({ berth }) => berth), !!rail), [way, stops, rail]), run = useRef({ along: -1, speed: 0, stay: 0 })
  useEffect(() => () => { if (useBoat.getState().stage !== 'waiting') playerView.carrier = playerView.perch = null }, [])

  // Before the player, who may be sitting in it.
  useFrame(() => {
    const now = run.current, on = boat.current!, { stage, stop, left, leaving, from } = useBoat.getState(), { x, z } = playerView.position, delta = Math.min(gameClock.delta, 0.1)
    if (stage === 'waiting') {
      voyage.pose(now.along, at)
      if (now.along < 0 || Math.hypot(at.x - x, at.z - z) > 120) {
        // Unseen it goes to the berth that is nearest to the player.
        const best = stops.reduce((near, { berth }, i) => (Math.hypot(berth[0] - x, berth[1] - z) < Math.hypot(stops[near]!.berth[0] - x, stops[near]!.berth[1] - z) ? i : near), 0)
        now.along = voyage.stops[best]!
      }
      now.speed = 0
    } else {
      if (from !== null) { now.along = voyage.stops[from]!; now.speed = 0; useBoat.setState({ from: null }) }
      if (stage === 'sailing') {
        const togo = (((voyage.stops[stop]! - now.along) % voyage.length) + voyage.length) % voyage.length
        now.speed = paceAt(now.speed, togo, delta, pace)
        if (togo < 0.4 || togo > voyage.length - 1) { now.along = voyage.stops[stop]!; now.speed = 0; now.stay = STAY; useBoat.setState({ stage: 'moored', left: STAY }) } else {
          now.along = (now.along + Math.min(now.speed * delta, togo)) % voyage.length
          const shown = Math.ceil(togo / 5) * 5
          if (shown !== left) useBoat.setState({ left: shown })
        }
      } else {
        now.stay -= delta
        const shown = Math.max(Math.ceil(now.stay), 0)
        if (leaving) { playerView.carrier = playerView.perch = null; useBoat.setState({ stage: 'waiting', leaving: false }); requestTravel(stops[stop]!.ashore) } else if (now.stay <= 0) useBoat.setState({ stage: 'sailing', stop: (stop + 1) % stops.length, left: 0 }) 
        else if (shown !== left) useBoat.setState({ left: shown })
      }
    }
    voyage.pose(now.along, at)
    if (rail) {
      const shake = 0.012 * Math.min(now.speed / 4, 1), beat = now.along * 0.9
      on.position.set(at.x, rail.height(at.x, at.z) + shake * Math.abs(Math.sin(beat)), at.z)
      on.rotation.set(shake * 0.5 * Math.sin(beat * 0.5), at.yaw, 0, 'YXZ')
      for (const [i, { ahead }] of rail.cars.entries()) { const one = front.current!.children[i]!; voyage.pose(now.along, car, ahead); one.position.set(car.x, rail.height(car.x, car.z), car.z); one.rotation.y = car.yaw; one.userData.speed = now.speed * (at.back ? -1 : 1) }
    } else {
      afloat(on, at.x, at.z, at.yaw, half, gameClock.elapsed, { roll: 0.5 })
      // Leans a little into its turns, and lifts the bow as it picks up speed.
      on.rotation.z += now.speed * 0.0035
    }
    on.updateMatrixWorld()
    if (useBoat.getState().stage !== 'waiting') {
      floor.set(...seat).applyMatrix4(on.matrixWorld)
      playerView.carrier = floor
      perch.yaw = at.yaw + (at.back ? Math.PI / 2 : -Math.PI / 2)
      playerView.perch = perch
    } else if (Math.hypot(at.x - x, at.z - z) < 24) { const c = Math.abs(Math.cos(at.yaw)), s = Math.abs(Math.sin(at.yaw)); obstacles.push({ x: at.x, z: at.z, halfX: c * half[0] + s * half[1], halfZ: s * half[0] + c * half[1] }) }
  }, -60)
  return <><group ref={boat}>{children}</group>{rail && <group ref={front}>{rail.cars.map(({ body }, i) => <group key={i}>{body}</group>)}</group>}</>
}

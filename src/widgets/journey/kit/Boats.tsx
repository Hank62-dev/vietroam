import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import type { Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { obstacles, playerView } from '@/entities/player'
import { someone } from '@/features/locals'
import { Ferry } from '@/features/ride-boat'
import type { Look } from '@/shared/config/look'
import { LAYER } from '@/shared/config/scene'
import { gameClock } from '@/shared/lib/game-clock'
import { merge } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { afloat } from '@/shared/nature/lib/afloat'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { courseOf } from './fleet'
import type { Guest, Stage } from './plan'

function Boatman({ at, look, act, turn = 0, seed }: { at: Vec3; look: Look; act: 'scull' | 'row' | 'breathe' | 'sit'; turn?: number; seed: number }) {
  const motion = useRef<Motion>({ speed: 0, grounded: true, act, holding: act === 'scull' ? 'oar' : act === 'row' ? 'paddle' : null })
  return <group position={at} rotation-y={turn - Math.PI / 2}><Suspense><Person look={look} motion={motion} offset={seed} /></Suspense></group>
}

const Guests = ({ of, seed }: { of: readonly Guest[]; seed: number }) => of.map(({ at, turn }, k) => <Boatman key={k} at={at} turn={turn} look={{ ...someone(seed + k * 7), hat: false }} act="sit" seed={seed + k} />)

/** Boats at anchor, boats under way, and the one that takes the player along. */
export function Boats({ models, fleet, ferry }: NonNullable<Stage['boats']>) {
  const rail = ferry?.rail, boats = useRef<Group>(null), shapes = useMemo(() => Object.fromEntries(Object.entries(models).map(([kind, build]) => [kind, merge(build())])), [models])
  const train = useMemo(() => rail && { height: rail.height, cars: rail.cars.map(({ ahead, kind, guests }, i) => ({ ahead, body: <><mesh geometry={shapes[kind]} material={surfaceMaterial} castShadow receiveShadow />{i === 0 && rail.Steam && <rail.Steam />}{guests && <Guests of={guests} seed={i * 40 + 940} />}</> })) }, [rail, shapes])
  useFrame(() => {
    const time = gameClock.elapsed, { x: px, z: pz } = playerView.position
    for (const [i, vessel] of fleet.entries()) {
      const { x, z, yaw } = courseOf(vessel, time), [long, wide] = vessel.half, c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw))
      afloat(boats.current!.children[i]!, x, z, yaw, vessel.half, time, { roll: long > 5 ? 0.6 : 0.85, seed: i })
      if (Math.abs(x - px) < 20 && Math.abs(z - pz) < 20) obstacles.push({ x, z, halfX: c * long + s * wide, halfZ: s * long + c * wide })
    }
  })
  return (
    <>
      <group ref={boats}>
        {fleet.map(({ kind, crew, guests, round }, i) => (
          <group key={i}>
            <mesh geometry={shapes[kind]} material={surfaceMaterial} castShadow receiveShadow />
            <group name={LAYER.people}>
              {crew !== undefined && <Boatman at={kind === 'coracle' ? [-0.1, -0.12, 0] : [-0.9, 0.05, 0]} look={{ ...someone(crew * 31 + 800), hat: true }} act={kind === 'coracle' ? (round ? 'row' : 'sit') : round ? 'scull' : 'breathe'} seed={crew} />}
              {guests?.map((at, k) => <Boatman key={k} at={[...at]} look={{ ...someone(i * 17 + k * 5 + 860), hat: false }} act="sit" seed={i + k} />)}
            </group>
          </group>
        ))}
      </group>
      {ferry && <Ferry way={ferry.way} stops={ferry.stops} half={ferry.half} seat={ferry.seat} pace={ferry.pace} rail={train}><mesh geometry={shapes[ferry.kind]} material={surfaceMaterial} castShadow receiveShadow />{ferry.guests && <Guests of={ferry.guests} seed={900} />}{ferry.crew && <group name={LAYER.people}><Boatman {...ferry.crew} seed={2} /></group>}</Ferry>}
    </>
  )
}

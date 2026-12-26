import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import type { Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { obstacles, playerView } from '@/entities/player'
import { someone } from '@/features/locals'
import { Ferry } from '@/features/ride-boat'
import { gameClock } from '@/shared/lib/game-clock'
import { merge } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { afloat } from '@/shared/nature/lib/afloat'
import { ghe, sampan, trawler } from '@/shared/nature/models/boats'
import { bayUniforms, GLINTS } from '@/shared/nature/shaders/common'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { courseOf, FLEET } from '../lib/fleet'
import { PIER, VILLAGE } from '../lib/layout'
import { STOPS, WAY } from '../lib/route'
import { JUNK, junk } from '../models/junk'

/** Lamps that lie on the water as long streaks at night. */
const glints: { at: Vec3; paint: Vec3; away: number }[] = [
  ...[-7, 0, 7].map((x): Vec3 => [VILLAGE.x + x, VILLAGE.y + 2.4, VILLAGE.z + 5]), ...[21, 38].map((x): Vec3 => [VILLAGE.x + x, VILLAGE.y + 2.4, VILLAGE.z + 3]), [PIER.x - 3.7, PIER.y + 3.4, PIER.to + 0.6] as Vec3, ...FLEET.filter(({ kind }) => kind === 'junk').map(({ x, z }): Vec3 => [x, 2.8, z]),
].map((at) => ({ at, paint: [26, 17, 8], away: 0 }))
/** On the bench at the bow. */
const SEAT: Vec3 = [3.5, JUNK.deck, 0.3]

function Rower({ seed }: { seed: number }) {
  const motion = useRef<Motion>({ speed: 0, grounded: true, act: 'scull', holding: 'oar' })
  return <group position={[0.2, 0.02, 0]} rotation-y={-Math.PI / 2}><Suspense><Person look={{ ...someone(seed * 31 + 800), hat: true }} motion={motion} offset={seed} /></Suspense></group>
}
function Helmsman() {
  const motion = useRef<Motion>({ speed: 0, grounded: true, act: 'breathe' })
  return <group position={[-6.5, JUNK.deck, 0.35]} rotation-y={-Math.PI / 2}><Suspense><Person look={{ body: 'male-adult-14', shirt: '#6b4a34', trousers: '#33373d', tan: 0.9, hat: true }} motion={motion} offset={2} /></Suspense></group>
}

/** Sailing junks, rowing boats around the village, and the ferry that takes the player along. */
export function Boats() {
  const fleet = useRef<Group>(null), shapes = useMemo(() => ({ junk: merge(junk()), sampan: merge(sampan()), ghe: merge(ghe('#2c6e91')), trawler: merge(trawler('#2468a0', '#dfe9e6')) }), [])
  useFrame(({ camera }) => {
    const time = gameClock.elapsed, { x: px, z: pz } = playerView.position
    for (const [i, vessel] of FLEET.entries()) {
      const on = fleet.current!.children[i]!, { x, z, yaw } = courseOf(vessel, time), [long, wide] = vessel.half, c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw))
      afloat(on, x, z, yaw, vessel.half, time, { roll: vessel.half[0] > 5 ? 0.6 : 0.85, seed: i })
      if (Math.abs(x - px) < 20 && Math.abs(z - pz) < 20) obstacles.push({ x, z, halfX: c * long + s * wide, halfZ: s * long + c * wide })
    }
    if (bayUniforms.uNight.value <= 0) return
    for (const glint of glints) glint.away = Math.hypot(glint.at[0] - camera.position.x, glint.at[2] - camera.position.z)
    glints.sort((a, b) => a.away - b.away)
    for (let i = 0; i < GLINTS; i++) { const { at, paint } = glints[i]!; bayUniforms.uGlintAt.value[i]!.set(...at); bayUniforms.uGlint.value[i]!.set(...paint) }
  })
  return (
    <>
      <group ref={fleet}>
        {FLEET.map(({ kind, crew }, i) => (
          <group key={i}>
            <mesh geometry={shapes[kind]} material={surfaceMaterial} castShadow receiveShadow />
            {crew && <Rower seed={crew} />}
          </group>
        ))}
      </group>
      <Ferry way={WAY} stops={STOPS} half={JUNK.half} seat={SEAT}>
        <mesh geometry={shapes.junk} material={surfaceMaterial} castShadow receiveShadow />
        <Helmsman />
      </Ferry>
    </>
  )
}

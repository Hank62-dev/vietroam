import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import type { Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { obstacles, playerView } from '@/entities/player'
import { LAYER } from '@/shared/config/scene'
import { gameClock } from '@/shared/lib/game-clock'
import { merge } from '@/shared/lib/mesh-kit'
import { someone } from '@/features/locals'
import { courseOf, FLEET, type Glint } from '../lib/fleet'
import { VENUE_GLINTS } from '../lib/venues'
import { afloat } from '@/shared/nature/lib/afloat'
import { coracle, ghe, trawler } from '@/shared/nature/models/boats'
import { bayUniforms, GLINTS } from '@/shared/nature/shaders/common'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'

const SQUID: [number, number, number] = [70, 96, 84]
const atSea = FLEET.flatMap(({ lamps }) => (lamps ? [{ at: [0, 3.1, 0] as [number, number, number], paint: SQUID.map((part) => part * lamps) as [number, number, number], away: 0 }] : []))
/** Sorted by distance, so the same lamp is not always at the same place here. */
const glints: (Glint & { away: number })[] = [...atSea, ...VENUE_GLINTS.map((glint) => ({ ...glint, away: 0 }))]

function Crew({ seed }: { seed: number }) {
  const motion = useRef<Motion>({ speed: 0, grounded: true, act: 'row', holding: 'paddle' })
  return <group position={[-0.32, -0.12, 0]} rotation-y={-Math.PI / 2}><Suspense><Person look={{ ...someone(seed * 31 + 400, 'man'), hat: true }} motion={motion} offset={seed} /></Suspense></group>
}

/** Fishing vessels, small boats and round baskets, lifted and tilted by the same waves that one sees. */
export function Boats() {
  const fleet = useRef<Group>(null), shapes = useMemo(() => {
    const made = new Map<string, ReturnType<typeof merge>>()
    return FLEET.map(({ kind, paint, house = '' }) => {
      const key = `${kind} ${paint}`
      if (!made.has(key)) made.set(key, merge(kind === 'trawler' ? trawler(paint, house) : kind === 'ghe' ? ghe(paint) : coracle()))
      return made.get(key)!
    })
  }, [])

  useFrame(({ camera }) => {
    const time = gameClock.elapsed, { x: px, z: pz } = playerView.position
    let lamp = 0
    for (const [i, vessel] of FLEET.entries()) {
      const on = fleet.current!.children[i]!, { x, z, yaw } = courseOf(vessel, time), [long, wide] = vessel.half, cos = Math.cos(yaw), sin = Math.sin(yaw)
      if (Math.hypot(x - camera.position.x, z - camera.position.z) < 700) afloat(on, x, z, yaw, vessel.half, time, { roll: vessel.kind === 'trawler' ? 0.6 : 0.85, seed: i })
      else { on.position.set(x, 0, z); on.rotation.set(0, yaw, 0, 'YXZ') }
      if (vessel.lamps) { const { at } = atSea[lamp++]!; at[0] = x; at[1] = 3.1 + on.position.y; at[2] = z }
      if (Math.abs(x - px) < 20 && Math.abs(z - pz) < 20) obstacles.push({ x, z, halfX: Math.abs(cos) * long + Math.abs(sin) * wide, halfZ: Math.abs(sin) * long + Math.abs(cos) * wide })
    }
    // The nearest lamps lie on the water as long streaks.
    if (bayUniforms.uNight.value <= 0) return
    for (const glint of glints) glint.away = Math.hypot(glint.at[0] - camera.position.x, glint.at[2] - camera.position.z) / Math.sqrt(glint.paint[1] + glint.paint[0])
    glints.sort((a, b) => a.away - b.away)
    for (let i = 0; i < GLINTS; i++) { const { at, paint } = glints[i]!; bayUniforms.uGlintAt.value[i]!.set(...at); bayUniforms.uGlint.value[i]!.set(...paint) }
  })

  return (
    <group name={LAYER.modern}>
      <group ref={fleet}>
        {FLEET.map(({ crew }, i) => (
          <group key={i}>
            <mesh geometry={shapes[i]} material={surfaceMaterial} castShadow receiveShadow />
            {crew && <Crew seed={crew} />}
          </group>
        ))}
      </group>
    </group>
  )
}

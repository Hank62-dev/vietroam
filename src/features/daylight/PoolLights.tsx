import { useFrame } from '@react-three/fiber'
import type { PointLight } from 'three'
import { playerView } from '@/entities/player'
import type { Vec3 } from '@/shared/lib/world'
import { bayUniforms } from '@/shared/nature/shaders/common'

/** A place with real light. Those that are `indoors` also shine by day. */
export interface Pool { at: Vec3; power: number; reach: number; color: string; indoors?: boolean }

/** Real lights are expensive, so three of them move to wherever the player is. */
const LIGHTS = 3
export const poolLights: (PointLight | null)[] = []

/** The few real lights, which wander to the pools around the player. */
export function PoolLights({ pools }: { pools: readonly Pool[] }) {
  useFrame(() => {
    const on = Math.min(bayUniforms.uNight.value * 2, 1), { x, z } = playerView.position
    const near = pools.map((pool) => ({ pool, away: pool.at[1] < -20 ? Infinity : Math.hypot(pool.at[0] - x, pool.at[2] - z) })).sort((a, b) => a.away - b.away)
    for (let i = 0; i < LIGHTS; i++) {
      const light = poolLights[i], entry = near[i]
      if (!light || !entry) continue
      const { pool, away } = entry
      light.position.set(...pool.at)
      light.color.set(pool.color)
      light.distance = pool.reach
      // Fades with the distance, so that nobody sees a light move to another place.
      light.intensity = pool.power * Math.max(on, pool.indoors ? 0.75 : 0) * Math.min(Math.max((110 - away) / 30, 0), 1)
    }
  })
  // When the number of lights changes, every shader has to be made again.
  return Array.from({ length: LIGHTS }, (_, i) => <pointLight key={i} ref={(light) => { poolLights[i] = light }} decay={1.6} intensity={0} />)
}

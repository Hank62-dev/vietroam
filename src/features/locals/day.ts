import type { Hours } from '@/shared/lib/hours'
import type { Vec3 } from '@/shared/lib/world'
import type { KiteSpot } from '@/shared/nature/Kites'
import { someone, type Stander } from './folk'

/** Exercise before the sun is hot, a rest in the shade, and an evening together. Everybody else goes by these hours too. */
export const DAWN: Hours = [5, 7.6], NOON: Hours = [11.4, 13.4], DUSK: Hours = [17.6, 21.6], BREEZE: Hours = [14.5, 18.4]

const round = ([x, y, z]: Vec3, reach: number, count: number, turn: number) => Array.from({ length: count }, (_, i) => { const angle = (i / count) * Math.PI * 2 + turn; return { at: [x + Math.sin(angle) * reach, y, z + Math.cos(angle) * reach] as Vec3, yaw: angle } })

/** What one open place, 3 m across, sees in a day. `yaw` is where those look who exercise. */
export function daily(at: Vec3, seed: number, yaw = 0): Stander[] {
  const [x, y, z] = at, aside = (right: number, back: number): Vec3 => [x + Math.cos(yaw) * right + Math.sin(yaw) * back, y, z - Math.sin(yaw) * right + Math.cos(yaw) * back]
  return [
    ...([[0, -1.1], [-1.1, 0.5], [1.1, 0.5]] as const).map(([right, back], i): Stander => ({ at: aside(right, back), yaw, look: someone(seed + i * 7, i === 1 ? 'man' : 'woman'), act: 'stretch', hours: DAWN })),
    ...round(at, 0.6, 2, seed).map(({ at: spot, yaw: to }, i): Stander => ({ at: spot, yaw: to, look: { ...someone(seed + 30 + i * 5), hat: i === 0 }, act: 'crouch', hours: NOON })),
    ...round(at, 0.85, 4, seed + 1).map(({ at: spot, yaw: to }, i): Stander => ({ at: spot, yaw: to, look: someone(seed + 50 + i * 3, i === 3 ? 'child' : 'any'), act: i % 2 ? 'breathe' : 'talk', hours: DUSK })),
  ]
}

/** A child at the other end of every string. */
export const flyers = (spots: readonly KiteSpot[], seed: number): Stander[] => spots.map(({ at, wind }, i) => ({ at, yaw: wind, look: { ...someone(seed + i * 3, i % 2 ? 'any' : 'child'), hat: false }, act: 'kite', hours: BREEZE }))

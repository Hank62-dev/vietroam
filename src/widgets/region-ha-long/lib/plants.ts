import { hammockBetween, type Hammock } from '@/entities/item'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import type { PlantSpot } from '@/shared/nature/Copies'
import { scatter } from '@/shared/nature/lib/scatter'
import { BENCHES, BOARD_SPOTS, STALL } from './layout'
import { groundHeight, ISLE, offShore, PEAK, stepsAt } from './terrain'

const on = (x: number, z: number): Vec3 => [x, groundHeight(x, z) - 0.08, z]
const spots = (places: [number, number][], scale = 1): PlantSpot[] => places.map(([x, z], i) => ({ at: on(x, z), turn: i * 2.3, scale: scale * (0.85 + noise2(i * 3.7, 5) * 0.35) }))

/** In front of the woods, over the sand. */
export const PALMS = spots([[-9.5, 24.5], [-3, 25.6], [-17.5, 23.4], [14, 25.5], [19.5, 22.5], [-26, 20], [-31, 15.5], [24.5, 21.5]])
export const SHADE_TREES = spots([[-10, 35], [3.4, 38], [-19, 31], [18, 33], [-28, 28], [26, 27]], 0.95)
const clear = (x: number, z: number) => Math.hypot(x - STALL[0], z - STALL[2]) > 3 && Object.values(BOARD_SPOTS).every(({ at }) => Math.hypot(at[0] - x, at[2] - z) > 1.6) && BENCHES.every(([bx, , bz]) => Math.hypot(bx - x, bz - z) > 1.8)
const chance = (i: number, k: number) => noise2(i * 12.98 + k * 7.1, k * 78.2 + i * 0.37)
/** Undergrowth along the steps and behind the beach. */
const brush = (count: number, seed: number) => Array.from({ length: count }, (_, i): PlantSpot => {
  const x = -46 + chance(i, seed) * 92, z = 30 + chance(i, seed + 1) * 58
  return { at: on(x, z), turn: chance(i, seed + 2) * 6.28, scale: 0.7 + chance(i, seed + 3) * 0.8 }
}).filter(({ at: [x, y, z] }) => y > 2.6 && !(Math.abs(x + 7) < 12 && z > 62 && z < 80) && stepsAt(x, z).away > 2.3 && clear(x, z) && Math.hypot(x - PEAK.x, z - PEAK.z) > PEAK.radius + 1)
export const BUSHES = brush(260, 1), FERNS = brush(300, 11)

/** Grass between the sand and the hill, and around the pavilion. */
export const grows = (x: number, z: number) => {
  const off = offShore(x, z)
  if (off > -14 || stepsAt(x, z).away < 1.8 || (Math.abs(x + 0.6) < 4.4 && z > 76 && z < 81.1)) return false
  const top = Math.hypot(x - PEAK.x, z - PEAK.z)
  return top < PEAK.radius + 5 ? top > 5.4 && z > PEAK.z - 6 : off > -34 && groundHeight(x, z) < 7
}

/** The woods on the hill. */
export const HILL = scatter(520, 3, [-72, 72], [6, 142], groundHeight, (y, x, z) => y > 4.5 && Math.hypot(x - ISLE.x, z - ISLE.z) < 72 && stepsAt(x, z).away > 4.2 && Math.hypot(x - PEAK.x, z - PEAK.z) > PEAK.radius + 4.5 && !(Math.abs(x + 5) < 26 && z < 84 && y > 33)).map((tree) => ({ ...tree, size: tree.size * 0.72 }))

export const hammockAt = (x: number, z: number): Hammock | null => hammockBetween(PALMS.map(({ at }) => at), x, z, groundHeight)

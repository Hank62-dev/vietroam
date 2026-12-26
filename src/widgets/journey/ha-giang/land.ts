import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import type { Stone } from '@/shared/nature/Karst'
import type { Tower } from '@/shared/nature/models/karst'
import { range } from '@/shared/nature/models/build'
import { createLand, wayAt } from '../kit/land'

// The river runs from north (-z) to south at the bottom of the gorge. The pass is cut into the mountain on its west side, Tu Sản rises straight up in the east.
// In real life the rim of the gorge lies hundreds of metres above the water; here it is 64 m, so that one can walk down.

const EDGE = 188, inside = (z: number) => clamp(z, -EDGE, EDGE)
/** Middle of the river, and of the road, for each z. */
export const riverX = (z: number) => 14 * Math.sin(inside(z) / 62) + 6 * Math.sin(inside(z) / 27 + 1)
export const roadX = (z: number) => -74 + smoothstep(28, 70, Math.abs(z + 15)) * (9 * Math.sin(inside(z) / 34 + 0.6) + 4 * Math.sin(inside(z) / 17))
export const roadY = (z: number) => 64 + 4 * Math.sin((Math.sign(z + 15) * Math.max(Math.abs(inside(z) + 15) - 50, 0)) / 60)
export const HALF = 11
export const ROAD: Vec3[] = range(48, (i): Vec3 => { const z = -188 + i * 8; return [roadX(z), roadY(z), z] })
/** Metres to the right of the middle of the river, seen from the south. */
const across = (x: number, z: number) => (clamp(x, -400, 400) - riverX(z)) / Math.hypot(1, (riverX(z + 1) - riverX(z - 1)) / 2)
const offShore = (x: number, z: number) => HALF + (noise2(z * 0.09, 3) - 0.5) * 2 - Math.abs((x - riverX(z)) / Math.hypot(1, (riverX(z + 1) - riverX(z - 1)) / 2))

/** The way down to the boats. */
export const TRAIL: Vec3[] = [[roadX(58) + 3.4, roadY(58), 58], [-58, 63.4, 74], [-56, 50, 142], [-51, 49, 148], [-45, 47, 143], [-43, 33, 78], [-38, 32, 73], [-32, 30, 78], [-31, 17, 142], [-26, 16, 147], [-20.5, 14.6, 141], [-15, 4.6, 108], [-12.5, 1.6, 100]]
/** The way up to the rock above the road. */
export const KNOLL: Vec3 = [-91, 84, 56]
export const CLIMB: Vec3[] = [[-86, 64, 1], [-95, 70, 16], [-89, 76, 31], [-97, 82, 46], [KNOLL[0], KNOLL[1], 53]]
export const trailAt = wayAt(TRAIL), climbAt = wayAt(CLIMB)

interface Level { x: number; z: number; hx: number; hz: number; y: number; soft: number }
/** Level places: the yard on the inner side of the road, the lookout on its outer side, a field, the landing and a beach in the gorge. */
export const YARD: Level = { x: -95.5, z: -18, hx: 16.5, hz: 25, y: 64, soft: 5 }, LOOKOUT: Level = { x: -63.5, z: -20, hx: 6.5, hz: 13, y: 64, soft: 2.5 }, FIELD: Level = { x: -98, z: -70, hx: 13, hz: 17, y: roadY(-70), soft: 6 }
export const LANDING: Level = { x: riverX(100) - HALF - 7.4, z: 100, hx: 5.6, hz: 10, y: 1.6, soft: 7 }, BEACH: Level = { x: riverX(-118) - HALF - 7, z: -118, hx: 5.6, hz: 13, y: 1.5, soft: 8 }
const LEVELS = [YARD, LOOKOUT, FIELD, LANDING, BEACH]
const beside = ({ x, z, hx, hz }: Level, px: number, pz: number) => Math.max(Math.abs(px - x) - hx, Math.abs(pz - z) - hz)
export const inLevel = (level: Level, x: number, z: number, margin = 0) => beside(level, x, z) < margin

const dry = (x: number, z: number) => {
  const d = across(x, z), rim = roadX(z), top = roadY(z)
  let y: number
  if (d > 0) {
    const e = d - HALF, wall = smoothstep(30, 78, e)
    y = 1.4 + 74 * wall + smoothstep(50, 150, e) * (46 * fbm2(x * 0.012 + 9, z * 0.012) + 10) + smoothstep(140, 520, e) * 110 * fbm2(x * 0.004 + 2, z * 0.004)
  } else {
    const long = Math.max(-across(rim, z) - HALF, 12), share = (-d - HALF) / long, e = rim - x
    y = share < 1 ? 1.4 + (top - 1.4) * Math.max(share, 0) ** 1.3 + 7 * (fbm2(x * 0.05, z * 0.05) - 0.5) * Math.sin(Math.PI * clamp(share, 0, 1)) : top + 98 * (1 - Math.exp(-e / 72)) * smoothstep(-6, 52, e) * (0.72 + 0.56 * fbm2(x * 0.018 + 4, z * 0.018)) + smoothstep(110, 480, e) * 120 * fbm2(x * 0.004 + 7, z * 0.004)
    y = lerp(top - 0.05, y, smoothstep(4.6, 10, Math.abs(e)))
  }
  if (Math.abs(x) > 130 || Math.abs(z) > 170) return y
  for (const level of LEVELS) y = lerp(level.y - 0.05, y, smoothstep(0, level.soft, beside(level, x, z)))
  const down = trailAt(x, z), up = climbAt(x, z), knoll = Math.hypot(x - KNOLL[0], z - KNOLL[2])
  y = lerp(down.y - 0.25, y, smoothstep(1.9, 5, down.away)); y = lerp(up.y - 0.25, y, smoothstep(1.9, 5.5, up.away))
  return lerp(KNOLL[1] - 0.05, y, smoothstep(4, 8, knoll))
}

const ROCK = ['#8d8a80', '#9b968a', '#7d7b74'], GREEN = '#5f7d3e', SCRUB = '#7b8a4c', EARTH = '#94836a', GRAVEL = '#a29c8e'
export const steep = (x: number, z: number) => Math.hypot(dry(x + 1.2, z) - dry(x - 1.2, z), dry(x, z + 1.2) - dry(x, z - 1.2)) / 2.4
export const land = createLand({
  middle: [0, 0], half: 190, cell: 2, far: 1900, bed: 3, bank: 2.6, offShore, dry, calm: 0.09, surf: 0, murk: 0.3, swallows: [0.5, 0.12, 0.2],
  shallows: [0.02, 0.11, 0.085], deep: [0.008, 0.075, 0.066], haze: [0.00072, 0.00082, 0.00102], underWater: [0.01, 0.1, 0.085],
  paint(x, _, z, off) {
    if (off > -2.4) return GRAVEL
    if (trailAt(x, z).away < 1.7 || climbAt(x, z).away < 1.5 || inLevel(YARD, x, z) || inLevel(LOOKOUT, x, z)) return EARTH
    const slope = steep(x, z), patch = noise2(x * 0.07 + 3, z * 0.07)
    return slope > 1.05 + patch * 0.5 ? ROCK[Math.floor(noise2(x * 0.13, z * 0.05) * 2.99)]! : patch > 0.62 ? SCRUB : GREEN
  },
  wild: (x, z) => (inLevel(FIELD, x, z) || Math.abs(x - roadX(z)) < 7 ? 0 : 0.75),
})

let count = 0
const tower = (x: number, z: number, r: number, h: number): Tower => ({ x, z, r, h, seed: ++count * 1.37 })
/** Lower across from the lookout, so that the peaks behind it show. */
const highAt = (z: number) => 72 + 40 * smoothstep(40, 110, Math.abs(z + 10))
/** Tu Sản: one wall out of many towers, right at the water. */
export const NEAR: Stone[] = [...range(9, (i): Stone => {
  const at = (z: number, r: number, h: number) => tower(riverX(z) + HALF + 3 + r * 1.42, z, r, h), z = -184 + i * 46
  return { id: `wall ${i}`, towers: [at(z, 21, highAt(z) + noise2(i, 3) * 30), at(z + 23, 18, highAt(z + 23) - 8 + noise2(i, 8) * 30)], solid: true }
}),
  // Behind the houses and the field
  ...range(3, (i): Stone => ({ id: `back ${i}`, towers: [tower(-134 - (i % 2) * 3, -86 + i * 42, 22, 116 + noise2(i, 21) * 26), tower(-131, -65 + i * 42, 18, 96 + noise2(i, 27) * 22)], solid: true })),
]
/** Peaks behind peaks. The ones at both ends stand where the gorge turns away. */
export const FAR: Stone[] = [
  { id: 'north end', towers: [tower(-30, -372, 74, 214), tower(46, -400, 66, 180)] }, { id: 'south end', towers: [tower(18, 372, 70, 190), tower(-56, 420, 76, 230)] },
  ...range(34, (i): Stone => { const angle = i * 2.39996, away = 300 + (i / 34) ** 0.8 * 1000, x = Math.sin(angle) * away, z = Math.cos(angle) * away, size = 1 + noise2(i * 3.3, 5); return { id: `peak ${i}`, towers: range(2 + (i % 2), (k) => tower(x + k * 46 * size, z + (k % 2) * 34, (40 - k * 7) * size, 150 + 150 * noise2(i * 1.9 + k, 11))) } }),
]

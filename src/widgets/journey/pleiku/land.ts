import { lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand, either, pond, wayAt } from '../kit/land'

// The high plain around Pleiku, drawn closer together than it is. In the west the lake T’Nưng fills an old crater, with a spit of pines reaching into it. In the north-east stands the volcano Chư Đăng Ya, a Jrai village at its foot. Tea grows in the south-east on both sides of the old pines, and a street of the town runs along the south.

export const PLAIN = 10
const SPIT = wayAt([[-6, 0, 28.5], [-50, 0, 28]])
const water = (x: number, z: number) => Math.min(either(pond(x, z, -70, 46, 58, 40), pond(x, z, -86, -4, 52, 36), 10), SPIT(x, z).away - 8 - (noise2(x * 0.13, z * 0.13) - 0.5) * 2)

// ——— The volcano ———
export const PEAK = { x: 92, z: -84, foot: 78, rim: 21, deep: 7 }
const around = (x: number, z: number) => Math.hypot(x - PEAK.x, z - PEAK.z)
/** Metres above the plain. The rim is lowest in the south-west, where one looks down on everything. */
export function cone(x: number, z: number) {
  const r = around(x, z)
  if (r > PEAK.foot) return 0
  const crest = 40 + 3 * Math.cos(Math.atan2(z - PEAK.z, x - PEAK.x) + Math.PI / 4)
  if (r < PEAK.rim) return crest - PEAK.deep * smoothstep(PEAK.rim - 2, 4, r)
  const t = 1 - (r - PEAK.rim) / (PEAK.foot - PEAK.rim)
  return crest * t ** 1.12 * (0.4 + 0.6 * smoothstep(0, 0.32, t)) + (fbm2(x * 0.045, z * 0.045) - 0.45) * 3 * t * (1 - t)
}
/** Once around the mountain, from the village up to the rim. */
export const TRAIL: Vec3[] = Array.from({ length: 41 }, (_, i): Vec3 => { const t = i / 40, a = Math.PI * (1 + 1.75 * t), r = 77 - 57 * t, x = PEAK.x + r * Math.cos(a), z = PEAK.z + r * Math.sin(a); return [x, PLAIN + cone(x, z), z] })

interface Level { x: number; z: number; hx: number; hz: number; y: number; soft: number }
export const VILLAGE: Level = { x: -22, z: -98, hx: 34, hz: 34, y: PLAIN, soft: 9 }, TOWN: Level = { x: -70, z: 139, hx: 78, hz: 22, y: PLAIN, soft: 9 }
/** On the spit among the pines, and high above the south shore. */
export const BELVEDERE: Level = { x: -47, z: 28, hx: 4, hz: 4, y: 5.4, soft: 5 }, LOOKOUT: Level = { x: -104, z: 97, hx: 5, hz: 4, y: 9, soft: 7 }
/** Where the water of the village drips from the rock. */
export const SPRING: Level = { x: -34, z: -53, hx: 3.4, hz: 4, y: 7.4, soft: 5 }
/** The rim in the south-west, from which people fly, and the ground where the trail begins. */
export const LAUNCH: Level = { x: TRAIL.at(-1)![0], z: TRAIL.at(-1)![2], hx: 3.2, hz: 3.2, y: TRAIL.at(-1)![1], soft: 4 }, FOOT: Level = { x: 9, z: -60, hx: 7, hz: 14, y: PLAIN, soft: 6 }
/** Sweet potatoes on red earth. */
export const FIELD: Level = { x: 25, z: -28, hx: 13, hz: 13, y: PLAIN, soft: 8 }
const LEVELS = [VILLAGE, TOWN, FOOT, FIELD, BELVEDERE, LOOKOUT, SPRING, LAUNCH]
const beside = ({ x, z, hx, hz }: Level, px: number, pz: number) => Math.max(Math.abs(px - x) - hx, Math.abs(pz - z) - hz)
export const inLevel = (level: Level, x: number, z: number, margin = 0) => beside(level, x, z) < margin

export const AVENUE_Z = 88
export const TO_VILLAGE: Vec3[] = [[21, PLAIN, 106], [9, PLAIN, 84], [6, PLAIN, 42], [5, PLAIN, 2], [6, PLAIN, -38], [4, PLAIN, -66]], TO_YARD: Vec3[] = [[4, PLAIN, -66], [-8, PLAIN, -84], [-30, PLAIN, -90]]
export const TO_SPIT: Vec3[] = [[6, PLAIN, 30], [-6, PLAIN, 29], [-18, 8.4, 28.6], [-31, 6.4, 28.2], [-44, BELVEDERE.y, 28]], TO_SPRING: Vec3[] = [[-28, PLAIN, -68], [-32, 8.8, -60], [-34, SPRING.y, -54]], TO_LOOKOUT: Vec3[] = [[-104, PLAIN, 118], [-104, 9.6, 108], [-104, LOOKOUT.y, 98]]
export const TO_FIELD: Vec3[] = [[6, PLAIN, -28], [13, PLAIN, -28]], TO_TRAIL: Vec3[] = [[4, PLAIN, -66], [9, PLAIN, -74], TRAIL[0]!]
const AVENUE: Vec3[] = [[-6, PLAIN, 138], [8, PLAIN, 128], [18, PLAIN, 108], [28, PLAIN, 93], [44, PLAIN, AVENUE_Z], [196, PLAIN, AVENUE_Z]]
export const ROAD: Vec3[] = [[-196, PLAIN, 138], [-90, PLAIN, 138], [-19, PLAIN, 138], ...AVENUE]
/** What is trodden by feet. The first is the way for motorbikes. */
export const PATHS = [TO_YARD, TO_SPIT, TO_SPRING, TO_LOOKOUT, TO_FIELD, TO_TRAIL, TRAIL]
const narrow = PATHS.map((points) => wayAt(points)), wide = [wayAt(AVENUE), wayAt(TO_VILLAGE)] as const, [road, lane] = wide
export const onWay = (x: number, z: number) => Math.min(...narrow.map((way) => way(x, z).away), lane(x, z).away - 1.2, road(x, z).away - 3.4)
export const onRoad = (x: number, z: number, margin = 0) => road(x, z).away < 3.6 + margin || lane(x, z).away < 1.8 + margin

// ——— Fields ———
/** Rows of tea on low hills, with room for the pines along the road. */
export const inTea = (x: number, z: number) => x > 24 && z > 14 && z < 172 && Math.abs(z - AVENUE_Z) > 10.5 && road(x, z).away > 9
const teaHills = (x: number, z: number) => 6.5 * smoothstep(12, 40, Math.abs(z - AVENUE_Z)) * smoothstep(22, 46, x) * (0.5 + 0.5 * Math.sin(x * 0.055 + z * 0.021)) * (0.6 + 0.8 * fbm2(x * 0.012, z * 0.012))
/** How thick the wild sunflowers stand, 0 to 1. */
export const sunflowers = (x: number, z: number) => { const r = around(x, z); return r < 84 ? smoothstep(84, 72, r) * smoothstep(0.24, 0.46, noise2(x * 0.075 + 3, z * 0.075)) * (r < PEAK.rim - 9 ? 0.35 : 1) : 0 }

const hill = (x: number, z: number) => {
  const off = -water(x, z), rolling = fbm2(x * 0.011 + 6, z * 0.011 + 1) - 0.45, up = cone(x, z)
  // The lake lies in a bowl whose edge is a little higher than the plain.
  const plain = PLAIN + 2.4 * smoothstep(12, 26, off) * smoothstep(60, 30, off) * (x < 0 ? 1 : 0) + rolling * 6 * smoothstep(24, 70, off) * (up > 0 ? 0 : 1) * smoothstep(PEAK.foot, PEAK.foot + 30, around(x, z)) + teaHills(x, z)
  return lerp(1, plain, smoothstep(0, 25, off)) + up + smoothstep(330, 1300, Math.hypot(x, z)) * (50 + 220 * fbm2(x * 0.0021 + 5, z * 0.0021)) * (0.35 + 0.65 * smoothstep(300, -700, z))
}
const dry = (x: number, z: number) => {
  let y = hill(x, z)
  if (Math.abs(x) > 210 || Math.abs(z) > 210) return y
  for (const level of LEVELS) y = lerp(level.y - 0.05, y, smoothstep(0, level.soft, beside(level, x, z)))
  for (const at of narrow) { const way = at(x, z); y = lerp(way.y - 0.06, y, smoothstep(1.5, 6, way.away)) }
  for (const [i, at] of wide.entries()) { const way = at(x, z), half = i ? 2.6 : 7.4; y = lerp(way.y - 0.06, y, smoothstep(half, half + 8, way.away)) }
  return y
}

const EARTH = '#9a5230', PATH = '#a9633d', GRASS = '#7d8a42', PINES = '#5d6b38', ROCK = '#5b5148', SUN = '#9c8a34', TEA = '#5f7a34'
export const bare = (x: number, z: number) => Math.hypot(x + 32, z + 98) < 13 || (inLevel(VILLAGE, x, z) && noise2(x * 0.09 + 7, z * 0.11) > 0.62) || inLevel(FOOT, x, z, -1)
export const land = createLand({
  middle: [0, 0], half: 178, cell: 2, far: 1700, bed: 3.4, bank: 2.2, offShore: water, dry, calm: 0.1, surf: 0, murk: 0.42, swallows: [0.55, 0.2, 0.3],
  shallows: [0.035, 0.085, 0.07], deep: [0.012, 0.045, 0.052], haze: [0.00062, 0.00072, 0.0009], underWater: [0.03, 0.085, 0.08],
  paint(x, _, z, off) {
    if (off > -1.8) return ROCK
    if (onWay(x, z) < 1.5) return PATH
    if (inLevel(FIELD, x, z) || bare(x, z)) return EARTH
    const gold = sunflowers(x, z)
    if (gold > 0) return gold > 0.5 ? SUN : noise2(x * 0.1, z * 0.1) > 0.5 ? GRASS : EARTH
    if (inTea(x, z)) return TEA
    return off > -34 || Math.hypot(x, z) > 200 ? PINES : GRASS
  },
  wild: (x, z) => (water(x, z) > -30 && x < 0 ? 0.55 : around(x, z) < 90 ? 0.5 : 0.25),
})

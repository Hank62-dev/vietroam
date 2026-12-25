import { CatmullRomCurve3, Vector3 } from 'three'
import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'

// Hang Sửng Sốt: in through one mouth, three chambers that get bigger, and out through another high above the bay.

/** Along the middle of the floor: place, half the width, height of the ceiling. */
const STATIONS: [at: Vec3, half: number, high: number][] = [
  [[-140, 9.6, -139], 5.6, 7], [[-140, 10, -148], 4.6, 6], [[-142, 9.4, -160], 4, 4.8], [[-150, 8.2, -174], 9, 7.4], [[-166, 7.6, -184], 9.5, 8], [[-180, 7.4, -188], 4.6, 5],
  [[-194, 6.8, -190], 13, 10.5], [[-208, 6.6, -191], 13.5, 11], [[-220, 6.8, -191], 6.4, 7], [[-234, 6.4, -188], 18, 15], [[-248, 6.8, -178], 18, 16], [[-257, 8.6, -164], 8, 9], [[-258, 10.8, -150], 5, 6.4], [[-258, 11.2, -139], 6.2, 7.6],
]
const curve = new CatmullRomCurve3(STATIONS.map(([at]) => new Vector3(...at)), false, 'centripetal')
export interface Section { at: Vec3; /** Unit vector across the way. */ side: [number, number]; half: number; high: number }
export const SECTIONS = 110

/** Cross-sections at even distances. */
export const CAVE: Section[] = Array.from({ length: SECTIONS + 1 }, (_, i) => {
  const t = i / SECTIONS, u = t * (STATIONS.length - 1), k = Math.min(Math.floor(u), STATIONS.length - 2), share = smoothstep(0, 1, u - k), { x, y, z } = curve.getPoint(t), way = curve.getTangent(t)
  const flat = Math.hypot(way.x, way.z), [, half, high] = STATIONS[k]!, [, nextHalf, nextHigh] = STATIONS[k + 1]!
  return { at: [x, y, z], side: [-way.z / flat, way.x / flat], half: lerp(half, nextHalf, share), high: lerp(high, nextHigh, share) }
})
export const MOUTHS = [CAVE[0]!, CAVE[SECTIONS]!] as const

/** Metres a place lies inside the walls; negative in the rock around. */
export function insideCave(x: number, y: number, z: number): number {
  if (x < -272 || x > -128 || z > -134 || z < -214) return -99
  let best = -99
  for (const { at, half, high } of CAVE) {
    const flat = Math.hypot(x - at[0], z - at[2])
    if (flat > half + 6) continue
    best = Math.max(best, Math.min(half - flat, y - at[1] + 1.2, high - (y - at[1])))
  }
  return best
}
/** How deep inside, 0 outdoors to 1 far from daylight. */
export function depthInside(x: number, z: number): number {
  let near = 0, away = Infinity
  for (const [i, { at, half }] of CAVE.entries()) { const d = Math.hypot(x - at[0], z - at[2]) - half; if (d < away) { away = d; near = i } }
  return away > 1 ? 0 : clamp((Math.min(near, SECTIONS - near) - 5) / 12, 0, 1)
}

/** Lamps hidden behind the stones. Mostly warm, with a few cool ones, as in the real cave. */
export const CAVE_LAMPS: { at: Vec3; /** Above the floor. */ up: number; paint: Vec3 }[] = ([
  [12, 0.6, 1.6, [30, 19, 9]], [24, -0.7, 0.8, [70, 40, 17]], [31, 0.75, 0.8, [60, 38, 20]], [38, -0.6, 2.4, [34, 40, 52]], [48, 0.75, 0.8, [100, 58, 24]], [55, -0.75, 0.8, [95, 60, 30]], [61, 0.5, 5, [44, 54, 66]],
  [68, -0.5, 1.6, [34, 22, 10]], [75, 0.72, 0.8, [170, 96, 40]], [80, -0.72, 0.8, [150, 92, 44]], [86, 0.6, 0.8, [150, 80, 34]], [84, -0.2, 8.5, [80, 100, 124]], [92, -0.6, 1.2, [70, 42, 18]], [99, 0.6, 1.6, [30, 19, 9]],
] as [number, number, number, Vec3][]).map(([section, aside, up, paint]) => { const { at: [x, y, z], side, half } = CAVE[section]!; return { at: [x + side[0] * half * aside, y + up, z + side[1] * half * aside], up, paint } })

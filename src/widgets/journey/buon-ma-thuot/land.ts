import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand, pond, wayAt } from '../kit/land'

// Red earth over basalt. The Sêrêpôk falls over a cliff in the north-east and runs south (+z). The village with its long houses lies on the west bank, coffee around it, and a street of the town in the south.

export const HALF = 12, FLOOR = 7
/** The pool under the falls. */
export const POOL = { x: 84, z: -98, rx: 44, rz: 26 }, BROW = 24
export const riverX = (z: number) => 84 + 6 * Math.sin(clamp(z, -172, 172) / 34)
const water = (x: number, z: number) => Math.max(z > -104 ? HALF - Math.abs(x - riverX(z)) + (noise2(z * 0.12, x > riverX(z) ? 3 : 8) - 0.5) * 2.4 : -Math.hypot(Math.abs(x - 84) - HALF, z + 104), pond(x, z, POOL.x, POOL.z, POOL.rx, POOL.rz))

interface Level { x: number; z: number; hx: number; hz: number; y: number; soft: number }
export const VILLAGE: Level = { x: -42, z: 0, hx: 94, hz: 37, y: FLOOR, soft: 9 }, TOWN: Level = { x: -66, z: 106, hx: 114, hz: 30, y: FLOOR, soft: 9 }
/** Water from the rock, below the village. */
export const SPRING: Level = { x: 60, z: 8, hx: 3.4, hz: 4, y: 3.2, soft: 5 }
export const VIEW: Level = { x: 50, z: -71, hx: 5.5, hz: 4.5, y: 3.4, soft: 6 }
export const BRIDGE_Z = 40, BRIDGE_Y = 4.4, BRIDGE: [number, number] = [riverX(BRIDGE_Z) - 21, riverX(BRIDGE_Z) + 21]
export const WEST: Level = { x: BRIDGE[0] - 5, z: BRIDGE_Z, hx: 5.4, hz: 5.5, y: BRIDGE_Y, soft: 6 }, GROVE: Level = { x: 131, z: 42, hx: 20, hz: 17, y: BRIDGE_Y, soft: 9 }
/** Where one sees the bridge from the side, and where the road leaves the town. */
export const SHORE: Level = { x: 65, z: 64, hx: 4, hz: 3.4, y: 2.4, soft: 6 }, SOUTH: Level = { x: 42, z: 164, hx: 8, hz: 44, y: FLOOR, soft: 9 }
const LEVELS = [VILLAGE, TOWN, SPRING, VIEW, WEST, GROVE, SHORE, SOUTH]
const beside = ({ x, z, hx, hz }: Level, px: number, pz: number) => Math.max(Math.abs(px - x) - hx, Math.abs(pz - z) - hz)
export const inLevel = (level: Level, x: number, z: number, margin = 0) => beside(level, x, z) < margin

/** From the village down to the spring and on to the bridge, along the river to the falls, up into the coffee, and to the town. */
export const TO_SPRING: Vec3[] = [[44, FLOOR, 0], [51, 6.4, -1.6], [59, 4, -0.4], [61.4, SPRING.y, 5]], TO_BRIDGE: Vec3[] = [[44, FLOOR, 4], [50, 6.6, 18], [56, 5, 30], [62, BRIDGE_Y, 39]], TO_SHORE: Vec3[] = [[64, BRIDGE_Y, 42], [65, 3.4, 53], [65, SHORE.y, 61]]
export const TO_FALLS: Vec3[] = [[42, FLOOR, -2], [50, 6.2, -18], [55, 4.6, -34], [53, 3.8, -50], [50, VIEW.y, -66]]
const orchard = (z: number) => FLOOR + 5 * smoothstep(-36, -104, z)
export const TO_HILL: Vec3[] = [[-30, FLOOR, -34], ...[-46, -60, -74, -88, -102].map((z): Vec3 => [-30, orchard(z), z])], TO_TOWN: Vec3[] = [[-128, FLOOR, 30], [-128, FLOOR, 52], [-128, FLOOR, 78]], SHORT_CUT: Vec3[] = [[20, FLOOR, 34], [20, FLOOR, 56], [20, FLOOR, 80]]
export const PATHS = [TO_SPRING, TO_BRIDGE, TO_SHORE, TO_FALLS, TO_HILL, SHORT_CUT]
const ways = [...PATHS, TO_TOWN].map((points) => wayAt(points))
export const onWay = (x: number, z: number) => Math.min(...ways.map((way) => way(x, z).away))

const far = (x: number, z: number) => Math.hypot(x, z)
const hill = (x: number, z: number) => {
  const off = -water(x, z), rolling = fbm2(x * 0.012 + 4, z * 0.012 + 2) - 0.45
  // Everything north of the pool is a step higher: the river comes from up there.
  const step = smoothstep(-90, -119, z) * smoothstep(8, 40, x) * (1 - smoothstep(150, 230, x) * 0.4), banks = x < 84 ? orchard(z) : 7.5
  const low = lerp(1, banks + rolling * 7 * smoothstep(20, 60, off), smoothstep(0, 24, off))
  return lerp(low, BROW + 0.6 + rolling * 5 * smoothstep(8, 40, off), step) + smoothstep(330, 1300, far(x, z)) * (60 + 230 * fbm2(x * 0.0021 + 9, z * 0.0021)) * (0.35 + 0.65 * smoothstep(-200, 700, x))
}
const dry = (x: number, z: number) => {
  let y = hill(x, z)
  if (Math.abs(x) > 200 || Math.abs(z) > 200) return y
  for (const level of LEVELS) y = lerp(level.y - 0.05, y, smoothstep(0, level.soft, beside(level, x, z)))
  for (const at of ways) { const way = at(x, z); y = lerp(way.y - 0.06, y, smoothstep(1.8, 5.5, way.away)) }
  return y
}

const EARTH = '#93502f', PATH = '#a8623c', GRASS = '#76863f', FOREST = '#4d6a36', ROCK = '#5b5852'
/** Where coffee grows. */
export const inCoffee = (x: number, z: number) => (z < -41 && z > -106 && x > -150 && x < 22) || (z > 41 && z < 72 && x > -118 && x < 14)
/** Swept yards and trodden ground, with grass between them. */
export const bare = (x: number, z: number) => (Math.abs(z) < 2.8 + 2.4 * noise2(x * 0.16, z > 0 ? 3 : 8) && x > -138 && x < 46) || (inLevel(VILLAGE, x, z) && noise2(x * 0.09 + 7, z * 0.11) > 0.6) || Math.hypot(x + 25, z - 17) < 11 || Math.hypot(x - 7, z - 21) < 10 || Math.hypot(x - 29, z + 9) < 9 || (inLevel(GROVE, x, z, -2) && noise2(x * 0.1, z * 0.1) > 0.45)
export const land = createLand({
  middle: [0, 0], half: 175, cell: 2, far: 1700, bed: 1.7, bank: 2.4, offShore: water, dry, calm: 0.12, surf: 0, murk: 0.75, swallows: [0.6, 0.42, 0.75],
  shallows: [0.07, 0.07, 0.036], deep: [0.045, 0.048, 0.026], haze: [0.00062, 0.0007, 0.00086], underWater: [0.07, 0.08, 0.045],
  paint(x, y, z, off) {
    if (off > -2.2 || (z < -92 && y > 3.5 && y < BROW - 1.5 && x > 34 && x < 134 && off > -7)) return ROCK
    if (onWay(x, z) < 1.7) return PATH
    if (inCoffee(x, z) || bare(x, z)) return EARTH
    return far(x, z) > 190 || x > 100 ? (noise2(x * 0.02, z * 0.02) > 0.3 ? FOREST : GRASS) : GRASS
  },
  wild: (x, z) => (x > 104 || z < -112 ? 0.7 : 0.25),
})

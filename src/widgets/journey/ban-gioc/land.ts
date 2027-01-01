import { lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import type { Stone } from '@/shared/nature/Karst'
import type { Tower } from '@/shared/nature/models/karst'
import { boredBy, darkIn, type Tunnel } from '@/shared/nature/models/tunnel'
import { createLand, either, pond, wayAt } from '../kit/land'

// The Quây Sơn comes over three steps of rock in the north (-z), rests in a wide pool and leaves for the south-east. Rice grows up to its bank. South of the road a stream runs past the stone houses of Khuổi Ky, which lean against their mountain,
// and in the west the cave of Ngườm Ngao goes through a ridge and comes out beside the falls. In real life these places are some kilometres apart.

export const PLAIN = 2.6, YARD = 5
/** The pool under the falls. */
export const POOL = { x: 4, z: -74, rx: 66, rz: 30 }
const RIVER: Vec3[] = [[40, 0, -68], [82, 0, -46], [104, 0, -8], [109, 0, 34], [118, 0, 80], [124, 0, 130], [140, 0, 300]], STREAM: Vec3[] = [[-300, 0, 54], [-178, 0, 55], [-120, 0, 50], [-60, 0, 53], [-10, 0, 49], [50, 0, 46], [104, 0, 40]]
export const ROAD: Vec3[] = [[-196, PLAIN, 22], [-120, PLAIN, 23], [-50, PLAIN, 20], [10, PLAIN, 18], [46, PLAIN, 21], [64, PLAIN, 33], [69, PLAIN, 52], [66, PLAIN, 90], [68, PLAIN, 140], [68, PLAIN, 196]]
const river = wayAt(RIVER), road = wayAt(ROAD)
/** The stream past the village. */
export const stream = wayAt(STREAM), STREAM_HALF = 4
const basin = (x: number, z: number) => pond(x, z, POOL.x, POOL.z, POOL.rx, POOL.rz) + (noise2(x * 0.09, z * 0.09) - 0.5) * (z > POOL.z ? 4 : 0)
// The road crosses the stream on a dam with pipes through it.
const water = (x: number, z: number) => Math.max(either(basin(x, z), 13 - river(x, z).away + (noise2(x * 0.06, z * 0.06) - 0.5) * 3, 10), Math.min(STREAM_HALF - stream(x, z).away + (noise2(x * 0.16, z * 0.16) - 0.5) * 1.4, road(x, z).away - 7))

// ——— The falls ———
/** Three steps: metres behind the pool where each is reached, and how high it is there. */
export const STEPS = [{ back: 2.4, top: 8.6 }, { back: 9.4, top: 17.8 }, { back: 16.4, top: 27.2 }] as const
/** A place on the rock: `t` runs from west to east, `back` is metres away from the pool. */
export const edgeAt = (t: number, back: number): [x: number, z: number] => { const a = Math.PI * (1.1 + 0.8 * t), h = 1 + back / POOL.rz; return [POOL.x + POOL.rx * h * Math.cos(a), POOL.z + POOL.rz * h * Math.sin(a)] }
/** Where the water comes down, step by step. The side falls in the west, the great ones in the east, and a green island of rock between them. */
export const CURTAINS: readonly (readonly (readonly [from: number, to: number])[])[] = [
  [[0.085, 0.125], [0.14, 0.2], [0.215, 0.265], [0.285, 0.335], [0.45, 0.565], [0.58, 0.7], [0.715, 0.79], [0.805, 0.9]],
  [[0.095, 0.155], [0.175, 0.245], [0.265, 0.325], [0.47, 0.6], [0.615, 0.72], [0.735, 0.88]],
  [[0.115, 0.15], [0.185, 0.24], [0.275, 0.31], [0.5, 0.625], [0.645, 0.84]],
]
const above = (x: number, z: number) => {
  const back = -pond(x, z, POOL.x, POOL.z, POOL.rx, POOL.rz)
  if (back < 0) return { high: 0, share: 0 }
  const h = 1 + back / POOL.rz, north = (POOL.z - z) / POOL.rz / h, rough = (noise2(x * 0.16, z * 0.16) - 0.5) * 0.9
  return { high: 8.6 * smoothstep(0.1, 2.5, back + rough * 0.4) + 9.2 * smoothstep(7.1, 9.5, back + rough) + 9.4 * smoothstep(14.1, 16.5, back + rough), share: smoothstep(0.2, 0.36, north) }
}

// ——— Ground that people have levelled ———
interface Level { x: number; z: number; hx: number; hz: number; y: number; soft: number }
export const VILLAGE: Level = { x: -34, z: 86, hx: 52, hz: 20, y: YARD, soft: 6 }, GROVE: Level = { x: 38, z: 84, hx: 17, hz: 19, y: YARD, soft: 7 }
/** Stalls beside the road, the landing of the rafts, and where the cave comes out. */
export const MARKET: Level = { x: 33, z: 6, hx: 27, hz: 9, y: PLAIN, soft: 7 }, QUAY: Level = { x: -12, z: -38.5, hx: 12, hz: 3.4, y: 1.5, soft: 5 }, LEDGE: Level = { x: -86, z: -70, hx: 7.5, hz: 6, y: 4.4, soft: 6 }
export const FORGE: Level = { x: -66, z: 33.4, hx: 8, hz: 6, y: PLAIN, soft: 5 }, WHEEL_YARD: Level = { x: 16, z: 37.6, hx: 9, hz: 4, y: PLAIN, soft: 5 }, MOUTH: Level = { x: -92, z: 4, hx: 7, hz: 6, y: PLAIN, soft: 6 }
const LEVELS = [VILLAGE, GROVE, MARKET, QUAY, LEDGE, FORGE, WHEEL_YARD, MOUTH]
const beside = ({ x, z, hx, hz }: Level, px: number, pz: number) => Math.max(Math.abs(px - x) - hx, Math.abs(pz - z) - hz)
export const inLevel = (level: Level, x: number, z: number, margin = 0) => beside(level, x, z) < margin

// ——— The cave ———
const CAVE: [x: number, z: number][] = [[-101, 2], [-117, -5], [-134, -19], [-141, -40], [-131, -60], [-112, -70], [-97, -71]]
export const TUNNELS: Tunnel[] = [{ points: CAVE, half: 4.8, high: 11.6, seed: 5.3, clear: 7.2 }]
const inCave = darkIn(TUNNELS)
/** Its floor climbs a little on the way through. */
const FLOOR: Vec3[] = CAVE.map(([x, z], i) => [x, lerp(PLAIN, LEDGE.y, i / (CAVE.length - 1)), z])

export const BRIDGE_X = -30
export const TO_QUAY: Vec3[] = [[-14, PLAIN, 19], [-15, PLAIN, 0], [-13, PLAIN, -20], [-12, 1.7, -35]], TO_LEDGE: Vec3[] = [[-14, PLAIN, -16], [-36, PLAIN, -24], [-58, PLAIN, -36], [-74, 3.4, -54], [-84, LEDGE.y, -66]]
export const TO_CAVE: Vec3[] = [[-78, PLAIN, 21], [-88, PLAIN, 10], ...FLOOR, [-88, LEDGE.y, -71]], TO_VILLAGE: Vec3[] = [[BRIDGE_X, PLAIN, 20], [BRIDGE_X, PLAIN, 42]], UP_TO_VILLAGE: Vec3[] = [[BRIDGE_X, PLAIN, 60], [BRIDGE_X, YARD, 68], [-10, YARD, 74], [22, YARD, 76]]
export const TO_WHEEL: Vec3[] = [[14, PLAIN, 19], [14, PLAIN, 36]], TO_FORGE: Vec3[] = [[-66, PLAIN, 21], [-66, PLAIN, 29]]
export const PATHS = [TO_QUAY, TO_LEDGE, TO_CAVE, TO_VILLAGE, UP_TO_VILLAGE, TO_WHEEL, TO_FORGE]
const ways = PATHS.map((points) => wayAt(points))
export const onWay = (x: number, z: number) => Math.min(...ways.map((way) => way(x, z).away))
export const onRoad = (x: number, z: number, margin = 0) => road(x, z).away < 3.4 + margin

const hill = (x: number, z: number) => {
  const off = -water(x, z), fields = z < 14 && z > -44 ? 0 : 1, { high, share } = above(x, z), far = Math.hypot(x, z)
  const low = PLAIN + (fbm2(x * 0.014 + 3, z * 0.014 + 8) - 0.45) * 6 * fields * smoothstep(16, 46, off) + smoothstep(104, 150, z) * 5 + smoothstep(330, 1300, far) * (40 + 190 * fbm2(x * 0.0023 + 4, z * 0.0023))
  return lerp(low, Math.max(high, 1) + (fbm2(x * 0.03, z * 0.03) - 0.4) * 5 * smoothstep(20, 50, off), share * (1 - 0.3 * smoothstep(300, 900, far)))
}
const dry = (x: number, z: number) => {
  let y = hill(x, z)
  if (Math.abs(x) > 200 || Math.abs(z) > 200) return y
  for (const level of LEVELS) y = lerp(level.y - 0.05, y, smoothstep(0, level.soft, beside(level, x, z)))
  for (const at of ways) { const way = at(x, z); y = lerp(way.y - 0.06, y, smoothstep(1.7, 5, way.away)) }
  const way = road(x, z)
  return lerp(way.y - 0.06, y, smoothstep(5, 11, way.away))
}

// ——— Rice ———
const FIELD = { x0: -62, x1: 58, z0: -33, z1: 11 }, WIDE = 17, DEEP = 11
/** Paddies between low banks: right up to the pool, and a few below the road that live on what the wheels lift out of the stream. */
export const inRice = (x: number, z: number) => x > FIELD.x0 && x < FIELD.x1 && ((z > FIELD.z0 && z < FIELD.z1) || (x > -24 && x < 5 && z > 26 && z < 42)) && water(x, z) < -6 && !inLevel(MARKET, x, z, 2) && !inLevel(QUAY, x, z, 3) && !inLevel(WHEEL_YARD, x, z, 0.5) && onWay(x, z) > 2.1 && road(x, z).away > 6.5 && ((x - FIELD.x0) % WIDE) > 0.8 && ((z - FIELD.z0) % DEEP) > 0.8
/** Most of it is ripe in September; a few late paddies are still green. */
export const isRipe = (x: number, z: number) => noise2(Math.floor((x - FIELD.x0) / WIDE) * 3.7, Math.floor((z - FIELD.z0) / DEEP) * 5.1) < 0.62

const ROCK = '#6d6a5c', MOSS = '#56683a', GRASS = '#77914a', EARTH = '#98805c', RIPE = '#b3993f', GREEN = '#7d9a3e', FOREST = '#3f6237', FLOOR_STONE = '#8a7c66'
/** Trodden yards between the houses. */
export const bare = (x: number, z: number) => (inLevel(VILLAGE, x, z, -1) && z < 79 && noise2(x * 0.1 + 7, z * 0.13) > 0.3) || (inLevel(MARKET, x, z, -0.5) && noise2(x * 0.12, z * 0.12) > 0.25) || inLevel(FORGE, x, z, -0.5) || inLevel(QUAY, x, z, -0.5) || (inLevel(WHEEL_YARD, x, z, -1) && noise2(x * 0.2, z * 0.2) > 0.4)
export const land = createLand({
  middle: [0, 0], half: 176, cell: 2, far: 1700, bed: 2.8, bank: 2.2, offShore: water, dry, calm: 0.1, surf: 0, murk: 0.34, swallows: [0.62, 0.16, 0.26], ceiling: 11,
  shallows: [0.03, 0.125, 0.1], deep: [0.012, 0.07, 0.068], haze: [0.00074, 0.00086, 0.00104], underWater: [0.02, 0.1, 0.09],
  paint(x, y, z, off) {
    if (inCave(x, z) > 0.1) return FLOOR_STONE
    if (off > -1.6) return ROCK
    const { share, high } = above(x, z)
    if (share > 0.3 && high > 2 && -water(x, z) < 19) return noise2(x * 0.2, z * 0.2 + y * 0.1) > 0.55 ? MOSS : ROCK
    if (onWay(x, z) < 1.5 || bare(x, z)) return EARTH
    if (inRice(x, z)) return isRipe(x, z) ? RIPE : GREEN
    return share > 0.5 || x > 120 || Math.hypot(x, z) > 190 || z > 112 ? FOREST : GRASS
  },
  wild: (x, z) => (inRice(x, z) ? 0.85 : above(x, z).share > 0.4 || x > 118 || z > 108 ? 0.75 : 0.25),
  dark: inCave,
})

// ——— Limestone ———
let count = 0
const tower = (x: number, z: number, r: number, h: number): Tower => ({ x, z, r, h, seed: ++count * 1.73 })
const group = (x: number, z: number, r: number, h: number, others: number): Tower[] => { const seed = count * 0.77 + 2; return [tower(x, z, r, h), ...Array.from({ length: others }, (_, i) => { const turn = seed + i * (2.1 + noise2(seed, i) * 0.9), away = r * (0.75 + 0.45 * noise2(i, seed)); return tower(x + Math.cos(turn) * away, z + Math.sin(turn) * away, r * (0.5 + 0.3 * noise2(seed + i, 7)), h * (0.4 + 0.5 * noise2(seed + i * 3, 2))) })] }
const bored = boredBy(TUNNELS), hollow = (margin: number) => bored(margin + 1)
export const NEAR: Stone[] = [
  // The ridge with the cave in it
  { id: 'cave', towers: [tower(-119, 3, 13, 31), tower(-121, -15, 13, 38), tower(-143, -12, 13, 42), tower(-154, -38, 15, 50), tower(-131, -40, 11, 44), tower(-143, -62, 14, 47), tower(-122, -76, 11, 33), tower(-119, -58, 10, 29)], solid: true, hollow },
  // The mountain behind the village, and its neighbours
  { id: 'village', towers: [tower(-40, 134, 25, 62), tower(-74, 128, 19, 46), tower(-8, 131, 18, 41), tower(-56, 150, 24, 54), tower(-20, 152, 22, 50)], solid: true }, { id: 'grove', towers: [tower(34, 132, 17, 38), tower(20, 148, 18, 44)], solid: true },
  { id: 'west', towers: group(-148, 92, 22, 54, 3), solid: true }, { id: 'north west', towers: group(-128, -132, 22, 62, 3), solid: true }, { id: 'south east', towers: group(106, 146, 15, 36, 2), solid: true },
  // Across the river
  { id: 'east', towers: group(154, 8, 20, 58, 3), solid: true }, { id: 'north east', towers: group(140, -104, 24, 66, 3), solid: true }, { id: 'east south', towers: group(158, 74, 18, 46, 2), solid: true },
]
export const FAR: Stone[] = Array.from({ length: 46 }, (_, i): Stone => { const angle = i * 2.39996, away = 235 + (i / 46) ** 0.8 * 900, x = Math.sin(angle) * away, z = -Math.cos(angle) * away, size = 0.8 + noise2(i * 3.3, 5) * 0.9; return { id: `far ${i}`, towers: group(x, z, 30 * size, 48 + 64 * noise2(i * 1.9, 11) * size, 2 + (i % 3)) } })
  // The road comes in from the west, the river leaves in the south, and behind the great falls one sees the sky.
  .filter(({ towers: [first] }) => !(Math.abs(first!.z - 22) < 46 && first!.x < 0) && !(Math.abs(first!.x - 110) < 70 && first!.z > 100 && first!.z < 560) && !(Math.abs(first!.x - 30) < 60 && first!.z < 0 && first!.z > -420))

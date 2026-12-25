import { noise2 } from '@/shared/lib/noise'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { Block, Vec3 } from '@/shared/lib/world'
import { DOMES, inPark } from './park'

// Four glass houses that one can walk into. Everything here is measured from the middle of a house; the door is on the side of the sea (+z).

const TAU = Math.PI * 2, range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
/** The same number every time, 0 to 1. */
const chance = (i: number) => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s) }

/** Half the width of the way in, its height, and how far the porch stands out. */
export const DOOR = { half: 1.25, high: 2.75, out: 1.6 }
/** Height of the glass above its low wall, as a share of the radius. */
export const RISE = 0.72, SILL = 0.9
export const doorAngle = (r: number) => Math.asin((DOOR.half + 0.12) / r)

/** A ring-shaped bed of earth, open where a path goes through. Angles start at the door. */
export interface Bed { inner: number; outer: number; from: number; to: number; high: number }
const bed = (inner: number, outer: number, from = 0, to = TAU, high = 0.34): Bed => ({ inner, outer, from, to, high })
const around = (inner: number, outer: number, half: number) => bed(inner, outer, Math.asin(half / inner), TAU - Math.asin(half / inner))

export type GardenKind = 'jungle' | 'flowers' | 'desert' | 'butterflies'
export interface Garden { kind: GardenKind; at: Vec3; radius: number; beds: Bed[] }
export const POND = { z: -1.9, radius: 3.4 }, MOUND = { z: -7.6, radius: 3.3 }

const BEDS: Record<GardenKind, (r: number) => Bed[]> = {
  jungle: (r) => [around(7.6, r - 0.35, 1.7)],
  flowers: (r) => [bed(0, 2.2, 0, TAU, 0.5), ...range(4, (i) => bed(4.3, 6.3, i * TAU / 4 + 0.3, (i + 1) * TAU / 4 - 0.3)), around(8.1, r - 0.35, 1.7)],
  desert: (r) => [bed(0, 2.3, 0, TAU, 0.4), around(4.9, r - 0.35, 1.6)],
  butterflies: (r) => [bed(0, 1.7, 0, TAU, 0.45), around(5.6, r - 0.35, 1.6)],
}
const KINDS: GardenKind[] = ['jungle', 'flowers', 'desert', 'butterflies']
export const GARDENS: Garden[] = DOMES.map(([x, z, radius], i) => ({ kind: KINDS[i]!, at: inPark(x, z), radius, beds: BEDS[KINDS[i]!](radius) }))
const of = (kind: GardenKind) => GARDENS.find((garden) => garden.kind === kind)!

/** In which house a place is. */
export const gardenAt = (x: number, z: number) => GARDENS.find(({ at, radius }) => Math.hypot(x - at[0], z - at[2]) < radius)

/** Where one can sit in there. The benches look away from the door, at the waterfall and the tree. */
export const GARDEN_BENCHES: Vec3[] = [[of('jungle'), -5.7, 1.5], [of('jungle'), 5.7, 1.5], [of('butterflies'), 0, 4.1]].map(([garden, x, z]) => { const { at } = garden as Garden; return [at[0] + (x as number), at[1], at[2] + (z as number)] })

const SOLID = { color: '#e6dfd0', hidden: true, modern: true } as const
/** Pieces of a round wall between two angles. */
const wall = ([x, y, z]: Vec3, inner: number, outer: number, high: number, from: number, to: number): Block[] => {
  const count = Math.max(Math.ceil((to - from) / 0.27), 1), step = (to - from) / count, middle = (inner + outer) / 2
  return range(count, (i): Block => { const a = from + (i + 0.5) * step; return { shape: 'box', position: [x + Math.sin(a) * middle, y, z + Math.cos(a) * middle], size: [2 * outer * Math.tan(step / 2), high, outer - inner], rotation: [0, a, 0], ...SOLID } })
}

export const GARDEN_BLOCKS: Block[] = GARDENS.flatMap(({ kind, at, radius: r, beds }) => [
  ...wall(at, r - 0.1, r + 0.35, 4.4, doorAngle(r), TAU - doorAngle(r)),
  ...[-1, 1].map((side): Block => ({ shape: 'box', position: [at[0] + side * (DOOR.half + 0.1), at[1], at[2] + r + DOOR.out / 2], size: [0.2, 2.9, DOOR.out + 0.2], ...SOLID })),
  // Too high to step onto by accident
  ...beds.flatMap(({ inner, outer, from, to, high }) => (inner ? wall(at, inner, outer, high + 0.3, from, to) : [{ shape: 'cylinder', position: at, size: [outer * 2, high + 0.3, outer * 2], ...SOLID } satisfies Block])),
  ...(kind === 'jungle' ? [
    { shape: 'cylinder', position: [at[0], at[1], at[2] + POND.z], size: [POND.radius * 2 + 0.7, 0.8, POND.radius * 2 + 0.7], ...SOLID } satisfies Block, { shape: 'cylinder', position: [at[0], at[1], at[2] + MOUND.z], size: [MOUND.radius * 2, 3.4, MOUND.radius * 2], ...SOLID } satisfies Block,
  ] : []),
])

/** A place in a bed: `turn` around the house, `out` from its inner (0) to its outer edge (1). */
const inBed = ({ inner, outer, from, to, high }: Bed, turn: number, out: number): Vec3 => { const a = from + (to - from) * turn, d = Math.sqrt(inner ** 2 + (outer ** 2 - inner ** 2) * out); return [Math.sin(a) * d, high - 0.02, Math.cos(a) * d] }
const spots = (where: Bed, count: number, seed: number, scale: [number, number], out: [number, number] = [0.08, 0.92]): PlantSpot[] => range(count, (i) => ({
  at: inBed(where, (i + 0.2 + 0.6 * chance(i + seed)) / count, out[0] + (out[1] - out[0]) * chance(i * 3 + seed)), turn: chance(i * 7 + seed) * TAU, scale: scale[0] + (scale[1] - scale[0]) * chance(i * 5 + seed),
}))
/** Not where the rocks are. */
const offRocks = ({ at: [x, , z] }: { at: Vec3 }) => Math.hypot(x, z - MOUND.z) > MOUND.radius + 0.35

const jungle = of('jungle').beds[0]!, outerFlowers = of('flowers').beds[5]!, meadow = of('butterflies').beds[1]!
export const GROWING = {
  jungle: {
    palms: spots(jungle, 7, 2, [0.5, 0.62], [0.2, 0.35]).filter(offRocks).map((spot) => ({ ...spot, turn: Math.atan2(spot.at[2], -spot.at[0]) })),
    bananas: spots(jungle, 10, 11, [0.8, 1.15], [0.45, 0.75]).filter(offRocks),
    ferns: [...spots(jungle, 46, 23, [0.55, 1.05]), ...range(9, (i): PlantSpot => { const a = Math.PI + (i - 4) * 0.42; return { at: [Math.sin(a) * 3.95, 0.3, POND.z + Math.cos(a) * 3.95], turn: i * 2, scale: 0.5 + chance(i) * 0.25 } }), ...[[-1.7, 2.5, -7.4], [1.9, 2.2, -7.2], [0.9, 3.3, -8.6], [-1.1, 3.5, -8.7], [2.6, 1.1, -6.4], [-2.7, 1, -6.5]].map(([x, y, z], i): PlantSpot => ({ at: [x!, y!, z!], turn: i * 1.3, scale: 0.6 }))].filter((spot) => spot.at[1] > 0.4 || offRocks(spot)),
    bushes: spots(jungle, 26, 37, [0.6, 1.05], [0.55, 0.95]).filter(offRocks),
  },
  flowers: { palms: [], bananas: [], ferns: [], bushes: [] },
  desert: { palms: [], bananas: [], ferns: [], bushes: [] },
  butterflies: { palms: [], bananas: [], ferns: spots(meadow, 12, 51, [0.45, 0.7], [0.1, 0.5]), bushes: spots(meadow, 24, 63, [0.55, 1], [0.55, 0.95]) },
} satisfies Record<GardenKind, Record<'palms' | 'bananas' | 'ferns' | 'bushes', PlantSpot[]>>

export interface Flower extends PlantSpot { color: string }
const BANDS = [['#ff3d55', '#ffd23f'], ['#ffffff', '#ff7fb0'], ['#8a5cff', '#d9a8ff'], ['#ff8a2b', '#fff0a0']]
function flowersIn(where: Bed, dense: number, seed: number, paint: (turn: number, out: number, i: number) => string): Flower[] {
  const { inner, outer, from, to } = where, count = Math.round(((to - from) / 2) * (outer ** 2 - inner ** 2) * dense)
  // The golden ratio spreads them evenly without rows.
  return range(count, (i) => { const turn = (i * 0.61803 + 0.05 * chance(i + seed)) % 1, out = (i + 0.5) / count; return { at: inBed(where, turn, out), turn: chance(i * 3 + seed) * TAU, scale: 0.8 + 0.55 * chance(i * 5 + seed), color: paint(turn, out, i) } })
}
/** Bowls of the stand in the middle of the flower garden: radius and height. Baskets hang in a circle above the path. */
export const TIERS: [number, number][] = [[1.25, 0.95], [0.85, 1.55], [0.48, 2.15]], BASKETS_OF_FLOWERS = { count: 8, away: 5.4 }
const MIXED = ['#ff5a7a', '#ffd23f', '#ffffff', '#c48bff', '#ff9440', '#ff3048']
export const FLOWERS: Record<GardenKind, Flower[]> = {
  jungle: flowersIn(jungle, 1.1, 3, (_, __, i) => ['#ff4a2e', '#ffb02e', '#ff6fa8'][i % 3]!).filter(({ at }) => offRocks({ at }) && Math.hypot(at[0], at[2]) < 9.4),
  flowers: [
    // Rings of colour that change from bed to bed; the big one outside runs through waves.
    ...of('flowers').beds.slice(1, 5).flatMap((where, k) => flowersIn(where, 8, k * 9, (_, out) => BANDS[k]![out < 0.3 || out > 0.72 ? 0 : 1]!)),
    ...flowersIn(outerFlowers, 7, 77, (turn, out) => MIXED[Math.floor(((turn * 6 + out * 0.9 + 0.25 * Math.sin(turn * 40)) % 1 + 1) % 1 * MIXED.length)]!),
    ...flowersIn(of('flowers').beds[0]!, 10, 5, (_, out) => (out > 0.6 ? '#ffffff' : '#ff3d55')),
    ...TIERS.flatMap(([d, y], k) => range(Math.round(d * 44), (i): Flower => { const a = i * 2.39996, out = (0.35 + 0.65 * Math.sqrt((i + 0.5) / (d * 44))) * d; return { at: [Math.sin(a) * out, y - 0.12, Math.cos(a) * out], turn: i, scale: 0.85 + 0.35 * chance(i + k), color: ['#ff7fb0', '#ffd23f', '#ff3d55'][k]! } })),
    ...range(BASKETS_OF_FLOWERS.count * 13, (i): Flower => { const k = i % BASKETS_OF_FLOWERS.count, a = ((k + 0.5) / BASKETS_OF_FLOWERS.count) * TAU, b = i * 2.39996, d = 0.34 * Math.sqrt(((i / BASKETS_OF_FLOWERS.count) + 0.5) / 13); return { at: [Math.sin(a) * BASKETS_OF_FLOWERS.away + Math.sin(b) * d, 3.2 - d * 0.3, Math.cos(a) * BASKETS_OF_FLOWERS.away + Math.cos(b) * d], turn: i, scale: 0.85, color: MIXED[k % MIXED.length]! } }),
  ],
  desert: [],
  butterflies: flowersIn(meadow, 4.2, 15, (turn, out) => MIXED[Math.floor(noise2(turn * 60, out * 5) * MIXED.length * 0.999)]!),
}

export interface Flutter { at: Vec3; reach: number; phase: number; size: number; color: string }
export const BUTTERFLIES: Flutter[] = range(64, (i) => {
  const a = chance(i) * TAU, d = 1.4 + chance(i + 90) * 5.4
  return { at: [Math.sin(a) * d, 1 + chance(i + 40) * 2.2, Math.cos(a) * d], reach: 0.5 + chance(i + 17) * 1.1, phase: chance(i + 70) * 60, size: 0.12 + chance(i + 5) * 0.08, color: ['#ff8a1f', '#38a5ff', '#ffe04a', '#ffffff', '#ff5a8a', '#3fd0b0'][i % 6]! }
})

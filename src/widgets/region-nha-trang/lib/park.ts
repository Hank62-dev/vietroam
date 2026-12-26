import type { Block, Vec3 } from '@/shared/lib/world'
import { ISLAND_PLAZA } from './terrain'

// The amusement park around the cable car station on Hòn Tre. Its axes start at the middle of the plaza: x along the shore, z towards the sea.

const { x: X, y: Y, z: Z } = ISLAND_PLAZA
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
export const inPark = (x: number, z: number, up = 0): Vec3 => [X + x, Y + up, Z + z]

export const GATE = { z: -44, wide: 34, deep: 10, door: 6.4 }
/** Two bent rows of narrow houses that look at the fountain. */
export const ROWS = [-1, 1].flatMap((side) => range(6, (i) => { const angle = (side * (26.5 + i * 8.9) * Math.PI) / 180; return { x: Math.sin(angle) * 47, z: 4 - Math.cos(angle) * 47, turn: -angle, kind: side > 0 ? i : i + 7 } }))
export const HOUSE = { wide: 7.35, deep: 8.5 }
export const CASTLE = { x: 92, z: -28, wide: 26, deep: 17 }
/** Seven round towers of the castle: place, radius, height of the wall. */
export const CASTLE_TOWERS: [x: number, z: number, radius: number, high: number][] = [[-13, 8.5, 2.7, 11.5], [-5.2, 10, 2.4, 11], [5.2, 10, 2.4, 11], [13, 8.5, 2.7, 11.5], [-13, -7, 2.5, 13], [13, -7, 2.5, 13]]
export const ARCH = { x: 60, z: -6, wide: 22, door: 7 }
export const WHEEL_AT = { x: -88, z: -20, high: 40.2 }
export const DOMES: [x: number, z: number, radius: number][] = [[-128, 6, 12], [-120, -33, 10.5], [-66, -42, 8], [-97, 18, 9]]
export const COLONNADE = { x: -66, z: 6, radius: 9 }
/** `fence` is the radius of the railing, whose gate is on the side of the sea. */
export const CAROUSEL = { x: -37, z: 17, radius: 7.6, fence: 10.4, rails: 32 }
/** Where the railing has a piece: its angle around the middle. The gate takes the room of three. */
export const CAROUSEL_FENCE = range(CAROUSEL.rails, (i) => (i / CAROUSEL.rails) * Math.PI * 2).filter((a) => Math.min(a, Math.PI * 2 - a) > 0.25)
export const WINGS = [{ x: 129, z: -36, turn: 0.16, long: 44 }, { x: 175, z: -33, turn: -0.3, long: 44 }]
export const WING_DEEP = 11
export const POOL = { x: 152, z: 3 }
/** Edge of the pool in the direction of an angle, around its middle. */
export const poolEdge = (angle: number, out = 0): [x: number, z: number] => { const r = 1 + 0.16 * Math.sin(angle * 3 + 0.6) + 0.07 * Math.sin(angle * 5); return [Math.cos(angle) * (25 * r + out), Math.sin(angle) * (10.5 * r + out)] }
export const inPool = (x: number, z: number) => { const px = x - X - POOL.x, pz = z - Z - POOL.z; if (Math.abs(px) > 32 || Math.abs(pz) > 15) return false; const [ex, ez] = poolEdge(Math.atan2(pz / 10.5, px / 25)); return Math.hypot(px, pz) < Math.hypot(ex, ez) }
/** White balustrade along the water, with a way down to the shore. */
export const RAILS: [from: number, to: number][] = [[-104, -35], [-19, 86]]
export const RAIL_Z = 47
/** Where the land ends at the bay: a wall of stone, with stairs for those who swim here. */
export const QUAY = { from: -150, to: 205, z: 52, stairs: [-27, 97], wide: 7, step: 0.27, tread: 0.42, count: 21 }
export const PARASOLS = range(11, (i): Vec3 => inPark(104 + i * 9, 36 + (i % 2) * 6))
/** Winding paths as rows of points. */
export const PATHS: [x: number, z: number][][] = [
  [[-49, -2], [-60, -4], [-72, 1], [-84, 4], [-100, 2], [-112, -8], [-114, -18], [-120, -20.5]], [[-60, -4], [-63, -16], [-66, -25], [-66, -32]], [[-82, 28], [-90, 31.5], [-97, 30], [-111, 29], [-122, 25], [-128, 20]], [[-84, 4], [-80, 16], [-82, 28], [-80, 40]], [[-37, 26], [-37, 40]], [[50, -6], [72, -6]], [[106, -6], [118, -10], [128, -14], [152, -15], [176, -12]], [[92, 0], [92, 20], [90, 40]], [[128, -14], [120, 2], [122, 18], [134, 24], [152, 26]],
]

const SOLID = { color: '#e6dfd0', hidden: true, modern: true } as const
const box = (x: number, up: number, z: number, w: number, h: number, d: number, turn = 0): Block => ({ shape: 'box', position: inPark(x, z, up), size: [w, h, d], ...SOLID, ...(turn && { rotation: [0, turn, 0] }) })
const round = (x: number, up: number, z: number, radius: number, h: number): Block => ({ shape: 'cylinder', position: inPark(x, z, up), size: [radius * 2, h, radius * 2], ...SOLID })
const floor = (x: number, z: number, w: number, d: number, color: string, surface: Block['surface']): Block => ({ shape: 'box', position: inPark(x, z, -0.95), size: [w, 1, d], color, surface, modern: true })

/** Beds of flowering bushes, 7 m long. */
export const PARK_BEDS: { x: number; z: number; turn: number }[] = [{ x: -15, z: -13, turn: 0 }, { x: 15, z: -13, turn: 0 }, { x: 81, z: -14, turn: 0 }, { x: 103, z: -14, turn: 0 }, { x: 134, z: -26, turn: 0.16 }, { x: 168, z: -24, turn: -0.3 }]

export const PARK_BLOCKS: Block[] = [
  ...QUAY.stairs.flatMap((x) => range(QUAY.count, (i): Block => ({ shape: 'box', position: inPark(x, QUAY.z + (i + 0.5) * QUAY.tread, -7), size: [QUAY.wide, 7 - (i + 1) * QUAY.step, QUAY.tread + 0.01], color: '#cfc4ae', surface: 'stone', modern: true }))),
  floor(0, -17.5, 100, 41, '#d9d3c6', 'tiles'), floor(-9, RAIL_Z - 5.4, 190, 11, '#d8cbb6', 'paving'), floor(CASTLE.x, -9, 40, 20, '#cfc9bd', 'tiles'),
  // Gate: a tower on either side of the way through
  ...[-1, 1].map((side) => box(side * (GATE.wide + GATE.door) / 4, 0, GATE.z, (GATE.wide - GATE.door) / 2, 18, GATE.deep)), box(0, 8, GATE.z, GATE.door, 12, GATE.deep),
  ...ROWS.map(({ x, z, turn }) => box(x + Math.sin(turn) * -HOUSE.deep / 2, 0, z - Math.cos(turn) * HOUSE.deep / 2, HOUSE.wide, 15, HOUSE.deep, turn)),
  box(CASTLE.x, 0, CASTLE.z, CASTLE.wide, 11, CASTLE.deep), ...CASTLE_TOWERS.map(([x, z, r, h]) => round(CASTLE.x + x, 0, CASTLE.z + z, r + 0.15, h + 4)),
  ...[-1, 1].map((side) => box(ARCH.x, 0, ARCH.z + side * (ARCH.wide + ARCH.door) / 4, 4.6, 16, (ARCH.wide - ARCH.door) / 2)), box(ARCH.x, 7.6, ARCH.z, 4, 5, ARCH.door),
  box(WHEEL_AT.x, 0, WHEEL_AT.z, 34, 0.45, 11), box(WHEEL_AT.x, 0, WHEEL_AT.z + 2.9, 12, 1.2, 3), box(WHEEL_AT.x, 0, WHEEL_AT.z - 2.6, 12, 1.2, 2.2), ...[0, 1, 2].map((i) => box(WHEEL_AT.x - 3, 0, WHEEL_AT.z + 4.6 + i * 0.4, 5, 1.2 - (i + 1) * 0.2, 0.42)), box(WHEEL_AT.x + 3.2, 1.2, WHEEL_AT.z + 4.3, 5.6, 1, 0.1), ...[-1, 1].flatMap((side) => [-1, 1].map((lean) => box(WHEEL_AT.x + lean * 12.4, 0, WHEEL_AT.z + side * 3, 1.8, 4, 1.8))),
  ...range(8, (i) => { const a = (-60 + i * (120 / 7)) * (Math.PI / 180); return round(COLONNADE.x + Math.sin(a) * COLONNADE.radius, 0, COLONNADE.z + Math.cos(a) * COLONNADE.radius, 0.5, 6) }),
  round(CAROUSEL.x, 0, CAROUSEL.z, CAROUSEL.radius, 5), ...CAROUSEL_FENCE.map((a) => box(CAROUSEL.x + Math.sin(a) * CAROUSEL.fence, 0, CAROUSEL.z + Math.cos(a) * CAROUSEL.fence, 2.06, 1.1, 0.12, a)), box(CAROUSEL.x + 4.6, 0, CAROUSEL.z + 12.2, 2.2, 3, 2),
  ...WINGS.map(({ x, z, turn, long }) => box(x, 0, z, long, 18, WING_DEEP + 1, turn)),
  ...PARK_BEDS.map(({ x, z, turn }) => box(x, 0, z, 7, 0.6, 2, turn)),
  ...RAILS.map(([from, to]) => box((from + to) / 2, 0, RAIL_Z, to - from, 1.05, 0.4)), ...PARASOLS.map(([x, , z]) => round(x - X, 0, z - Z, 0.12, 2.4)),
]

/** Coconut palms around the pool, on the lawn of the castle and along the water. */
export const PARK_PALMS = [
  ...range(15, (i): [number, number] => { const a = (i / 15) * Math.PI * 2 + 0.2, [x, z] = poolEdge(a, 4.5); return [POOL.x + x, POOL.z + z] }),
  ...[[74, 4], [79, 12], [104, 5], [110, 14], [84, 24], [101, 27], [72, 30], [-54, 34], [-68, 36], [-92, 36], [-104, 33], [24, 36], [46, 34], [60, 26], [116, -20]] as [number, number][],
].map(([x, z], i) => ({ position: inPark(x, z, -0.1), turn: i * 2.4, scale: 0.85 + ((i * 7) % 5) * 0.09 }))
/** Broad trees on the lawns. */
export const PARK_TREES = ([[-26, 33], [-54, 24], [27, 18], [47, 12], [-78, -46], [-98, -44], [-108, 22], [-140, -20], [-52, 12], [70, -40], [112, -44], [122, 12], [44, 40], [-58, -22]] as const).map(([x, z]) => inPark(x, z))

import type { Seat } from '@/entities/player'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Glint } from './fleet'
import { TOWN } from './terrain'

// Places to go out: a café on the sand, and a bar at the end of a wooden pier. Positions are seen from the middle of each,
// with -z towards the sea. models/venues.ts draws them.

export const CAFE = { at: [133, TOWN + 0.08, 25] as Vec3, wide: 18, deep: 12 }
/** The pier runs out from the sand at `from`; the floor of the bar lies around `at`. */
export const BAR = { at: [158, 2.15, -41] as Vec3, wide: 20, deep: 15, pier: { wide: 3.2, from: 11.5 } }

/** Round tables with two chairs: place, and where the pair of chairs stands around it. */
export const CAFE_TABLES: { x: number; z: number; turn: number }[] = [{ x: -7, z: 2.6, turn: 0.2 }, { x: -3.2, z: 3.4, turn: 0 }, { x: -6.2, z: -1, turn: -0.2 }, { x: -2, z: -0.4, turn: 0.3 }, { x: 2.4, z: -3.3, turn: 0 }, { x: 6.6, z: -3.2, turn: 0.1 }]
/** Bean bags at the front edge, with a low table between two. */
export const CAFE_BAGS: number[] = [-7.9, -6.1, -3.3, -1.5]
/** Low sofas around the bar, each with a table in front, and where they look. */
export const SOFAS: { x: number; z: number; yaw: number }[] = [{ x: -7.6, z: -5.4, yaw: 0 }, { x: -3.4, z: -5.4, yaw: 0 }, { x: 3.4, z: -5.4, yaw: 0 }, { x: 7.6, z: -5.4, yaw: 0 }, { x: -8.2, z: 0.8, yaw: Math.PI / 2 }, { x: 8.2, z: 0.8, yaw: -Math.PI / 2 }]
/** The counter runs around the shelf of bottles. */
export const COUNTER = { wide: 6.4, deep: 4, high: 1.12 }
export const STOOLS: [x: number, z: number][] = [...[-2.4, -1.2, 0, 1.2, 2.4].map((x): [number, number] => [x, -2.75]), ...[-1, 1].flatMap((side) => [-1.1, 0.2].map((z): [number, number] => [side * 3.95, z]))]
/** The roof of palm leaves stands on these. */
export const ROOF_POSTS: [x: number, z: number][] = [[-4.6, -3.4], [4.6, -3.4], [-4.6, 3.4], [4.6, 3.4]]

const box = (x: number, y: number, z: number, w: number, h: number, d: number, turn = 0): Block => ({ shape: 'box', position: [x, y, z], size: [w, h, d], color: '#8a5a3c', hidden: true, modern: true, rotation: [0, turn, 0] })
const [CX, CY, CZ] = CAFE.at, [BX, BY, BZ] = BAR.at, { pier } = BAR, PIER_END = BZ + BAR.deep / 2, PIER_LONG = pier.from - PIER_END

export const VENUE_BLOCKS: Block[] = [
  box(CX, CY - 1.4, CZ, CAFE.wide, 1.4, CAFE.deep), ...[0, 1, 2].map((i) => box(CX + 0.4, CY - 1.4, CZ - CAFE.deep / 2 - 0.2 - i * 0.4, 3.4, 1.2 - i * 0.22, 0.42)),
  // The counter, the shelf behind it, and what stands around
  box(CX + 5, CY, CZ + 1.1, 6, 1.12, 0.8), box(CX + 5, CY, CZ + 4.6, 6.6, 2.3, 0.4), box(CX + 2.4, CY, CZ + 2.2, 0.7, 1.12, 1.6), ...[[1.4, -0.2], [8.6, -0.2], [1.4, 5], [8.6, 5]].map(([x, z]) => box(CX + x!, CY, CZ + z!, 0.24, 3, 0.24)),
  ...CAFE_TABLES.map(({ x, z }) => box(CX + x, CY, CZ + z, 0.66, 0.74, 0.66)), ...[-7, -2.4].map((x) => box(CX + x, CY, CZ - 4.9, 0.55, 0.4, 0.55)),
  // Pier and floor of the bar, with rails that keep people out of the water; at the back a gap for the ladder
  box(BX, BY - 0.35, (pier.from + PIER_END) / 2, pier.wide, 0.35, PIER_LONG), box(BX, BY - 0.35, BZ, BAR.wide, 0.35, BAR.deep),
  ...[-1, 1].flatMap((side) => [box(BX + side * pier.wide / 2, BY, (pier.from - 3 + PIER_END) / 2, 0.1, 1, PIER_LONG - 3), box(BX + side * BAR.wide / 2, BY, BZ, 0.1, 1, BAR.deep), box(BX + side * (BAR.wide / 4 + pier.wide / 4), BY, PIER_END, BAR.wide / 2 - pier.wide / 2, 1, 0.1), box(BX + side * (BAR.wide / 4 + 0.6), BY, BZ - BAR.deep / 2, BAR.wide / 2 - 1.2, 1, 0.1)]),
  // Steps that lead down into the water
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => box(BX, BY - 0.62 - i * 0.29, BZ - BAR.deep / 2 - 0.2 - i * 0.33, 1.8, 0.2, 0.42)),
  ...[-1, 1].map((side) => box(BX, BY, BZ + side * (COUNTER.deep / 2 - 0.3), COUNTER.wide, COUNTER.high, 0.6)), ...[-1, 1].map((side) => box(BX + side * (COUNTER.wide / 2 - 0.3), BY, BZ, 0.6, COUNTER.high, COUNTER.deep)), box(BX, BY, BZ, 3.4, 2.4, 0.6),
  ...ROOF_POSTS.map(([x, z]) => box(BX + x, BY, BZ + z, 0.26, 3, 0.26)), ...STOOLS.map(([x, z]) => box(BX + x, BY, BZ + z, 0.36, 0.78, 0.36)),
  ...SOFAS.flatMap(({ x, z, yaw }) => [box(BX + x, BY, BZ + z, 2, 0.42, 0.75, yaw), box(BX + x + Math.sin(yaw) * 0.42, BY, BZ + z + Math.cos(yaw) * 0.42, 2, 0.8, 0.16, yaw)]), box(BX + 6.6, BY, BZ + 5, 1.8, 1.15, 0.8),
]

/** No palms, parasols or creepers here. */
export const onVenue = (x: number, z: number) => (Math.abs(x - CX) < CAFE.wide / 2 + 1.5 && Math.abs(z - CZ) < CAFE.deep / 2 + 2.5) || (Math.abs(x - BX) < 3 && z < pier.from + 4)

const seat = (at: Vec3, x: number, z: number, yaw: number, turn = 0.62): Seat => ({ position: [at[0] + x, at[1], at[2] + z], yaw, view: { yaw: yaw + turn, pitch: 0.16, reach: 3.6 }, pack: [0.62, 0.42, 0.08] })
/** Chairs that are kept free for the player: two bean bags at the café and two sofas at the bar. */
export const VENUE_SEATS: Seat[] = [seat(CAFE.at, CAFE_BAGS[0]!, -4.7, 0), seat(CAFE.at, CAFE_BAGS[3]!, -4.7, 0, -0.62), seat(BAR.at, SOFAS[1]!.x, SOFAS[1]!.z, 0), seat(BAR.at, SOFAS[2]!.x, SOFAS[2]!.z, 0, -0.62)]

/** Where one orders. */
export const CAFE_COUNTER: Vec3 = [CX + 4.2, CY, CZ + 0.1], BAR_COUNTER: Vec3 = [BX, BY, BZ + COUNTER.deep / 2 + 0.7]

const warm: Vec3 = [30, 19, 9], pink: Vec3 = [34, 7, 22], cyan: Vec3 = [6, 24, 34]
export const VENUE_GLINTS: Glint[] = [
  { at: [BX, BY + 2.6, BZ - 3], paint: warm.map((part) => part * 1.5) as Vec3 }, { at: [BX - 9.5, BY + 1.3, BZ - 6], paint: pink }, { at: [BX + 9.5, BY + 1.3, BZ - 6], paint: cyan }, { at: [BX - 9.5, BY + 1.3, BZ + 5], paint: cyan }, { at: [BX + 9.5, BY + 1.3, BZ + 5], paint: pink },
  { at: [BX - 1.6, BY + 2.4, BZ + 22], paint: warm }, { at: [BX + 1.6, BY + 2.4, BZ + 36], paint: warm }, { at: [CX, CY + 3, CZ - 5], paint: warm.map((part) => part * 1.6) as Vec3 },
]
/** 0 to 1: how well the music of the bar can be heard. */
export const musicAt = (x: number, y: number, z: number) => { const away = Math.hypot(x - BX, (y - BY) * 2, z - BZ), cafe = Math.hypot(x - CX - 4, z - CZ); return Math.max(Math.exp(-Math.max(away - 7, 0) / 17), 0.4 * Math.exp(-Math.max(cafe - 5, 0) / 9)) }

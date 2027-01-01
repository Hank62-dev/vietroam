import { createCableLoop } from '@/entities/cable-car'
import { t } from '@/shared/i18n'
import type { Block, Spot, Vec3 } from '@/shared/lib/world'
import type { Tower } from '@/shared/nature/models/cham'
import { mandapaColumns, YARD } from '../models/cham'
import { STATION } from '../models/cableway'
import { PLINTH } from '../models/museum'
import { LOTUS_PLAZA } from '../models/lotus'
import { AQUARIUM_BLOCKS } from './aquarium'
import { LOTUS } from './lotus'
import { PALMS } from './palms'
import { GARDEN_BENCHES, GARDEN_BLOCKS } from './gardens'
import { PARK_BLOCKS, WHEEL_AT } from './park'
import { TABLES } from './tables'
import { VENUE_BLOCKS } from './venues'
import { groundHeight, hasPost, ISLAND_PLAZA, LAMP_ROW, TEMPLE_HILL, TOWN } from './terrain'

// What the player can stand on and bump into. Plain things, like streets and steps, are drawn from these blocks as they are;
// blocks marked `hidden` are the solid part of a model from ../models, which scenery.ts puts in the same place.

type Options = Pick<Block, 'solid' | 'rotation' | 'hidden' | 'modern' | 'surface'>
const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, options?: Options): Block => ({ shape: 'box', position: [x, y, z], size: [w, h, d], color, ...options })
const cylinder = (x: number, y: number, z: number, diameter: number, h: number, color: string, options?: Options): Block => ({ shape: 'cylinder', position: [x, y, z], size: [diameter, h, diameter], color, ...options })
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))

const TILE = '#d8b48a', ROAD = '#5d6166', WOOD = '#8a5a3c', STEEL = '#c3cbd0', BRICK = '#b5603f', CREAM = '#ecd48c', WHITE = '#efece2', RED = '#c0392b'
const HOUSES = ['#e7c9a9', '#d6dfe0', '#f0dfa8', '#c9d8c5', '#e3b9a4']

const SOLID = { hidden: true } as const
const bench = ([x, y, z]: Vec3) => [box(x, y, z, 1.8, 0.45, 0.5, WOOD, SOLID), box(x, y + 0.45, z + 0.22, 1.8, 0.5, 0.08, WOOD, SOLID)]
const stall = ([x, y, z]: Vec3) => [
  box(x, y, z, 2.6, 0.95, 1, WOOD, SOLID),
  ...[-1.4, 1.4].map((side) => cylinder(x + side, y, z + 0.7, 0.12, 2.5, STEEL, SOLID)),
  box(x, y + 2.5, z + 0.2, 3.4, 0.15, 2.4, RED, SOLID),
]

const modern = (blocks: Block[]) => blocks.map((block): Block => ({ ...block, modern: true }))

/** Board with a text about the place. Its front faces -z when `turn` is 0. */
const board = (x: number, y: number, z: number, turn = 0) => [
  box(x, y, z, 0.12, 1, 0.12, WOOD, { modern: true, surface: 'planks' }),
  box(x, y + 0.85, z, 1.1, 0.7, 0.08, '#2e6f73', { rotation: [0.5, turn, 0], modern: true, solid: false }),
]
/** Wooden fishing boats pulled up on the sand; the last one is moored at the wall of Hòn Tre. */
export const BOATS: { at: Vec3; turn: number; paint: string }[] = [
  { at: [-41, groundHeight(-41, 8.5), 8.5], turn: 0.5, paint: '#2c6e91' }, { at: [-27, groundHeight(-27, 6.5), 6.5], turn: -0.35, paint: '#3f7f56' },
  { at: [258, -0.42, -806.6], turn: 0.03, paint: '#2c6e91' },
]
const boat = ({ at: [x, y, z], turn }: (typeof BOATS)[number]) => {
  const part = (along: number, up: number, w: number, h: number, d: number, lean = 0) => box(x + Math.cos(turn) * along, y + up, z - Math.sin(turn) * along, w, h, d, WOOD, { rotation: [0, turn, lean], hidden: true })
  return [part(0, -0.1, 4.6, 0.95, 1.6), part(2.4, 0.3, 1.4, 0.7, 0.8, 0.35), part(-1.15, 0.8, 1.2, 0.6, 1)]
}
/** Woven basket boats, upside down on the beach. */
export const BASKETS: Vec3[] = [[-34.5, 7], [-20, 10.5]].map(([x, z]) => [x!, groundHeight(x!, z!) - 0.05, z!])

/** A crate on the sand, in front of the player at the start. */
export const CRATE: Vec3 = [-2.2, groundHeight(-2.2, 14.5), 14.5]

const PROMENADE_Z = 38, ROAD_Z = 49

/** The strip along the sea that joins every zone of the mainland, with a bridge over the river. */
const street = [
  box(105, TOWN - 0.16, PROMENADE_Z, 550, 0.2, 8, TILE, { surface: 'paving' }),
  box(-275, TOWN - 0.16, PROMENADE_Z, 50, 0.2, 8, TILE, { surface: 'paving' }),
  box(105, TOWN - 0.18, ROAD_Z, 550, 0.2, 10, ROAD, { surface: 'asphalt' }),
  box(-275, TOWN - 0.18, ROAD_Z, 50, 0.2, 10, ROAD, { surface: 'asphalt' }),
  box(100, TOWN - 0.17, 63, 48, 0.2, 13, '#c9b8a0', { surface: 'paving' }),
  box(-210, TOWN - 0.6, 43, 82, 0.66, 20, '#8d9296', { surface: 'plaster' }),
  ...[33.2, 52.8].map((z) => box(-210, TOWN + 0.06, z, 82, 1, 0.3, WHITE)),
]

/** All of them look out over the water. */
export const BENCHES: Vec3[] = [
  ...range(9, (i): Vec3 => [-94 + i * 27, TOWN, 35.5]),
  [TEMPLE_HILL.x + 22, groundHeight(TEMPLE_HILL.x + 22, 20), 20], [ISLAND_PLAZA.x - 21, ISLAND_PLAZA.y, ISLAND_PLAZA.z + 40], ...GARDEN_BENCHES,
]
/** Bún chả cá and nem nướng on the promenade. */
export const STALLS: [Vec3, Vec3] = [[18, TOWN, 41], [26, TOWN, 41]]
/** Bánh căn, the first stall of the night market. */
export const MARKET_STALL: Vec3 = [82, TOWN, 66]
export const MARKET: Vec3[] = range(12, (i) => [82 + Math.floor(i / 2) * 7, TOWN, i % 2 ? 60 : 66])
/** Middle of the front row, size, and colour. */
export const HOTELS: { at: Vec3; size: Vec3; paint: string; near: boolean }[] = [
  ...range(14, (i) => ({ at: [-165 + i * 21, TOWN, 82] as Vec3, size: [15, 10 + ((i * 7) % 5) * 6, 14] as Vec3, paint: HOUSES[i % 5]!, near: true })),
  ...range(19, (i) => ({ at: [-160 + i * 28, TOWN, 112] as Vec3, size: [18, 14 + ((i * 11) % 7) * 7, 16] as Vec3, paint: HOUSES[(i * 3) % 5]!, near: false })),
]

const [LX, LY, LZ] = LOTUS, { terrace, rise, steps, letters, gates } = LOTUS_PLAZA
const lotusSquare = [
  box(LX, LY - 1.2, LZ + LOTUS_PLAZA.middle, LOTUS_PLAZA.wide, 1.25, LOTUS_PLAZA.deep, WHITE, SOLID), cylinder(LX, LY, LZ, terrace * 2, rise, WHITE, SOLID), cylinder(LX, LY + rise, LZ, 11.4, 13, WHITE, SOLID), cylinder(LX, LY + rise + 13, LZ, 5, 8, WHITE, SOLID),
  ...range(steps.count, (i) => box(LX, LY, LZ + terrace - 0.1 + (i + 0.5) * steps.run, steps.wide, rise * (1 - i / steps.count), steps.run, WHITE, SOLID)),
  // Waves at the foot, one in front of each petal
  ...range(5, (i) => { const angle = ((i + 0.5) / 5) * Math.PI * 2; return box(LX + Math.sin(angle) * 6.9, LY + rise, LZ + Math.cos(angle) * 6.9, 5.2, 2.4, 3, WHITE, { ...SOLID, rotation: [0, angle, 0] }) }),
  box(LX, LY, LZ + letters.z + 0.2, letters.wide + 1.5, 1.3, 1.8, WHITE, SOLID), ...[-1, 1].flatMap((side) => [box(LX + side * 7.2, LY, LZ + 8.6, 5.4, 0.9, 2.2, WHITE, SOLID), box(LX + side * 16.8, LY, LZ - 1, 2.2, 1.2, 13, WHITE, SOLID)]),
  ...gates.flatMap(({ x, z, height }) => [-1, 1].flatMap((side) => [-1, 1].map((leg) => box(LX + side * x + leg * (height * 0.29 - 0.05), LY, LZ + z, 0.3, height * 0.6, 0.4, WHITE, SOLID)))),
]

const beach = [
  ...BENCHES.flatMap(bench),
  // Trầm Hương tower and its square
  ...modern(lotusSquare),
  // Old things on the sand, and a crate
  ...BOATS.flatMap(boat), ...BASKETS.map(([x, y, z]) => cylinder(x, y, z, 1.9, 0.52, WOOD, SOLID)),
  box(CRATE[0], CRATE[1] - 0.05, CRATE[2], 0.9, 0.5, 0.7, WOOD, SOLID),
  // Food: bún chả cá and nem nướng, then the night market
  ...[...STALLS, ...MARKET].flatMap(stall), ...TABLES.map(({ at: [x, y, z] }) => box(x, y, z, 1.5, 0.73, 0.7, STEEL, SOLID)),
  // Hotels across the road
  ...HOTELS.map(({ at, size, paint }) => box(...at, ...size, paint, { hidden: true, modern: true })),
]

export { LOTUS }
const { x: HX, z: HZ, top, foot } = TEMPLE_HILL, HILL_TOP = TOWN + TEMPLE_HILL.height
const STAIR_RUN = 0.5
/** Where the four towers stand, how wide and how high. */
export const TOWERS: Tower[] = ([[-1, 5, 10, 23, 'storeys'], [11, 4, 7, 18, 'pyramid'], [-11, 10, 5, 9, 'saddle'], [10, -8, 4, 7.1, 'waist']] as const).map(([x, z, width, height, roof]) => ({ at: [HX + x, HILL_TOP, HZ + z], width, height, roof }))
export const COLUMNS = mandapaColumns(groundHeight)

/** Roof in shrinking layers, the outline of a Chăm tower, and the chamber in front of its door. */
const tower = ({ at: [x, , z], width, height, roof }: Tower) => [
  ...(roof === 'waist' ? [] : [box(x, HILL_TOP, z - width * (roof === 'storeys' ? 0.67 : 0.62), width * 0.44, height * 0.4, width * (roof === 'storeys' ? 0.48 : 0.38), BRICK, SOLID)]),
  box(x, HILL_TOP - 0.3, z, width, height * 0.5 + 0.3, width, BRICK, SOLID),
  ...range(4, (i) => box(x, HILL_TOP + height * (0.5 + i * 0.125), z, width * (0.82 - i * 0.18), height * 0.125, width * (0.82 - i * 0.18), BRICK, SOLID)),
]
/** The front edge of every step up to the towers. */
export const STAIRS = range(Math.ceil((foot - top) / STAIR_RUN), (i) => { const z = HZ - foot + i * STAIR_RUN; return { y: groundHeight(HX, z + STAIR_RUN) + 0.05, z } })
const temple = [
  ...STAIRS.map(({ y, z }, i) => box(HX, y - 1, z + STAIR_RUN / 2, 6, 1, STAIR_RUN, i % 3 ? '#aca290' : '#a39885', { surface: 'concrete' })),
  ...TOWERS.flatMap(tower), ...COLUMNS.map(({ at, height, diameter }) => cylinder(...at, diameter, height, BRICK, SOLID)),
  cylinder(HX, HILL_TOP - 0.2, HZ, 35, 0.25, '#b3b1a8', { surface: 'tiles' }), cylinder(HX + YARD.urn[0], HILL_TOP, HZ + YARD.urn[1], 1.2, 1.4, BRICK, SOLID),
  ...YARD.pots.map(([x, z]) => cylinder(HX + x, HILL_TOP, HZ + z, 1, 1.5, BRICK, SOLID)),
]

/** Floor of both platforms, and the middle of the circle on which the cabins turn around. */
const TURN: [Vec3, Vec3] = [[230, TOWN + 1.2, 70], [ISLAND_PLAZA.x, ISLAND_PLAZA.y + 1.2, ISLAND_PLAZA.z + 16]], PYLONS = 12
export const CABLE = createCableLoop([{ turn: TURN[0] }, { turn: TURN[1] }])
/** Where passengers wait and get off. */
export const PLATFORMS: [Spot, Spot] = [
  { id: 'station-town', name: t('ga Trần Phú'), position: TURN[0], yaw: 0 },
  { id: 'station-island', name: t('ga Hòn Tre'), position: TURN[1], yaw: 0 },
]

/** `sea` is the side from which the cabins come. In town people come up from there too; on the island through a door at the back. */
const station = (x: number, y: number, z: number, sea: 1 | -1) => {
  const F = y + 1.2, door = sea > 0 ? 2.1 : 0
  return [
    box(x, y - 1, z, 30, 2.2, 18, '#e6e1d6', { surface: 'tiles' }),
    ...range(4, (i) => box(x, y - 1, z - (10.6 - i * 0.5), 5.6, 1.3 + i * 0.3, 0.5 + i * 0.01, '#d9d4c8', { surface: 'concrete' })),
    ...STATION.columns.map(([dx, dz]) => cylinder(x + dx, F, z - sea * dz, 0.9, 8, STEEL, SOLID)), box(x, y + 11.6, z, 32, 0.6, 20, RED, SOLID),
    ...(door ? [-1, 1].map((side) => box(x + side * (7 + door / 2), F, z - sea * STATION.back, 14 - door, 9, 0.3, STEEL, SOLID)) : [box(x, F, z - sea * STATION.back, 28, 9, 0.3, STEEL, SOLID)]),
    ...[-1, 1].flatMap((side) => [box(x + side * 14.4, F, z - sea * 4, 0.2, 8, 10, STEEL, SOLID), box(x + side * 10.4, F, z + sea * 8.8, 8.6, 1.1, 0.1, STEEL, SOLID)]),
    ...STATION.counters.map((dx) => box(x + dx, F, z - sea * 5.4, 3.7, 1.15, 1.4, STEEL, SOLID)), ...STATION.gates.map((dx) => box(x + dx, F, z + sea * 3.4, 0.24, 1, 1.2, STEEL, SOLID)),
    ...STATION.benches.map(([dx, dz]) => box(x + dx, F, z - sea * dz, 0.6, 0.9, 2.6, STEEL, SOLID)), ...[-6, 6].map((dx) => cylinder(x + dx, F, z - sea * 7.6, 0.8, 1.4, STEEL, SOLID)), box(x - sea * 6.2, F, z - sea * 5.6, 7, 2.6, 0.9, STEEL, { ...SOLID, solid: false }),
  ]
}
const cable = [
  // Pavement from the road to the steps
  box(230, TOWN - 0.15, 57.9, 20, 0.2, 7.8, '#cfc3ae', { surface: 'paving' }),
  ...station(230, TOWN, 72, -1),
  ...range(PYLONS, (i) => {
    const [x, y, z] = CABLE.ropeAt((i + 1) / (PYLONS + 1))
    return [cylinder(x, -8, z, 14, 9.2, STEEL, SOLID), cylinder(x, 1.2, z, 2.4, y - 1, STEEL, SOLID)]
  }).flat(),
]

const { x: DX, z: DZ, y: DY } = ISLAND_PLAZA
export const PYLON_TOPS: Vec3[] = range(PYLONS, (i) => CABLE.ropeAt((i + 1) / (PYLONS + 1)))
/** Axle of the sky wheel, 80 m high in all. */
export const WHEEL_AXLE: Vec3 = [DX + WHEEL_AT.x, DY + WHEEL_AT.high, DZ + WHEEL_AT.z]
export const FOUNTAIN: Vec3 = [DX, DY, DZ - 12], LOOKOUT: Vec3 = [DX + 34, DY, DZ + 44]
const honTre = [
  ...station(DX, DY, DZ + 14, 1), ...PARK_BLOCKS, ...GARDEN_BLOCKS,
  cylinder(DX, DY, DZ - 12, 16, 0.3, TILE, SOLID), cylinder(DX, DY + 0.3, DZ - 12, 9.8, 1.4, WHITE, SOLID), box(LOOKOUT[0], DY, LOOKOUT[2], 10, 0.3, 5, WOOD, SOLID),
]

const EX = 390, EZ = 78, EW = 44, ED = 26, EH = 9
/** Where the whale stands: floor under the middle of its basin. */
export const WHALE: Vec3 = [EX, TOWN + 0.2, EZ + 1.4]
export const MUSEUM = { at: [EX, TOWN, EZ] as Vec3, size: [EW, EH, ED] as Vec3 }
const museum = [
  // Pavement from the road to the door
  box(EX, TOWN - 0.15, 59.6, 5, 0.2, 11.2, '#cbbf9f', { surface: 'paving' }),
  box(EX, TOWN - 0.5, EZ, EW, 0.7, ED, '#cdbf9f', SOLID),
  ...[-1, 1].map((side) => box(EX + side * (EW / 2), TOWN, EZ, 0.5, EH, ED, CREAM, SOLID)),
  ...[-1, 1].flatMap((end) => [...[-1, 1].map((side) => box(EX + side * (EW / 4 + 1), TOWN, EZ + (end * ED) / 2, EW / 2 - 2, EH, 0.5, CREAM, SOLID)), box(EX, TOWN + 3.2, EZ + (end * ED) / 2, 4, EH - 3.2, 0.5, CREAM, SOLID)]),
  box(EX, TOWN + EH, EZ, EW + 2, 0.6, ED + 2, BRICK, SOLID),
  // Under the whale, cabinets along the back wall, and two glass cases
  box(EX, TOWN + 0.2, WHALE[2], PLINTH.long * 2 - 1.6, PLINTH.high + 0.3, PLINTH.wide * 2, WOOD, SOLID), ...[-13.4, -8.2, 8.2, 13.4].map((dx) => box(EX + dx, TOWN + 0.2, EZ + ED / 2 - 0.65, 4.5, 2.9, 0.7, WOOD, SOLID)), ...[-17, 17].map((dx) => box(EX + dx, TOWN + 0.2, EZ - 4, 1.2, 1.8, 3.5, WOOD, SOLID)),
  ...AQUARIUM_BLOCKS,
]

const EDGE_X = 446, EDGE_Z = 128
const walls = [
  ...[-1, 1].map((side) => box(side * EDGE_X, -10, 60, 1, 60, 200, WHITE, { hidden: true })),
  box(0, -10, EDGE_Z, EDGE_X * 2, 60, 1, WHITE, { hidden: true }),
]
const palmTrunks = PALMS.map(({ position: [x, y, z], scale }) => cylinder(x, y, z, 0.45 * scale, 2.4 * scale, WOOD, { hidden: true }))

/** Street lamps on both sides of the coast road. */
export const LAMPS = range(LAMP_ROW.count * 2, (i): Vec3 => (i < LAMP_ROW.count ? [LAMP_ROW.from + i * LAMP_ROW.step, TOWN, LAMP_ROW.z] : [LAMP_ROW.from + LAMP_ROW.shift + (i - LAMP_ROW.count) * LAMP_ROW.step, TOWN, LAMP_ROW.across])).filter(([x, , z]) => z < 50 || hasPost(x))
const lampPoles = LAMPS.map(([x, y, z]) => cylinder(x, y, z, 0.24, 4, WOOD, { hidden: true }))

const boards = [
  ...board(LX + 5.2, LY + 0.05, LZ + 10.6, Math.PI), ...board(-324, groundHeight(-324, 20), 20), ...board(-166, TOWN + 0.05, 36, 0.4),
  ...board(222, TOWN, 57.5), ...board(DX + 12, DY, DZ + 1.6, 0.4), ...board(EX - 6, TOWN, 61.5), ...board(EX + 5.4, TOWN + 0.2, EZ - 3),
]

/** Planters between the pavement and the road, 14 m long, one every 40 m. */
export const PLANTERS: Vec3[] = Array.from({ length: 11 }, (_, i): Vec3 => [-118 + i * 40, TOWN, 43.2])
const planters = PLANTERS.map((position): Block => ({ shape: 'box', position, size: [14, 0.6, 1], color: '#000000', hidden: true }))

export const BLOCKS: Block[] = [...planters, ...street, ...beach, ...temple, ...modern(cable), ...modern(honTre), ...museum, ...boards, ...walls, ...palmTrunks, ...lampPoles, ...VENUE_BLOCKS]

export const SPOTS: Spot[] = [
  { id: 'beach', name: t('Biển Trần Phú'), position: [0, groundHeight(0, 20), 20], yaw: 0 },
  { id: 'temple', name: t('Tháp Bà Ponagar'), position: [HX, groundHeight(HX, 18), 18], yaw: Math.PI },
  { id: 'cable', name: t('Ga cáp treo'), position: [230, TOWN + 0.1, 50], yaw: Math.PI },
  { id: 'island', name: t('Đảo Hòn Tre'), position: [DX, DY + 0.05, DZ - 1.6], yaw: 0 },
  { id: 'museum', name: t('Viện Hải dương học'), position: [EX, TOWN + 0.1, 52], yaw: Math.PI },
]

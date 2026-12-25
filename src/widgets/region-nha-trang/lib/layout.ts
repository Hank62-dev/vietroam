import { createCableLoop } from '@/entities/cable-car'
import { t } from '@/shared/i18n'
import type { Block, Spot, Vec3 } from '@/shared/lib/world'
import { mandapaColumns } from '../models/cham'
import { PALMS } from './palms'
import { TABLES } from './tables'
import { groundHeight, ISLAND_PLAZA, islandHeight, TEMPLE_HILL, TOWN } from './terrain'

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
/** Wooden fishing boats pulled up on the sand; the last one lies on Hòn Tre. */
export const BOATS: { at: Vec3; turn: number; paint: string }[] = [
  { at: [-41, groundHeight(-41, 8.5), 8.5], turn: 0.5, paint: '#2c6e91' }, { at: [-27, groundHeight(-27, 6.5), 6.5], turn: -0.35, paint: '#3f7f56' },
  { at: [246, islandHeight(246, -803), -803], turn: 0.35, paint: '#2c6e91' },
]
const boat = ({ at: [x, y, z], turn }: (typeof BOATS)[number]) => {
  const part = (along: number, up: number, w: number, h: number, d: number, lean = 0) => box(x + Math.cos(turn) * along, y + up, z - Math.sin(turn) * along, w, h, d, WOOD, { rotation: [0, turn, lean], hidden: true })
  return [part(0, -0.1, 4.6, 0.95, 1.6), part(2.4, 0.3, 1.4, 0.7, 0.8, 0.35), part(-1.15, 0.8, 1.2, 0.6, 1)]
}
/** Woven basket boats, upside down on the beach. */
export const BASKETS: Vec3[] = [[-34.5, 7], [-20, 10.5]].map(([x, z]) => [x!, groundHeight(x!, z!) - 0.05, z!])

/** The crate with grandfather's journal, in front of the player at the start. */
export const JOURNAL_SPOT: Vec3 = [-2.2, groundHeight(-2.2, 14.5), 14.5]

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
  [TEMPLE_HILL.x + 22, groundHeight(TEMPLE_HILL.x + 22, 20), 20], [ISLAND_PLAZA.x - 21, ISLAND_PLAZA.y, ISLAND_PLAZA.z + 40],
]
/** Bún chả cá and nem nướng on the promenade. */
export const STALLS: [Vec3, Vec3] = [[18, TOWN, 41], [26, TOWN, 41]]
/** Bánh căn, the first stall of the night market. */
export const MARKET_STALL: Vec3 = [82, TOWN, 66]
export const MARKET: Vec3[] = range(12, (i) => [82 + Math.floor(i / 2) * 7, TOWN, i % 2 ? 60 : 66])
export const LOTUS: Vec3 = [-60, TOWN, 34]
/** Middle of the front row, size, and colour. */
export const HOTELS: { at: Vec3; size: Vec3; paint: string; near: boolean }[] = [
  ...range(14, (i) => ({ at: [-165 + i * 21, TOWN, 82] as Vec3, size: [15, 10 + ((i * 7) % 5) * 6, 14] as Vec3, paint: HOUSES[i % 5]!, near: true })),
  ...range(20, (i) => ({ at: [-160 + i * 28, TOWN, 112] as Vec3, size: [18, 14 + ((i * 11) % 7) * 7, 16] as Vec3, paint: HOUSES[(i * 3) % 5]!, near: false })),
]

const beach = [
  ...BENCHES.flatMap(bench),
  // Trầm Hương tower square
  ...modern([cylinder(-60, TOWN, 34, 11, 0.3, WHITE, SOLID), cylinder(-60, TOWN + 0.3, 34, 6, 11, WHITE, SOLID), cylinder(-60, TOWN + 11.3, 34, 3, 6, WHITE, SOLID)]),
  // Old things on the sand, and the crate where the journal waits
  ...BOATS.flatMap(boat), ...BASKETS.map(([x, y, z]) => cylinder(x, y, z, 1.9, 0.52, WOOD, SOLID)),
  box(JOURNAL_SPOT[0], JOURNAL_SPOT[1] - 0.05, JOURNAL_SPOT[2], 0.9, 0.5, 0.7, WOOD, SOLID),
  // Food: bún chả cá and nem nướng, then the night market
  ...[...STALLS, ...MARKET].flatMap(stall), ...TABLES.map(({ at: [x, y, z] }) => box(x, y, z, 1.5, 0.73, 0.7, STEEL, SOLID)),
  // Hotels across the road
  ...HOTELS.map(({ at, size, paint }) => box(...at, ...size, paint, { hidden: true, modern: true })),
]

const { x: HX, z: HZ, top, foot } = TEMPLE_HILL, HILL_TOP = TOWN + TEMPLE_HILL.height
const STAIR_RUN = 0.5
/** Where the four towers stand, how wide and how high. */
export const TOWERS: { at: Vec3; width: number; height: number }[] = [[-1, 5, 10, 23], [11, 4, 7, 18], [-11, 10, 5, 9], [10, -7, 4, 7.1]].map(([x, z, width, height]) => ({ at: [HX + x!, HILL_TOP, HZ + z!], width: width!, height: height! }))
export const COLUMNS = mandapaColumns(groundHeight)

/** Roof in shrinking layers, the outline of a Chăm tower. */
const tower = ({ at: [x, , z], width, height }: (typeof TOWERS)[number]) => [
  box(x, HILL_TOP - 0.3, z, width, height * 0.5 + 0.3, width, BRICK, SOLID),
  ...range(4, (i) => box(x, HILL_TOP + height * (0.5 + i * 0.125), z, width * (0.82 - i * 0.18), height * 0.125, width * (0.82 - i * 0.18), BRICK, SOLID)),
]
const temple = [
  ...range(Math.ceil((foot - top) / STAIR_RUN), (i) => {
    const z = HZ - foot + i * STAIR_RUN, y = groundHeight(HX, z + STAIR_RUN) + 0.05
    return box(HX, y - 1, z + STAIR_RUN / 2, 6, 1, STAIR_RUN, '#a99f8f', { surface: 'plaster' })
  }),
  ...TOWERS.flatMap(tower), ...COLUMNS.map(({ at, height, diameter }) => cylinder(...at, diameter, height, BRICK, SOLID)),
  cylinder(HX, HILL_TOP, HZ - 6, 1.2, 1, '#8c6d1f'),
]

/** Floor of both platforms, and the middle of the circle on which the cabins turn around. */
const TURN: [Vec3, Vec3] = [[230, TOWN + 1.2, 70], [ISLAND_PLAZA.x, ISLAND_PLAZA.y + 1.2, ISLAND_PLAZA.z + 16]], PYLONS = 12
export const CABLE = createCableLoop([{ turn: TURN[0] }, { turn: TURN[1] }])
/** Where passengers wait and get off. */
export const PLATFORMS: [Spot, Spot] = [
  { id: 'station-town', name: t('ga Trần Phú'), position: TURN[0], yaw: 0 },
  { id: 'station-island', name: t('ga Hòn Tre'), position: TURN[1], yaw: 0 },
]

const station = (x: number, y: number, z: number, front: 1 | -1) => [
  box(x, y - 1, z, 30, 2.2, 18, '#e6dfd0', { surface: 'paving' }),
  ...range(4, (i) => box(x, y - 1, z + front * (10.6 - i * 0.5), 8, 1.3 + i * 0.3, 0.5 + i * 0.01, WHITE)),
  ...[-13, 13].flatMap((dx) => [-7, 7].map((dz) => box(x + dx, y + 1.2, z + dz, 1, 11, 1, STEEL, SOLID))),
  box(x, y + 12.2, z, 32, 0.6, 20, RED, SOLID), box(x, y + 1.2, z + 8.6, 28, 9.4, 0.3, STEEL, SOLID),
]
const cable = [
  ...station(230, TOWN, 72, -1),
  ...range(PYLONS, (i) => {
    const [x, y, z] = CABLE.ropeAt((i + 1) / (PYLONS + 1))
    return [cylinder(x, -8, z, 2.4, y + 9, STEEL, SOLID)]
  }).flat(),
]

const { x: DX, z: DZ, y: DY } = ISLAND_PLAZA
export const PYLON_TOPS: Vec3[] = range(PYLONS, (i) => CABLE.ropeAt((i + 1) / (PYLONS + 1)))
/** Axle of the sky wheel, 80 m high in all. */
export const WHEEL_AXLE: Vec3 = [DX - 38, DY + 43, DZ - 20]
export const CASTLE: Vec3 = [DX + 32, DY, DZ - 22], FOUNTAIN: Vec3 = [DX, DY, DZ - 12], LOOKOUT: Vec3 = [DX + 34, DY, DZ + 26]
const honTre = [
  ...station(DX, DY, DZ + 18, -1),
  cylinder(DX, DY, DZ - 12, 16, 0.3, TILE, SOLID), cylinder(DX, DY + 0.3, DZ - 12, 9.8, 1.4, WHITE, SOLID),
  box(DX - 38, DY, DZ - 20, 34, 0.45, 11, TILE, SOLID), box(DX - 38, DY, DZ - 20.5, 9, 1.2, 5, TILE, SOLID),
  ...[-1, 1].flatMap((side) => [-1, 1].map((lean) => box(DX - 38 + lean * 12.4, DY, DZ - 20 + side * 3, 1.8, 4, 1.8, WHITE, SOLID))),
  // Castle
  box(DX + 32, DY, DZ - 22, 24, 11, 14, '#e6c3d4', SOLID),
  ...[20, 44].flatMap((dx) => [-29, -15].map((dz) => cylinder(DX + dx, DY, DZ + dz, 5, 19, '#cfd8ec', SOLID))),
  // Lookout over the bay
  box(DX + 34, DY, DZ + 26, 10, 0.3, 8, WOOD, SOLID), box(DX + 34, DY + 0.3, DZ + 30, 10, 1, 0.2, WOOD, SOLID),
]

const EX = 390, EZ = 78, EW = 44, ED = 26, EH = 9
export const MUSEUM = { at: [EX, TOWN, EZ] as Vec3, size: [EW, EH, ED] as Vec3 }
export const TANKS: Vec3[] = [-1, 1].flatMap((side) => range(2, (i): Vec3 => [EX + side * (7 + i * 8), TOWN + 0.2, EZ + ED / 2 - 2.2]))
const museum = [
  box(EX, TOWN - 0.5, EZ, EW, 0.7, ED, '#cdbf9f', SOLID),
  box(EX, TOWN, EZ + ED / 2, EW, EH, 0.5, CREAM, SOLID),
  ...[-1, 1].map((side) => box(EX + side * (EW / 2), TOWN, EZ, 0.5, EH, ED, CREAM, SOLID)),
  ...[-1, 1].map((side) => box(EX + side * (EW / 4 + 1), TOWN, EZ - ED / 2, EW / 2 - 2, EH, 0.5, CREAM, SOLID)),
  box(EX, TOWN + 3.2, EZ - ED / 2, 4, EH - 3.2, 0.5, CREAM, SOLID),
  box(EX, TOWN + EH, EZ, EW + 2, 0.6, ED + 2, BRICK, SOLID),
  ...TANKS.map(([x, y, z]) => box(x, y, z, 6, 3, 2.4, STEEL, SOLID)),
]

const EDGE_X = 446, EDGE_Z = 128
const walls = [
  ...[-1, 1].map((side) => box(side * EDGE_X, -10, 60, 1, 60, 200, WHITE, { hidden: true })),
  box(0, -10, EDGE_Z, EDGE_X * 2, 60, 1, WHITE, { hidden: true }),
]
const palmTrunks = PALMS.map(({ position: [x, y, z], scale }) => cylinder(x, y, z, 0.45 * scale, 2.4 * scale, WOOD, { hidden: true }))

const boards = [
  ...board(-60, TOWN + 0.05, 27.6), ...board(-324, groundHeight(-324, 20), 20), ...board(-166, TOWN + 0.05, 36, 0.4),
  ...board(222, TOWN, 57.5), ...board(DX + 12, DY, DZ + 4, 0.5), ...board(EX - 6, TOWN, 61.5), ...board(EX + 5, TOWN + 0.2, EZ - 3.4),
]

export const BLOCKS: Block[] = [...street, ...beach, ...temple, ...modern(cable), ...modern(honTre), ...museum, ...boards, ...walls, ...palmTrunks]

export const SPOTS: Spot[] = [
  { id: 'beach', name: t('Biển Trần Phú'), position: [0, groundHeight(0, 20), 20], yaw: 0 },
  { id: 'temple', name: t('Tháp Bà Ponagar'), position: [HX, groundHeight(HX, 18), 18], yaw: Math.PI },
  { id: 'cable', name: t('Ga cáp treo'), position: [230, TOWN + 0.1, 50], yaw: Math.PI },
  { id: 'island', name: t('Đảo Hòn Tre'), position: [DX, DY + 0.05, DZ + 2], yaw: 0 },
  { id: 'museum', name: t('Viện Hải dương học'), position: [EX, TOWN + 0.1, 52], yaw: Math.PI },
]

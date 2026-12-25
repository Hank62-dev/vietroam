import type { Block, Spot, Vec3 } from '@/shared/lib/world'
import { PALMS } from './palms'
import { groundHeight, ISLAND_PLAZA, TEMPLE_HILL, TOWN } from './terrain'

// Greybox of the five zones. Real models replace these blocks in M4; the distances are what M1 is testing.

type Options = Pick<Block, 'solid' | 'rotation' | 'hidden'>
const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, options?: Options): Block => ({ shape: 'box', position: [x, y, z], size: [w, h, d], color, ...options })
const cylinder = (x: number, y: number, z: number, diameter: number, h: number, color: string, options?: Options): Block => ({ shape: 'cylinder', position: [x, y, z], size: [diameter, h, diameter], color, ...options })
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))

const TILE = '#d8b48a', ROAD = '#5d6166', WOOD = '#8a5a3c', STEEL = '#c3cbd0', BRICK = '#b5603f', CREAM = '#ecd48c', WHITE = '#efece2', RED = '#c0392b'
const HOUSES = ['#e7c9a9', '#d6dfe0', '#f0dfa8', '#c9d8c5', '#e3b9a4']

const bench = (x: number, z: number) => [box(x, TOWN, z, 1.8, 0.45, 0.5, WOOD), box(x, TOWN + 0.45, z + 0.22, 1.8, 0.5, 0.08, WOOD)]
const stall = (x: number, z: number, roof: string) => [
  box(x, TOWN, z, 2.6, 0.95, 1, WOOD),
  ...[-1.4, 1.4].map((side) => cylinder(x + side, TOWN, z + 0.7, 0.12, 2.5, STEEL)),
  box(x, TOWN + 2.5, z + 0.2, 3.4, 0.15, 2.4, roof),
]

const PROMENADE_Z = 38, ROAD_Z = 49

/** The strip along the sea that joins every zone of the mainland, with a bridge over the river. */
const street = [
  box(105, TOWN - 0.16, PROMENADE_Z, 550, 0.2, 8, TILE),
  box(-275, TOWN - 0.16, PROMENADE_Z, 50, 0.2, 8, TILE),
  box(105, TOWN - 0.18, ROAD_Z, 550, 0.2, 10, ROAD),
  box(-275, TOWN - 0.18, ROAD_Z, 50, 0.2, 10, ROAD),
  box(-210, TOWN - 0.6, 43, 82, 0.66, 20, STEEL),
  ...[33.2, 52.8].map((z) => box(-210, TOWN + 0.06, z, 82, 1, 0.3, WHITE)),
]

const beach = [
  ...range(9, (i) => bench(-94 + i * 27, 35.5)).flat(),
  // Trầm Hương tower square
  cylinder(-60, TOWN, 34, 11, 0.3, WHITE), cylinder(-60, TOWN + 0.3, 34, 6, 11, '#e08aa0'), cylinder(-60, TOWN + 11.3, 34, 3, 6, WHITE),
  // Food: bún chả cá and nem nướng, then the night market
  ...stall(18, 41, RED), ...stall(26, 41, '#2e7d6b'),
  ...range(12, (i) => stall(82 + Math.floor(i / 2) * 7, i % 2 ? 60 : 66, i % 3 ? '#d98e2b' : RED)).flat(),
  // Hotels across the road
  ...range(14, (i) => box(-165 + i * 21, TOWN, 82, 15, 10 + ((i * 7) % 5) * 6, 14, HOUSES[i % 5]!)),
  ...range(20, (i) => box(-160 + i * 28, TOWN, 112, 18, 14 + ((i * 11) % 7) * 7, 16, HOUSES[(i * 3) % 5]!)),
]

const { x: HX, z: HZ, top, foot } = TEMPLE_HILL, HILL_TOP = TOWN + TEMPLE_HILL.height
const STAIR_RUN = 0.5
/** Roof in shrinking layers, the outline of a Chăm tower. */
const tower = (x: number, z: number, width: number, height: number) => [
  box(x, HILL_TOP - 0.3, z, width, height * 0.5 + 0.3, width, BRICK),
  ...range(4, (i) => box(x, HILL_TOP + height * (0.5 + i * 0.125), z, width * (0.82 - i * 0.18), height * 0.125, width * (0.82 - i * 0.18), BRICK)),
]
const temple = [
  ...range(Math.ceil((foot - top) / STAIR_RUN), (i) => {
    const z = HZ - foot + i * STAIR_RUN, y = groundHeight(HX, z + STAIR_RUN) + 0.05
    return box(HX, y - 1, z + STAIR_RUN / 2, 6, 1, STAIR_RUN, '#a99f8f')
  }),
  ...tower(HX - 1, HZ + 5, 10, 23), ...tower(HX + 11, HZ + 4, 7, 18), ...tower(HX - 11, HZ + 10, 5, 9), ...tower(HX + 10, HZ - 7, 4, 7.1),
  cylinder(HX, HILL_TOP, HZ - 6, 1.2, 1, '#8c6d1f'),
]

const CABLE_FROM: Vec3 = [230, 12, 62], CABLE_TO: Vec3 = [270, 13, -850], PYLONS = 12
const cableAt = (share: number): Vec3 => {
  const rise = Math.min(share, 1 - share, 0.1) / 0.1
  return [CABLE_FROM[0] + (CABLE_TO[0] - CABLE_FROM[0]) * share, 12 + 46 * rise * (2 - rise), CABLE_FROM[2] + (CABLE_TO[2] - CABLE_FROM[2]) * share]
}
/** The wire, for drawing. In M3 the cabins follow it. */
export const CABLE_POINTS = range(41, (i) => cableAt(i / 40))
/** Platform on a pylon in the middle of the bay, to judge the view a passenger will have. */
const LOOKOUT = cableAt(6 / (PYLONS + 1))

const station = (x: number, y: number, z: number, front: 1 | -1) => [
  box(x, y - 1, z, 30, 2.2, 18, WHITE),
  ...range(4, (i) => box(x, y - 1, z + front * (10.6 - i * 0.5), 8, 1.3 + i * 0.3, 0.5 + i * 0.01, WHITE)),
  ...[-13, 13].flatMap((dx) => [-7, 7].map((dz) => box(x + dx, y + 1.2, z + dz, 1, 11, 1, STEEL))),
  box(x, y + 12.2, z, 32, 0.6, 20, RED),
]
const cable = [
  ...station(230, TOWN, 72, -1),
  ...range(PYLONS, (i) => {
    const [x, y, z] = cableAt((i + 1) / (PYLONS + 1))
    return [cylinder(x, -8, z, 2.4, y + 7.5, STEEL), box(x, y - 0.6, z, 10, 0.6, 1.2, STEEL)]
  }).flat(),
  box(LOOKOUT[0] + 9, LOOKOUT[1] - 0.6, LOOKOUT[2], 9, 0.6, 9, WHITE),
]

const { x: DX, z: DZ, y: DY } = ISLAND_PLAZA, WHEEL = 36
const honTre = [
  ...station(DX, DY, DZ + 18, -1),
  cylinder(DX, DY, DZ - 12, 16, 0.3, TILE), cylinder(DX, DY + 0.3, DZ - 12, 5, 2, WHITE),
  // Sky wheel, 80 m high
  ...range(28, (i) => {
    const angle = (i / 28) * Math.PI * 2
    return box(DX - 38 + Math.cos(angle) * WHEEL, DY + 43 + Math.sin(angle) * WHEEL - 0.4, DZ - 20, 0.8, 8.2, 0.8, STEEL, { rotation: [0, 0, angle], solid: false })
  }),
  ...[-1, 1].map((side) => box(DX - 38, DY, DZ - 20 + side * 3, 2, 44, 1, WHITE)),
  // Castle
  box(DX + 32, DY, DZ - 22, 24, 11, 14, '#e6c3d4'),
  ...[20, 44].flatMap((dx) => [-29, -15].map((dz) => cylinder(DX + dx, DY, DZ + dz, 5, 19, '#cfd8ec'))),
  // Lookout over the bay
  box(DX + 34, DY, DZ + 26, 10, 0.3, 8, WOOD), box(DX + 34, DY + 0.3, DZ + 30, 10, 1, 0.2, WOOD),
]

const EX = 390, EZ = 78, EW = 44, ED = 26, EH = 9
const museum = [
  box(EX, TOWN - 0.5, EZ, EW, 0.7, ED, '#cdbf9f'),
  box(EX, TOWN, EZ + ED / 2, EW, EH, 0.5, CREAM),
  ...[-1, 1].map((side) => box(EX + side * (EW / 2), TOWN, EZ, 0.5, EH, ED, CREAM)),
  ...[-1, 1].map((side) => box(EX + side * (EW / 4 + 1), TOWN, EZ - ED / 2, EW / 2 - 2, EH, 0.5, CREAM)),
  box(EX, TOWN + 3.2, EZ - ED / 2, 4, EH - 3.2, 0.5, CREAM),
  box(EX, TOWN + EH, EZ, EW + 2, 0.6, ED + 2, BRICK),
  // Humpback skeleton, 18 m long, hanging in the hall
  box(EX, TOWN + 5, EZ, 18, 1.1, 1.3, WHITE, { solid: false }),
  ...range(8, (i) => box(EX - 5 + i * 1.3, TOWN + 4.1, EZ, 0.2, 1.8, 3.2, WHITE, { solid: false })),
  // Fish tanks
  ...[-1, 1].flatMap((side) => range(2, (i) => box(EX + side * (7 + i * 8), TOWN + 0.2, EZ + ED / 2 - 2.2, 6, 3, 2.4, '#3f9fb5'))),
]

const EDGE_X = 446, EDGE_Z = 128
const walls = [
  ...[-1, 1].map((side) => box(side * EDGE_X, -10, 60, 1, 60, 200, WHITE, { hidden: true })),
  box(0, -10, EDGE_Z, EDGE_X * 2, 60, 1, WHITE, { hidden: true }),
]
const palmTrunks = PALMS.map(({ position: [x, y, z], scale }) => cylinder(x, y, z, 0.45 * scale, 2.4 * scale, WOOD, { hidden: true }))

export const BLOCKS: Block[] = [...street, ...beach, ...temple, ...cable, ...honTre, ...museum, ...walls, ...palmTrunks]

export const SPOTS: Spot[] = [
  { id: 'beach', name: 'Biển Trần Phú', position: [0, groundHeight(0, 20), 20], yaw: 0 },
  { id: 'temple', name: 'Tháp Bà Ponagar', position: [HX, groundHeight(HX, 18), 18], yaw: Math.PI },
  { id: 'cable', name: 'Ga cáp treo', position: [230, TOWN + 0.1, 50], yaw: Math.PI },
  { id: 'lookout', name: 'Trụ cáp giữa vịnh', position: [LOOKOUT[0] + 9, LOOKOUT[1], LOOKOUT[2]], yaw: 0.35 },
  { id: 'island', name: 'Đảo Hòn Tre', position: [DX, DY + 0.05, DZ + 2], yaw: 0 },
  { id: 'museum', name: 'Viện Hải dương học', position: [EX, TOWN + 0.1, 52], yaw: Math.PI },
]

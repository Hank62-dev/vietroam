import type { BufferGeometry } from 'three'
import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily } from '@/features/locals'
import { box, move } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { lanternString } from '@/shared/nature/lib/strings'
import { bench } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { before, cables, cyclo, drawRow, drawSkyline, flowerBike, oldLamp, parkedAlong, row, rowBlocks, skyline, skylineBlocks, teaStall, type Goods, type Placed, type Row } from '@/shared/nature/models/street'
import { hall, LIME, STONE, threeGates, twoRoofs } from '@/shared/nature/models/temple'
import type { Parked, Walk } from '../kit/plan'
import { bend, type Road } from '../kit/roads'
import { gateLegs, post, ribbon, slopes, solid, wall } from '../kit/ways'
import { CITY, inLiterature, JADE, land, LITERATURE, onLawn, ringAround, ROAD, TURTLE, WELL } from './land'
import { BRIDGE, burner, calligraphy, constellationPavilion, penTower, redBridge, stele, steleHouse, turtleTower } from './models'

const Y = CITY, { offShore } = land, UP = Y + 0.05, LX = LITERATURE.x
const ASPHALT = '#4a4c4e', PAVING = '#a89f90'

// ——— Streets ———
const R = 15, corner = (sx: number, sz: number): Vec3[] => range(5, (i): Vec3 => { const t = i / 4, u = sx * sz > 0 ? t : 1 - t, c = Math.cos((u * Math.PI) / 2), s = Math.sin((u * Math.PI) / 2); return [sx * (ROAD.x - R + R * c), Y + 0.04, sz * (ROAD.z - R + R * s)] })
/** Once around the lake, clockwise as seen from above when -z is up. */
export const LOOP: Vec3[] = [...corner(1, 1), ...corner(-1, 1), ...corner(-1, -1), ...corner(1, -1)]
const LANE_Z = -152, LANE_X = -6, WEST_Z = 74
export const ROADS: Road[] = [{ points: LOOP, closed: true, bikes: 30, cars: 8, buses: 2, lanes: { bike: 3.4, car: 1.7, bus: 1.8 }, pace: 0.8 }]
const closed = (points: Vec3[]) => [...points, points[0]!, points[1]!]

const OCHRE = ['#d8b45c', '#cfa652', '#e0c27a', '#c99a4a', '#d9c49a'], MIXED = [...OCHRE, '#b9c4b0', '#cdbfa6', '#c98f72', '#a9b8bc'], GREEN = ['#2f5d4a', '#3a6a58', '#4a5a4a', '#6a3a26'], SHOPS: Goods[] = ['lanterns', 'silk', 'baskets', 'flowers', 'fruit', 'hats', 'pots', 'cafe', 'books'], AWNINGS = [null, '#a83a2e', '#2f6d6a', '#c9992f', null]
const street = (more: Pick<Row, 'from' | 'to' | 'seed'> & Partial<Row>) => row({ y: Y, styles: ['old', 'french', 'old', 'modern'], walls: MIXED, shutters: GREEN, goods: SHOPS, awnings: AWNINGS, floors: [2, 4], ...more })
const NORTH = -131.5, OLD_QUARTER: Placed[][] = [
  street({ from: [-84, NORTH], to: [-10, NORTH], depth: 8.4, seed: 1 }), street({ from: [-2, NORTH], to: [84, NORTH], depth: 8.4, seed: 2 }),
  street({ from: [84, LANE_Z + 3.6], to: [-2, LANE_Z + 3.6], depth: 8, styles: ['old', 'old', 'wood', 'french'], floors: [2, 3], seed: 3 }), street({ from: [-10, LANE_Z + 3.6], to: [-84, LANE_Z + 3.6], depth: 8, styles: ['old', 'old', 'wood', 'french'], floors: [2, 3], seed: 4 }),
  street({ from: [-84, LANE_Z - 3.6], to: [84, LANE_Z - 3.6], styles: ['old', 'wood', 'old', 'french'], floors: [2, 3], seed: 5 }),
], AROUND: Placed[][] = [
  street({ from: [83.5, -120], to: [83.5, 122], depth: 13, styles: ['french', 'french', 'modern'], floors: [2, 5], width: [5, 9], seed: 6, goods: ['cafe', 'silk', 'books', 'pots', null, 'flowers'] }),
  street({ from: [80, 131.5], to: [-80, 131.5], depth: 12, styles: ['french', 'modern', 'french'], floors: [2, 5], width: [5, 9], seed: 7, goods: ['cafe', 'books', null, 'hats', 'silk'] }),
  street({ from: [-83.5, 66], to: [-83.5, -120], depth: 12, styles: ['french', 'old', 'modern'], floors: [2, 4], width: [4.4, 7.5], seed: 8 }), street({ from: [-83.5, 120], to: [-83.5, WEST_Z + 8], depth: 11, seed: 9 }),
  street({ from: [-96, WEST_Z + 7.5], to: [-184, WEST_Z + 7.5], depth: 11, seed: 10, goods: ['books', 'cafe', 'hats', 'books', null] }),
]
export const ROWS = [...OLD_QUARTER, ...AROUND]
const FAR = skyline({ from: 168, to: 620, y: Y, count: 560, seed: 4, floors: [2, 8], walls: [...MIXED, '#e4e0d4', '#c9ccc8'], keep: (x, z) => !(Math.abs(x) < 108 && Math.abs(z) < 178) && !(x < -88 && x > -196 && z > -84 && z < 104) })

// ——— Buildings ———
export const TEMPLE: Vec3 = [JADE.x - 3, Y + 0.15, JADE.z - 3], WAVES: Vec3 = [JADE.x - 2.4, Y + 0.12, JADE.z + 8.4], PEN: Vec3 = [57, Y, -68]
export const PAVILION: Vec3 = [LX, Y, 22]
const stones = [-1, 1].flatMap((side) => [0, 1].flatMap((k) => range(10, (i): { at: Vec3; turn: number } => ({ at: [LX + side * (15.4 + k * 6.6), Y + 0.3, -10.4 + i * 2.3], turn: -side * Math.PI / 2 }))))
const wallAlong = (x0: number, z0: number, x1: number, z1: number, high = 2.2) => ({ at: [(x0 + x1) / 2, Y, (z0 + z1) / 2] as Vec3, size: [Math.abs(x1 - x0) + 0.5, high, Math.abs(z1 - z0) + 0.5] as Vec3 })
const { west, east, north, south } = LITERATURE
const WALLS = [
  wallAlong(west, north, east, north), wallAlong(west, north, west, south), wallAlong(east, north, east, south), wallAlong(west, south, LX - 5.6, south), wallAlong(LX + 5.6, south, east, south),
  ...[22, -18].flatMap((z) => [wallAlong(west, z, LX - 4.6 - (z < 0 ? 1.4 : 0), z, 1.9), wallAlong(LX + 4.6 + (z < 0 ? 1.4 : 0), z, east, z, 1.9)]),
]
const HALL: Vec3 = [LX, Y, -48]

export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'thap-rua': { at: [-54.6, Y, 34], turn: Math.PI / 2 }, 'the-huc': { at: [55, Y, -52.6], turn: Math.PI / 2 + 0.5 }, 'van-mieu': { at: [LX + 8, Y, 66], turn: 0 }, 'pho-co': { at: [1.5, Y, -129.6], turn: 0 },
}
const lakeRing = ringAround(9.4, 34), pathRing = ringAround(5.2, 72)
/** Benches look at the water. */
const benchAt = (i: number) => { const [x, y, z] = ringAround(7.4, 20)[i]!; return { at: [x, y, z] as Vec3, yaw: Math.atan2(x, z * 0.6) } }
export const BENCHES = [benchAt(8), benchAt(11), benchAt(1), { ...benchAt(12), taken: true }, { ...benchAt(3), taken: true }, { ...benchAt(17), taken: true }]
const KHOI: Vec3 = [-40, UP, LANE_Z - 1.9], CHA: Vec3 = [30, UP, LANE_Z - 1.9]
export const COUNTERS = { pho: [KHOI[0] + 1.9, UP, KHOI[2] - 0.2] as Vec3, cha: [CHA[0] + 1.9, UP, CHA[2] - 0.2] as Vec3 }
export const TABLES: Table[] = [
  { at: KHOI, foodId: 'pho-bo', view: Math.PI + 0.5, chairs: '#2d63a8' }, { at: [KHOI[0] - 2.7, UP, KHOI[2]], chairs: '#c23a2c' }, { at: [KHOI[0] - 5.2, UP, KHOI[2] + 0.1], chairs: '#2d63a8' },
  { at: CHA, foodId: 'bun-cha', view: Math.PI + 0.5, chairs: '#c23a2c' }, { at: [CHA[0] - 2.7, UP, CHA[2]], chairs: '#2f7d55' }, { at: [CHA[0] - 5.2, UP, CHA[2] + 0.1], chairs: '#c23a2c' },
]
export const TEA: Vec3 = [-57.4, Y, 46], EGG: Vec3 = [-20, UP, LANE_Z - 2.4]
export const INK: Vec3 = [LX + 14, Y, 67]
const cart = (at: Vec3, meat: boolean): BufferGeometry[] => move([box(1.5, 0.85, 0.65, '#a9b0b2', { at: [0, 0.45, 0], surface: 'steel' }), box(1.6, 0.05, 0.75, '#c4cacb', { at: [0, 0.9, 0], surface: 'steel' }), ...(meat ? [box(0.7, 0.16, 0.4, '#2c2f31', { at: [-0.3, 1, 0] }), box(0.62, 0.02, 0.33, '#ff6a2a', { at: [-0.3, 1.09, 0], surface: 'lamp' }), ...range(8, (i) => box(0.06, 0.04, 0.24, i % 2 ? '#8f4a28' : '#b0683a', { at: [-0.58 + i * 0.08, 1.13, 0] }))] : [box(0.02, 0.02, 0.02, '#c4cacb', { at: [0, 0.95, 0] })])], { at })
const pot = (at: Vec3) => move([box(0.62, 0.55, 0.62, '#b9c0c2', { at: [0, 1.18, 0], surface: 'steel' }), box(0.5, 0.02, 0.5, '#b8773a', { at: [0, 1.46, 0], surface: 'broth' })], { at })

const solids = [...slopes(BRIDGE, 2.5), ...[-1, 1].flatMap((k) => slopes(BRIDGE.map(([x, y, z]): Vec3 => [x + 0.084 * k * 1.3, y + 1, z + k * 1.36]), 0.14).map((block): Block => ({ ...block, size: [block.size[0], 1.6, 0.14] })))]
/** The kerb along the lake, which hangs over the water. */
const brink = (() => { const points = ringAround(-0.1, 96); return points.map((from, i): Block => { const to = points[(i + 1) % points.length]!; return wall([(from[0] + to[0]) / 2, Y - 2.6, (from[2] + to[2]) / 2], [Math.hypot(to[0] - from[0], to[2] - from[2]) + 0.1, 2.7, 0.7], Math.atan2(from[2] - to[2], to[0] - from[0])) }) })()
export const BLOCKS: Block[] = [
  ...brink,
  ...ROWS.flatMap(rowBlocks), ...skylineBlocks(FAR.filter(({ at }) => Math.hypot(at[0], at[2]) < 330)), ...solids,
  // Ngọc Sơn: temple, pavilion, gate
  solid([TEMPLE[0], Y - 0.3, TEMPLE[2]], [10.6, 0.95, 8.6], STONE, { hidden: true }), ...slopes([[TEMPLE[0], Y, TEMPLE[2] + 6], [TEMPLE[0], Y + 0.62, TEMPLE[2] + 4.2]], 8), wall([TEMPLE[0], Y, TEMPLE[2] - 1.2], [9, 4, 4.4]), solid([WAVES[0], Y - 0.3, WAVES[2]], [5.4, 0.95, 5.4], STONE, { hidden: true }), ...slopes([[WAVES[0], Y, WAVES[2] - 4.4], [WAVES[0], Y + 0.6, WAVES[2] - 2.7]], 3),
  ...gateLegs(4.6, [8.6, Y, -61], { turn: Math.PI / 2, deep: 1.4, high: 3.6 }), post(PEN, 7, 9), ...[-3, 3].map((z) => wall([52, Y, -58 + z], [1, 4.4, 1])),
  // The Temple of Literature
  ...WALLS.map(({ at, size }) => solid(at, size, '#a98a6a', { surface: 'brick' })), ...gateLegs(10.6, [LX, Y, south - 1]),
  ...[-2.6, 2.6].flatMap((a) => [-2.6, 2.6].map((b) => wall([LX + a, Y, PAVILION[2] + b], [1.3, 5, 1.3]))), solid([LX, Y - 0.3, PAVILION[2]], [8.4, 0.8, 8.4], STONE, { hidden: true }), ...slopes([[LX, Y, PAVILION[2] + 5.6], [LX, Y + 0.5, PAVILION[2] + 4.1]], 5), ...slopes([[LX, Y, PAVILION[2] - 5.6], [LX, Y + 0.5, PAVILION[2] - 4.1]], 5),
  ...[-1, 1].flatMap((side) => [0, 1].map((k) => wall([LX + side * (15.4 + k * 6.6), Y, 0], [2.4, 2, 24]))), ...[[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, b]) => wall([LX + a! * (WELL.half + 0.5), Y, WELL.z + b! * (WELL.half + 0.5)], [a ? 0.3 : WELL.half * 2 + 1.2, 0.95, a ? WELL.half * 2 + 1.2 : 0.3])),
  ...gateLegs(9.4, [LX, Y, -18]), solid([HALL[0], Y - 0.3, HALL[2]], [27.6, 1.1, 12.6], STONE, { hidden: true }), ...slopes([[LX, Y, HALL[2] + 8.6], [LX, Y + 0.8, HALL[2] + 6.2]], 25), wall([HALL[0], Y, HALL[2] - 1.7], [26, 5, 7]),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), wall([COUNTERS.pho[0], Y, COUNTERS.pho[2] - 0.5], [1.6, 1, 0.8]), wall([COUNTERS.cha[0], Y, COUNTERS.cha[2] - 0.5], [1.6, 1, 0.8]), wall(TEA, [1, 0.5, 0.7]), wall([INK[0], Y, INK[2]], [1.4, 0.5, 0.6]),
]

const kerb = () => { const points = closed(ringAround(-0.1, 96)); return [ribbon(points, 0.6, '#9c9484', 'stone', 0.1), ribbon(points.map(([x, , z]): Vec3 => [x, Y - 0.1, z]), 0.75, '#8a8272', 'stone', 0)] }
const shoreWall = () => { const points = closed(ringAround(-0.35, 96)); return points.slice(1).map((to, i) => { const from = points[i]!; return box(Math.hypot(to[0] - from[0], to[2] - from[2]) + 0.12, 2.4, 0.3, '#8f8674', { at: [(from[0] + to[0]) / 2, Y - 1.13, (from[2] + to[2]) / 2], turn: [0, Math.atan2(from[2] - to[2], to[0] - from[0]), 0], surface: 'stone' }) }) }
const marks = () => { const line = closed(bend(LOOP, 3, true)); return line.slice(0, -1).filter((_, i) => i % 3 === 0).map((from, k) => { const to = line[k * 3 + 1]!; return box(1.9, 0.012, 0.13, '#e8e4d6', { at: [(from[0] + to[0]) / 2, Y + 0.05, (from[2] + to[2]) / 2], turn: [0, Math.atan2(from[2] - to[2], to[0] - from[0]), 0] }) }) }
const flat = (x: number, z: number, w: number, d: number, color = PAVING, up = 0.03) => box(w, 0.05, d, color, { at: [x, Y + up - 0.025, z], surface: 'tiles' })
const stripes = (x: number, z: number, along: boolean) => range(8, (i) => box(along ? 0.55 : 3.2, 0.014, along ? 3.2 : 0.55, '#e8e4d6', { at: [x + (along ? (i - 3.5) * 1.15 : 0), Y + 0.052, z + (along ? 0 : (i - 3.5) * 1.15)] }))

const LAMPS_LAKE = ringAround(8.2, 22), STREET_LAMPS: Vec3[] = [...range(9, (i): Vec3 => [-76 + i * 19, Y, LANE_Z + 2.6]), ...range(5, (i): Vec3 => [-100 - i * 18, Y, WEST_Z - 3.8]), [LX - 7, Y, 54], [LX + 7, Y, 54], [LX - 7, Y, 32], [LX + 7, Y, 32], [LX - 9, Y, -26], [LX + 9, Y, -26], [2, Y, -138], [8, Y, -57]]
export const SCENERY: Part[] = [
  part('turtle tower', false, 420, () => move(turtleTower(), { at: [TURTLE.x, Y - 0.1, TURTLE.z], turn: [0, 0.12, 0] })), part('bridge', false, 320, redBridge), part('pen tower', false, 360, () => move(penTower(), { at: PEN })),
  part('jade temple', false, 320, () => [...move(hall(9, 7, { base: 0.62, high: 2.9, bays: 3, porch: 1.8, roof: 2.8 }), { at: [TEMPLE[0], Y, TEMPLE[2]] }), ...move(twoRoofs(4), { at: [WAVES[0], Y, WAVES[2]] }), ...move(threeGates(4.6, 3.6, { wall: '#d9c9a0' }), { at: [8.6, Y, -61], turn: [0, Math.PI / 2, 0], scale: [1, 1, 0.7] }), ...burner([TEMPLE[0], Y, TEMPLE[2] + 7.2]), ...[-3, 3].flatMap((z) => [box(0.9, 4.2, 0.9, LIME, { at: [52, Y + 2.1, -58 + z], surface: 'plaster' }), box(1.15, 0.24, 1.15, '#cfc2a4', { at: [52, Y + 4.25, -58 + z] }), box(0.5, 2.6, 0.04, '#b3261e', { at: [52.47, Y + 2.2, -58 + z], turn: [0, Math.PI / 2, 0] })])]),
  part('shore', false, 460, () => [...kerb(), ...shoreWall(), ribbon(closed(ringAround(5.2, 96)), 4.2, PAVING, 'tiles', 0.03)]),
  part('road', false, 460, () => [ribbon(closed(bend(LOOP, 3, true)), ROAD.half * 2, ASPHALT, 'asphalt', 0.0), ...marks(), flat(0, LANE_Z, 170, 7.2, '#8f887c'), flat(LANE_X, -139.6, 8, 24, '#8f887c', 0.028), flat(-139, WEST_Z, 90, 9, '#8f887c'), flat(-88, WEST_Z, 14, 7, '#8f887c', 0.026), flat(0, -129.3, 156, 4, PAVING), flat(0, 129.3, 156, 4, PAVING), flat(81.3, 0, 4, 254, PAVING, 0.027), flat(-81.3, 0, 4, 254, PAVING, 0.027), flat(60, -58, 20, 6, PAVING, 0.034), flat(-63, 46, 13, 9, PAVING, 0.034), ...stripes(LANE_X, -122, true), ...stripes(74, -58, false), ...stripes(-74, 46, false), ...stripes(-74, WEST_Z, false)]),
  part('literature', false, 420, () => [...move(threeGates(10.6, 5.4, { wall: '#cbb88c' }), { at: [LX, Y, south - 1] }), ...move(constellationPavilion(), { at: PAVILION }), ...move(threeGates(9.4, 4.4, { wall: '#c9b48a' }), { at: [LX, Y, -18] }), ...move(hall(26, 11, { base: 0.8, high: 3.6, bays: 9, porch: 2.4, roof: 4.6 }), { at: HALL }), ...WALLS.map(({ at: [x, y, z], size: [w, h, d] }) => box(w + 0.25, 0.18, d + 0.25, '#8f4a35', { at: [x, y + h + 0.06, z], surface: 'roof' })), ...WALLS.map(({ at: [x, y, z], size: [w, h, d] }) => box(w, h, d, '#a98a6a', { at: [x, y + h / 2, z], surface: 'brick' })), flat(LX, 42, 5.4, 34), flat(LX, 0, 60, 34, '#a4684c'), flat(LX, -34, 9, 28), flat(LX, -36, 50, 9, '#a4684c', 0.034), ...burner([LX, Y, -36])]),
  part('stones', false, 150, () => stones.flatMap(({ at, turn }, i) => move(stele(i), { at, turn: [0, turn, 0] }))), part('stone houses', false, 300, () => [-1, 1].flatMap((side) => [0, 1].flatMap((k) => move(steleHouse(24.4), { at: [LX + side * (15.4 + k * 6.6), Y, 0] })))),
  part('well', false, 200, () => { const h = WELL.half + 0.5; return [...[[-h, -h, h, -h], [h, -h, h, h], [h, h, -h, h], [-h, h, -h, -h]].flatMap(([a, b, c, d]) => railing([LX + a!, Y, b!], [LX + c!, Y, d!], '#a59c8a', 1.5)), ...[[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, b]) => box(a ? 0.4 : h * 2, 2.6, a ? h * 2 : 0.4, '#9a7a5c', { at: [LX + a! * (h - 0.35), Y - 1.25, b! * (h - 0.35)], surface: 'brick' }))] }),
  ...OLD_QUARTER.map((houses, i) => part(`old quarter ${i}`, false, 130, () => drawRow(houses), () => drawRow(houses, true))), ...AROUND.map((houses, i) => part(`street ${i}`, i > 1, 120, () => drawRow(houses), () => drawRow(houses, true))),
  part('town', true, 9999, () => drawSkyline(FAR)),
  part('lamps', false, 180, () => [...LAMPS_LAKE, ...STREET_LAMPS].flatMap(oldLamp)), part('cables', true, 160, () => [...cables(range(8, (i): Vec3 => [-80 + i * 22, Y, LANE_Z - 3.1])), ...cables(range(9, (i): Vec3 => [80.4, Y, -112 + i * 27]))]),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('tables', true, 80, () => TABLES.flatMap(({ at }) => table(at))),
  part('sellers', true, 110, () => [...teaStall(TEA, 0.3), ...teaStall([EGG[0], EGG[1], EGG[2]], 0), ...cart([COUNTERS.pho[0], UP, COUNTERS.pho[2] - 0.5], false), ...pot([COUNTERS.pho[0] - 0.4, UP - 0.02, COUNTERS.pho[2] - 0.5]), ...cart([COUNTERS.cha[0], UP, COUNTERS.cha[2] - 0.5], true), ...flowerBike([-58, Y, 30], 0.6, 3), ...flowerBike([10, UP, LANE_Z + 1.6], 1.5, 8), ...flowerBike([-66, Y, -40], 2.8, 5), ...range(4, (i) => cyclo([66.4, Y, -84 + i * 2.2], Math.PI / 2 + 0.1, i % 2 ? '#2f5d8a' : '#a8322a')).flat()]),
  part('calligrapher', false, 90, () => calligraphy(INK, Math.PI)),
]
const onStreet = (x: number, z: number) => Math.abs(Math.max(Math.abs(x) - ROAD.x, Math.abs(z) - ROAD.z)) < 6.5
export const TREES: PlantSpot[] = [
  ...lakeRing.map(([x, y, z], i): PlantSpot => ({ at: [x, y - 0.05, z], turn: i * 1.9, scale: 0.95 + chance(i) * 0.4 })).filter(({ at: [x, , z] }) => !(x > 44 && Math.abs(z + 60) < 13) && !(x < 0 && Math.abs(z - 40) < 13)),
  ...range(15, (i): PlantSpot => ({ at: [81.4, Y, -106 + i * 15.4], turn: i * 2.1, scale: 0.85 + chance(i + 40) * 0.25 })), ...range(13, (i): PlantSpot => ({ at: [-81.4, Y, -112 + i * 13.6], turn: i * 1.7, scale: 0.8 + chance(i + 60) * 0.3 })), ...range(10, (i): PlantSpot => ({ at: [-66 + i * 15, Y, 129.6], turn: i * 1.3, scale: 0.85 })),
  ...[[-16, 50], [16, 50], [-16, 34], [16, 34], [-28, 42], [28, 42], [-24, -30], [24, -30], [-33, 8], [33, -8]].map(([x, z], i): PlantSpot => ({ at: [LX + x!, Y, z!], turn: i * 2, scale: 0.95 + chance(i + 80) * 0.3 })), { at: [JADE.x - 11, Y, JADE.z + 2], turn: 1, scale: 0.9 }, { at: [JADE.x + 5, Y, JADE.z - 10.5], turn: 3, scale: 1 }, { at: [JADE.x + 8.5, Y, JADE.z + 8], turn: 2, scale: 0.8 }, { at: [TURTLE.x - 5.2, Y - 0.1, TURTLE.z + 1], turn: 2, scale: 0.42 },
]
export const BUSHES: PlantSpot[] = [...ringAround(12.2, 90).filter(([x, , z], i) => i % 3 && onLawn(x, z)).map((at, i): PlantSpot => ({ at, turn: i * 2.2, scale: 0.55 + chance(i) * 0.25 })), ...range(26, (i): PlantSpot => ({ at: [LX + (i % 2 ? 4.4 : -4.4), Y, 28.5 + Math.floor(i / 2) * 2], turn: i, scale: 0.5 }))]
export const FLOWERS: PlantSpot[] = [...range(20, (i): PlantSpot => ({ at: [-61 + (i % 5) * 0.8, Y, 58 + Math.floor(i / 5) * 0.9], turn: i * 1.7, scale: 0.55 })), ...range(20, (i): PlantSpot => ({ at: [60 + (i % 5) * 0.8, Y, -48 + Math.floor(i / 5) * 0.9], turn: i * 1.7, scale: 0.55 }))]
export const grass = (x: number, z: number) => onLawn(x, z) && noise2(x * 0.2, z * 0.2) > 0.25

const LAMP_TOPS = [...LAMPS_LAKE, ...STREET_LAMPS]
export const LAMPS: Lamp[] = [...LAMP_TOPS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 18 })), ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.4, 0.6), power: 0.5, reach: 9, color: '#ffc27a' }))), { at: [TURTLE.x, 3, TURTLE.z], power: 1.4, reach: 12, color: '#ffd27a' }]
export const GLINTS = [...LAMPS_LAKE.map(([x, y, z]) => ({ at: [x, y + 3.8, z] as Vec3 })), { at: [TURTLE.x, 4, TURTLE.z] as Vec3, paint: [40, 28, 10] as Vec3 }, ...[3, 6, 9, 12].map((i) => ({ at: [BRIDGE[i]![0], BRIDGE[i]![1] + 0.5, BRIDGE[i]![2]] as Vec3, paint: [30, 6, 3] as Vec3 }))]
export const POOLS: Pool[] = [{ at: [TURTLE.x, 5, TURTLE.z + 6], power: 90, reach: 26, color: '#ffd27a' }, { at: [30, 5, -56], power: 70, reach: 34, color: '#ff7a4a' }, { at: [LX, 5.5, 28], power: 40, reach: 22, color: '#ffcf8a' }, { at: [KHOI[0], 4, LANE_Z], power: 34, reach: 26, color: '#ffc27a' }, { at: [CHA[0], 4, LANE_Z], power: 34, reach: 26, color: '#ffc27a' }]
export const LANTERNS = range(7, (i) => lanternString([-66 + i * 22, Y + 5.2, LANE_Z - 3.2], [-60 + i * 22, Y + 5.2, LANE_Z + 3.2], 8)).flat()
export const PARKED: Parked[] = [...parkedAlong([-72, Y + 0.03, -129.2], [-58, Y + 0.03, -129.2], Math.PI, 1), ...parkedAlong([30, Y + 0.03, -129.2], [44, Y + 0.03, -129.2], Math.PI, 2), ...parkedAlong([-81.6, Y + 0.03, 20], [-81.6, Y + 0.03, 30], -Math.PI / 2, 3), ...parkedAlong([81.6, Y + 0.03, 60], [81.6, Y + 0.03, 72], Math.PI / 2, 4), ...parkedAlong([-108, Y + 0.03, WEST_Z + 5.6], [-98, Y + 0.03, WEST_Z + 5.6], Math.PI, 5), ...parkedAlong([52, Y + 0.05, LANE_Z - 2.6], [58, Y + 0.05, LANE_Z - 2.6], 0, 6)]

const DAY = [6, 22] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 1000), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [6, 22], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'swift', at: [0, 22, 10], radius: 40, count: 14 }, { kind: 'egret', at: [-22, 6, 38], radius: 17, count: 5 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-54.7, 1.3, 54.4], 2240),
  ...daily([-0.5, 1.3, -169.3], 2275),
  ...group([-55, Y, 22], 3, 1), ...group([57, UP, -42], 2, 2), ...group([16, UP, LANE_Z + 0.6], 3, 3), ...group([-60, UP, LANE_Z + 0.4], 2, 4), ...group([LX - 4, UP, 14.4], 3, 5, [7, 18]), ...group([LX + 10, UP, -38], 2, 6, [7, 18]), ...group([20, UP, 110], 3, 7), ...group([-60, UP, WEST_Z - 60], 2, 8),
  onBench(3, -0.4, 1100, 'look'), onBench(3, 0.4, 1104, 'sit'), onBench(4, 0.1, 1108, 'look'), onBench(5, -0.4, 1112, 'sit'), onBench(5, 0.4, 1115, 'look'),
  { at: [-51.4, UP, 41], yaw: -Math.PI / 2, look: someone(1120, 'woman'), act: 'picture', hours: DAY }, { at: [50, UP, -53], yaw: Math.PI / 2 + 0.3, look: someone(1123, 'man'), act: 'picture', hours: DAY }, { at: [LX + 2.4, UP, 32], yaw: 0, look: someone(1127, 'woman'), act: 'picture', hours: [7, 18] },
  // The calligrapher sits on his mat
  { at: [INK[0] - 1, Y, INK[2] + 1.6], yaw: 0.6, look: someone(1140, 'woman'), act: 'breathe', hours: [7, 18] },
  guest(1, 1, 1150, 'eat', 'pho-bo'), guest(1, -1, 1153, 'eat', 'pho-bo'), guest(2, 1, 1156, 'table', 'pho-bo'), guest(4, 1, 1160, 'eat', 'bun-cha'), guest(4, -1, 1163, 'table', 'bun-cha'), guest(5, -1, 1166, 'eat', 'bun-cha'),
]
const half = pathRing.slice(0, 37), other = [...pathRing.slice(36), pathRing[0]!], raise = (points: Vec3[]) => points.map(([x, , z]): Vec3 => [x, Y + 0.03, z])
export const WALKS: Walk[] = [
  { points: raise(half), count: 14, seed: 1200, hours: [5, 23], wide: 1 }, { points: raise(other), count: 14, seed: 1250, hours: [5, 23], wide: 1 }, { points: [[-80, UP, LANE_Z], [80, UP, LANE_Z]], count: 20, seed: 1300, hours: DAY, wide: 1.1 }, { points: [[LANE_X, UP, LANE_Z + 1], [LANE_X, UP, -130]], count: 4, seed: 1350, hours: DAY }, { points: [[-90, UP, WEST_Z], [-138, UP, WEST_Z], [-178, UP, WEST_Z]], count: 7, seed: 1370, hours: DAY }, { points: [[LX + 1.4, UP, 54], [LX + 1.4, UP, 30]], count: 4, seed: 1390, hours: [7, 18], wide: 0.5 }, { points: [[-79.6, UP, -110], [-79.6, UP, 60]], count: 8, seed: 1400, hours: DAY, wide: 0.4 }, { points: [[79.4, UP, 110], [79.4, UP, -110]], count: 8, seed: 1430, hours: DAY, wide: 0.4 },
]
/** On asphalt, on paving and in the lanes, but not in temples and not on lawns. */
export const canDrive = (x: number, z: number) => !inLiterature(x, z, 1) && offShore(x, z) < -9 && (onStreet(x, z) || Math.abs(z - LANE_Z) < 3.4 || (Math.abs(x - LANE_X) < 3.4 && z < -124) || (Math.abs(z - WEST_Z) < 4.5 && x < -70) || Math.abs(x) > 60)

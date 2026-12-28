import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
import { box, move } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { Lantern } from '@/shared/nature/PaperLanterns'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { lanternString } from '@/shared/nature/lib/strings'
import { basketBoat, bench, stall } from '@/shared/nature/models/beach'
import { BOAT_HALF } from '@/shared/nature/models/boats'
import { chance, infoBoards, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { before, bicycle, cyclo, drawRow, drawSkyline, flowerBike, oldLamp, parkedAlong, row, rowBlocks, skyline, skylineBlocks, teaStall, type Goods, type Placed } from '@/shared/nature/models/street'
import { hall, urn } from '@/shared/nature/models/temple'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { post, ribbon, slopes, solid, steps, stretches, wall } from '../kit/ways'
import { CITY, COVERED, CREEK, floorAt, FOOTBRIDGE, inDelta, ISLET, land, LANES, lawn, MAIN_STREET, NORTH_ROAD, paved, REACH, RIVER } from './land'
import { candleTray, coil, coveredBridge, footbridge, fujianGate, GATE, lanternBench, liftNet, thatchedHut, WALK, well } from './models'

const Y = CITY, UP = Y + 0.05, LOW = ISLET.y + 0.05, STONE = '#a39a88', PAVING = '#a99d89', { height, offShore } = land

// ——— Streets ———
const YELLOW = ['#dba943', '#e2b757', '#d49f3c', '#e6c26c', '#cf983a', '#dcb050', '#e8cf94'], SHUTTERS = ['#5a3a24', '#6a4428', '#3f5a48', '#2f4d52', '#4a2f20'], GOODS: Goods[] = ['silk', 'pots', 'baskets', 'cafe', 'hats', 'silk', 'books']
const old = (x0: number, z0: number, x1: number, z1: number, seed: number, floors: readonly [number, number] = [1, 2]) => row({ from: [x0, z0], to: [x1, z1], y: Y, depth: 9.4, styles: ['old', 'old', 'french', 'old'], floors, walls: YELLOW, shutters: SHUTTERS, tile: '#7a4a38', goods: GOODS, awnings: [null, null, null, '#8a5a34'], width: [4.4, 7.2], seed })
const [LANE, ALLEY] = LANES as [{ x: number; half: number }, { x: number; half: number }], W = LANE.x - LANE.half, E = LANE.x + LANE.half, FRONT = -34, SOUTH = -53.6, NORTH = -60.4
/** Along the river, on both sides of Trần Phú, and across the water in An Hội. */
const TOWN: Placed[][] = [
  old(-66, FRONT, W, FRONT, 1), old(E, FRONT, ALLEY.x - 3, FRONT, 2, [2, 2]), old(ALLEY.x + 3, FRONT, 96, FRONT, 3), old(-190, FRONT, -92, FRONT, 4),
  old(W, SOUTH, -66, SOUTH, 5), old(ALLEY.x - 3, SOUTH, E, SOUTH, 6), old(96, SOUTH, ALLEY.x + 3, SOUTH, 7), old(-92, SOUTH, -190, SOUTH, 8),
  old(-66, NORTH, W, NORTH, 9), old(E, NORTH, 12, NORTH, 10), old(40, NORTH, 57, NORTH, 11), old(67, NORTH, 96, NORTH, 12), old(-190, NORTH, -93, NORTH, 13),
  old(94, 34, E, 34, 14, [1, 3]), old(W, 34, -190, 34, 15, [1, 3]),
]
const newer = (x0: number, z0: number, x1: number, z1: number, seed: number) => row({ from: [x0, z0], to: [x1, z1], y: Y, depth: 11, styles: ['old', 'modern', 'french'], floors: [1, 3], walls: [...YELLOW, '#e4dcc6', '#cfd4cc'], shutters: SHUTTERS, goods: ['cafe', 'fruit', null, 'books', 'flowers'], awnings: [null, '#a83a2e', '#2f6d6a'], width: [5, 8.5], seed })
const BEHIND: Placed[][] = [newer(96, -126, E, -126, 21), newer(W, -126, -72, -126, 22), newer(-88, -126, -190, -126, 23), newer(-190, -139, -40, -139, 24), newer(-40, -139, 96, -139, 25)]
export const ROWS = TOWN
const FAR = skyline({ from: 60, to: 520, y: Y, count: 560, seed: 6, floors: [1, 2], walls: [...YELLOW, '#e4dcc6', '#d9d2c0'], keep: (x, z) => x < 92 && ((z > 58 && z < 420) || z < -164 || (x < -206 && Math.abs(z) > 44)) })
export const ROADS: Road[] = [{ points: [[-196, 1.75, NORTH_ROAD], [196, 1.75, NORTH_ROAD]], bikes: 18, cars: 3, lanes: { bike: 2, car: 1.6 }, pace: 0.7 }]

// ——— Quays and boats ———
const LANDINGS = [{ x: 8, shore: -RIVER, side: -1, y: UP }, { x: -16, shore: -RIVER, side: -1, y: UP }, { x: 24, shore: RIVER, side: 1, y: UP }, { x: ISLET.x, shore: ISLET.z - ISLET.r, side: 1, y: LOW }]
const quay = ({ x, shore, side, y }: (typeof LANDINGS)[number]): Block[] => [solid([x, 0.7, shore - side * 1.9], [8, 0.2, 5.2], '#8a7257'), ...slopes([[x, 0.9, shore + side * 0.2], [x, y, shore + side * 3.6]], 4)]
export const STOPS: Stop[] = [
  { name: t('Bến Bạch Đằng'), berth: [8, -12.4], ashore: { position: [8, 0.92, -17.6], yaw: Math.PI } }, { name: t('Bến rừng dừa'), berth: [ISLET.x, 9.4], ashore: { position: [ISLET.x, 0.92, 14.6], yaw: Math.PI } }, { name: t('Bến An Hội'), berth: [24, 12.4], ashore: { position: [24, 0.92, 17.6], yaw: 0 } },
]
export const WAY: [number, number][] = [[8, -12.4], [34, -11], [70, -8], [104, -7], [136, -10], [160, -8], [171, 0], [163, 8], [ISLET.x, 9.4], [126, 11], [100, 9], [60, 10], [24, 12.4], [4, 11], [-10, 5], [-10, -5], [-2, -11]]
const CORACLE = [1, 1] as const, GHE = [4.4, 1.3] as const
export const FLEET: Vessel[] = [
  ...range(6, (i): Vessel => ({ kind: i % 3 ? 'boat' : 'ghe', x: -42 - i * 6.4 - (i > 3 ? 1 : 0), z: -17 + (i % 2) * 0.5, yaw: (chance(i) - 0.5) * 0.12, half: i % 3 ? BOAT_HALF : GHE })), ...range(4, (i): Vessel => ({ kind: i % 2 ? 'ghe' : 'boat', x: 58 + i * 9.6, z: 17.2, yaw: Math.PI + (chance(i + 5) - 0.5) * 0.1, half: i % 2 ? GHE : BOAT_HALF })), ...range(4, (i): Vessel => ({ kind: 'boat', x: 34 + i * 8.4, z: -17.4, yaw: 0.05, half: BOAT_HALF })),
  { kind: 'boat', x: -62, z: 2, yaw: 0, half: BOAT_HALF, round: { rx: 24, rz: 5, speed: 0.6, start: 0 }, crew: 3 }, { kind: 'boat', x: -62, z: 2, yaw: 0, half: BOAT_HALF, round: { rx: 24, rz: 5, speed: 0.6, start: 3 }, crew: 4 }, { kind: 'boat', x: -140, z: -4, yaw: 0, half: BOAT_HALF, round: { rx: 30, rz: 6, speed: -0.6, start: 1 }, crew: 5 },
  // Baskets among the coconuts, some of them spinning
  { kind: 'coracle', x: 140, z: -25, yaw: 0, half: CORACLE, round: { rx: 2.4, rz: 2.4, speed: 1.9, start: 0 }, crew: 11 }, { kind: 'coracle', x: 149, z: -21, yaw: 0, half: CORACLE, round: { rx: 5, rz: 2, speed: 0.6, start: 2 }, crew: 12 }, { kind: 'coracle', x: 116, z: -23, yaw: 0, half: CORACLE, round: { rx: 5, rz: 3, speed: -0.5, start: 4 }, crew: 13 }, { kind: 'coracle', x: 184, z: -14, yaw: 0, half: CORACLE, round: { rx: 3, rz: 6, speed: 0.5, start: 1 }, crew: 14 },
  ...range(5, (i): Vessel => ({ kind: 'coracle', x: 155.5 + i * 2.3, z: 15.6 + i * i * 0.35, yaw: i * 1.7, half: CORACLE })), { kind: 'coracle', x: 137.6, z: 14.6, yaw: 1, half: CORACLE }, { kind: 'coracle', x: 135, z: 16.4, yaw: 2.4, half: CORACLE },
]

// ——— Things to use ———
export const COUNTERS = { cao: [-42, UP, -27.4] as Vec3, ga: [44, UP, 27.4] as Vec3 }, STALL: Vec3 = [76, Y, -26.6], TRAY: Vec3 = [-18.4, 0.9, -18.6]
/** Where one lets go of a paper lantern. */
export const RELEASE = { stand: [-15, 0.92, -17] as Vec3, water: [-14.6, -14.6] as const }
export const TABLES: Table[] = [
  { at: [-48, UP, -25.6], foodId: 'cao-lau', view: 0.3, chairs: '#8a5a34' }, { at: [-48, UP, -28.8], chairs: '#8a5a34' }, { at: [-53, UP, -26.8], chairs: '#8a5a34' }, { at: [50, UP, 25.6], foodId: 'com-ga', view: Math.PI + 0.3, chairs: '#c23a2c' }, { at: [50, UP, 28.8], chairs: '#c23a2c' }, { at: [55, UP, 26.8], chairs: '#2f7d55' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = { 'chua-cau': { at: [-66, UP, -29], turn: Math.PI / 2 }, 'phuc-kien': { at: [34.6, UP, -64.6], turn: Math.PI }, 'gieng-ba-le': { at: [58.6, UP, -76], turn: Math.PI }, 'den-long': { at: [-6.6, UP, -23.4], turn: 0 }, 'rung-dua': { at: [151.5, LOW, 23], turn: 0 } }
const NORTH_BENCH = Math.PI
export const BENCHES = [{ at: [-24, UP, -22] as Vec3, yaw: NORTH_BENCH }, { at: [20, UP, -22] as Vec3, yaw: NORTH_BENCH, taken: true }, { at: [62, UP, -22] as Vec3, yaw: NORTH_BENCH }, { at: [6, UP, 22] as Vec3, yaw: 0 }, { at: [-50, UP, 22] as Vec3, yaw: 0, taken: true }, { at: [138.6, LOW, 22.4] as Vec3, yaw: 0 }]

// ——— What one bumps into ———
export const ASSEMBLY: Vec3 = [26, Y, -102], ENTRY: Vec3 = [26, Y, -80], WELL: Vec3 = [62, Y, -83], HUTS: { at: Vec3; turn: number }[] = [{ at: [152, ISLET.y, 38], turn: 0 }, { at: [138, ISLET.y, 34], turn: 0.5 }]
const HALL = { w: 19, d: 12, base: 0.7 }
interface Stretch { at: Vec3; size: Vec3 }
const between = (x0: number, z0: number, x1: number, z1: number, high: number): Stretch => ({ at: [(x0 + x1) / 2, Y, (z0 + z1) / 2], size: [Math.abs(x1 - x0) + 0.4, high, Math.abs(z1 - z0) + 0.4] })
const WALLS: Stretch[] = [between(12.4, -61, 12.4, -112, 2.6), between(39.6, -61, 39.6, -112, 2.6), between(12.4, -112, 39.6, -112, 2.6), between(12.4, -61, 21, -61, 2), between(31, -61, 39.6, -61, 2), between(12.4, -80, 15.6, -80, 3), between(36.4, -80, 39.6, -80, 3), between(57.2, -70, 57.2, -92, 2.2), between(66.8, -70, 66.8, -92, 2.2), between(57.2, -92, 66.8, -92, 2.2)]
/** The way over the Japanese bridge. */
export const CROSSING: Vec3[] = [-12.4, -REACH, -6.4, -3.2, 0, 3.2, 6.4, REACH, 12.4].map((x): Vec3 => [COVERED[0] + x, Math.abs(x) > REACH - 0.1 ? UP + (Math.abs(x) > 12 ? 0 : 0.08) : floorAt(x), COVERED[2]])
const piers = [-1, 1].flatMap((k) => [-GATE.w * 0.429, -GATE.w * 0.151].map((x) => ({ x: ENTRY[0] + k * x * GATE.scale, w: 1.7 * GATE.scale })))
export const BLOCKS: Block[] = [
  // The kerbs along the creek
  ...[-85.2, -74.8].map((x) => wall([x, Y - 3, -90], [0.8, 3.02, 52])),
  ...[...TOWN, ...BEHIND].flatMap(rowBlocks), ...skylineBlocks(FAR.filter(({ at }) => Math.hypot(at[0], at[2]) < 330)), ...LANDINGS.flatMap(quay),
  ...slopes(CROSSING, WALK * 2 + 0.6), ...[-1.98, 1.98].map((z) => wall([COVERED[0], Y, COVERED[2] + z], [REACH * 2, 2.6, 0.2])), ...[-1, 1].flatMap((k) => [-2, 2].map((z) => wall([COVERED[0] + k * (REACH + 0.05), Y, COVERED[2] + z], [0.5, 3, 1.5]))), wall([COVERED[0], -1, COVERED[2] - 4.7], [6, 8, 4.9]),
  ...slopes(FOOTBRIDGE, 5), ...[-1, 1].flatMap((k) => slopes(FOOTBRIDGE.map(([x, y, z]): Vec3 => [x + k * 2.45, y + 1.1, z]), 0.16).map((block): Block => ({ ...block, size: [block.size[0], 2.2, 0.16] }))), ...[-8, 8].map((z) => wall([-30, -1.9, z], [4, 5, 1.2])),
  ...WALLS.map(({ at, size }) => wall(at, size)), ...piers.map(({ x, w }) => wall([x, Y, ENTRY[2]], [w, 7, 2.6])), ...[-1, 1].map((k) => wall([ENTRY[0] + k * 9.1, Y, ENTRY[2] + 0.45], [2.8, 5, 1.2])), solid([ASSEMBLY[0], Y - 0.3, ASSEMBLY[2]], [HALL.w + 1.6, HALL.base + 0.3, HALL.d + 1.6], STONE, { hidden: true }), ...slopes([[ASSEMBLY[0], Y, ASSEMBLY[2] + HALL.d / 2 + 2.4], [ASSEMBLY[0], Y + HALL.base, ASSEMBLY[2] + HALL.d / 2 + 0.7]], 8), wall([ASSEMBLY[0], Y, ASSEMBLY[2] - 1.8], [HALL.w, 5, HALL.d - 3.6]), post([ENTRY[0], Y, -88.6], 1.5, 1.4),
  wall(WELL, [2, 0.8, 2]), wall([-3.4, Y, -27.6], [1.9, 0.68, 0.8]), wall(TRAY, [0.9, 0.6, 0.6]), ...HUTS.flatMap(({ at: [x, y, z], turn }) => range(4, (i) => range(2, (k) => { const a = -3.5 + (i * 7) / 3, b = k ? 2.3 : -2.3; return post([x + a * Math.cos(turn) + b * Math.sin(turn), y, z - a * Math.sin(turn) + b * Math.cos(turn)], 0.34, 2.6) })).flat()), ...HUTS.map(({ at: [x, y, z], turn }): Block => ({ ...solid([x, y - 0.2, z], [8.6, 0.42, 6.2], STONE, { hidden: true }), rotation: [0, turn, 0] })),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), ...Object.values(COUNTERS).map(([x, , z]) => wall([x, Y, z], [1.6, 1, 0.8])), wall(STALL, [2.8, 2.6, 1.1]),
]

// ——— What one sees ———
const flat = (x0: number, x1: number, z0: number, z1: number, color = PAVING, up = 0.03) => box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, Y + up - 0.025, (z0 + z1) / 2], surface: 'tiles' })
const bank = (x0: number, x1: number, side: 1 | -1) => [box(x1 - x0, 1.8, 0.8, '#8f8674', { at: [(x0 + x1) / 2, Y - 2.08, side * (RIVER + 0.7)], surface: 'stone' }), ...stretches(x0, x1, stopsAt(side)).map(([a, b]) => box(b - a, 1.2, 0.8, '#8f8674', { at: [(a + b) / 2, Y - 0.58, side * (RIVER + 0.7)], surface: 'stone' }))]
const stopsAt = (side: 1 | -1) => LANDINGS.filter((landing) => landing.shore === side * RIVER).map(({ x }) => x)
/** The quay, open where steps lead down to the boats. */
const front = (x0: number, x1: number, side: 1 | -1) => { const [near, mid, far] = [21, RIVER + 3.6, 34.4], strip = (a: number, b: number, from: number, to: number) => (side > 0 ? flat(a, b, from, to) : flat(a, b, -to, -from)); return [strip(x0, x1, mid, far), ...stretches(x0, x1, stopsAt(side)).map(([a, b]) => strip(a, b, near, mid))] }
const kitchen = ([x, , z]: Vec3, color: string) => [box(1.6, 0.86, 0.75, '#7a4f32', { at: [x, Y + 0.45, z], surface: 'planks' }), box(1.7, 0.05, 0.85, '#c4cacb', { at: [x, Y + 0.9, z], surface: 'steel' }), box(0.55, 0.45, 0.55, '#b9c0c2', { at: [x - 0.45, Y + 1.13, z], surface: 'steel' }), box(0.46, 0.02, 0.46, color, { at: [x - 0.45, Y + 1.36, z], surface: 'broth' }), ...range(5, (i) => box(0.16, 0.07, 0.16, '#f3f0e8', { at: [x + 0.4, Y + 0.96 + i * 0.05, z - 0.1] }))]
const nearQuay = (x: number, z: number) => LANDINGS.some((quayAt) => Math.sign(quayAt.shore) === Math.sign(z) && Math.abs(quayAt.x - x) < 5.5) || Math.abs(x + 30) < 5 || (z < 0 && Math.abs(x - CREEK.x) < 9)
const LAMP_POSTS: Vec3[] = [...range(17, (i): Vec3 => [-186 + i * 17, Y, -21.4]), ...range(17, (i): Vec3 => [-180 + i * 17, Y, 21.4])].filter(([x, , z]) => !nearQuay(x, z)).concat([[-35, Y, -66], [-25, Y, -84], [-35, Y, -102], [18, Y, -68], [34, Y, -90], [66, Y, -74]])
export const SCENERY: Part[] = [
  part('covered bridge', false, 420, () => move(coveredBridge(), { at: COVERED })), part('footbridge', true, 420, footbridge),
  part('assembly hall', false, 360, () => [...move(fujianGate(), { at: ENTRY }), ...move(hall(HALL.w, HALL.d, { base: HALL.base, high: 4, bays: 5, porch: 3.4, roof: 4.8, tile: '#4f8a5c', wall: '#d9a07f' }), { at: ASSEMBLY }), ...WALLS.flatMap(({ at: [x, y, z], size: [w, h, d] }) => [box(w, h, d, '#d8b06a', { at: [x, y + h / 2, z], surface: 'plaster' }), box(w + 0.16, 0.16, d + 0.16, '#8a5a44', { at: [x, y + h + 0.06, z], surface: 'roof' })]), ...urn([ENTRY[0], Y, -88.6])]),
  part('incense', false, 90, () => range(10, (i) => coil([ASSEMBLY[0] - 7.6 + (i % 5) * 3.8, Y + HALL.base + 3.1, ASSEMBLY[2] + 5 - Math.floor(i / 5) * 1.5])).flat()), part('well', false, 150, () => well(WELL)),
  part('ground', false, 520, () => [...bank(-100, -85, -1), ...bank(-75, 98, -1), ...bank(-100, 98, 1), ...front(-198, -85.2, -1), ...front(-74.8, 96.6, -1), ...front(-198, 96.6, 1), flat(-198, -88, -60.8, -53.2, '#958b7b'), flat(-72, 96.6, -60.8, -53.2, '#958b7b'), flat(W, E, -125.4, -60.6, '#958b7b', 0.028), flat(W, E, -53.4, -34, '#958b7b', 0.028), flat(ALLEY.x - 3, ALLEY.x + 3, -53.4, -34, '#958b7b', 0.028), flat(12.6, 39.4, -111.8, -60.8, '#a8876a', 0.031), flat(57.4, 66.6, -91.8, -60.8, '#a8876a', 0.031), ribbon([[-198, 1.7, NORTH_ROAD], [0, 1.7, NORTH_ROAD], [198, 1.7, NORTH_ROAD]], 8.6, '#4c4e50', 'asphalt', 0.03), ...[[-85.2, -34], [-74.8, -34]].map(([x]) => box(0.7, 3, 36, '#8f8674', { at: [x!, Y - 1.48, -36], surface: 'stone' })), ...[-85.2, -74.8].map((x) => box(0.7, 3, 52, '#8f8674', { at: [x, Y - 1.48, -90], surface: 'stone' }))]),
  part('quays', true, 220, () => LANDINGS.flatMap(({ x, shore, side: k, y }) => [box(8, 0.2, 5.2, '#8a7257', { at: [x, 0.8, shore - k * 1.9], surface: 'planks' }), ...[-3.6, 3.6].flatMap((dx) => [-4.1, 0].map((dz) => box(0.24, 2.6, 0.24, '#5d4a38', { at: [x + dx, 0, shore + k * dz], surface: 'planks' }))), ...steps([[x, 0.9, shore + k * 0.4], [x, y, shore + k * 3.6]], 3.8, STONE)])),
  ...TOWN.map((houses, i) => part(`town ${i}`, false, 80, () => drawRow(houses), () => drawRow(houses, true))), ...BEHIND.map((houses, i) => part(`behind ${i}`, true, 90, () => drawRow(houses), () => drawRow(houses, true))), part('roofs', true, 9999, () => drawSkyline(FAR)),
  part('kitchens', true, 100, () => [...kitchen(COUNTERS.cao, '#7a4520'), ...kitchen(COUNTERS.ga, '#d8b45c'), ...stall(STALL, '#b0662f', 'fruit'), ...range(3, (i) => cyclo([86, Y, -31 + i * 2.4], Math.PI / 2, i % 2 ? '#8a3a2a' : '#2f5d6a')).flat()]), part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))),
  part('makers', true, 90, () => [...lanternBench([-3.4, UP, -27.6], 0), ...candleTray(TRAY), ...teaStall([-60, Y, -31.6], 0.4), ...teaStall([8, Y, 30.4], 2.8), ...flowerBike([14, UP, -31.4], 1.9, 4), ...flowerBike([-54, UP, -55], -1.3, 7), ...flowerBike([-12, UP, 24], 1.2, 9), ...[[-22, -32.8], [40, -32.8], [-46, -54.6], [4, -59], [78, -59]].flatMap(([x, z], i) => move(bicycle(['#2c4a3a', '#7a2f28', '#2f4d6a'][i % 3]), { at: [x!, UP, z!], turn: [0, Math.PI / 2, 0.08] }))]),
  part('huts', true, 220, () => [...HUTS.flatMap(({ at, turn }) => thatchedHut(at, turn)), ...[[131.6, 28], [134, 25.6], [158.6, 27]].flatMap(([x, z]) => basketBoat([x!, ISLET.y + 0.02, z!]))]), part('lift nets', true, 320, () => [[117, 34], [104, -34]].flatMap(([x, z]) => move(liftNet(), { at: [x!, 0, z!] }))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', false, 170, () => LAMP_POSTS.flatMap(oldLamp)),
]

const SILKS = ['#e8432f', '#ffb02e', '#ff7a2e', '#f2d13c', '#d63a7a', '#4fae5a', '#8fb8dc', '#fff0d0']
const dyed = (list: Lantern[], seed: number) => list.map((lantern, i): Lantern => ({ ...lantern, color: SILKS[Math.floor(chance(i * 3 + seed) * SILKS.length)]! }))
/** Across the streets, along the river, and in pairs beside the doors. */
export const LANTERNS: Lantern[] = [
  ...range(16, (i) => dyed(lanternString([-62 + i * 10, Y + 4.7, SOUTH], [-59 + i * 10, Y + 4.7, NORTH], 9), i)).flat(), ...range(6, (i) => dyed(lanternString([W, Y + 4.6, -40 - i * 13], [E, Y + 4.6, -42 - i * 13], 7), i + 40)).flat(),
  ...LAMP_POSTS.filter(([x, , z]) => z < 0 && z > -22 && x > -72).flatMap(([x, y, z], i) => dyed(lanternString([x, y + 3.5, z], [x + 4, y + 3.3, FRONT + 0.2], 11), i + 60)), ...LAMP_POSTS.filter(([x, , z]) => z > 0 && x > -72).flatMap(([x, y, z], i) => dyed(lanternString([x, y + 3.5, z], [x + 4, y + 3.3, 33.8], 11), i + 80)),
  ...range(15, (i) => dyed(lanternString([-60 + i * 10.4, Y + 4.9, FRONT + 0.3], [-66 + i * 10.4, Y + 4.1, -22.5], 9), i + 100)).flat().filter(({ position: [x] }) => Math.abs(x + 30) > 5),
  ...range(9, (i): Lantern => { const k = i - 4; return { position: [-30 + (i % 2 ? 2.45 : -2.45), 2.95 + 2.05 * (1 - (k / 4.6) ** 2), k * 4.4], color: SILKS[i % 4]! } }), ...[-1, 1].flatMap((k) => [-6, 0, 6].map((x): Lantern => ({ position: [COVERED[0] + x, floorAt(x) + 2.1, COVERED[2] + k * 1.5], color: '#e8432f' }))),
  ...TOWN.flatMap((houses, r) => houses.filter((_, i) => (i + r) % 3 === 0).flatMap((placed, i) => [-1, 1].map((k): Lantern => ({ position: before(placed, k * placed.look.w * 0.3, 2.45, 0.45), color: SILKS[(i + r) % 3]! })))),
]

const spot = (x: number, z: number, i: number, scale: number): PlantSpot => ({ at: [x, height(x, z) - 0.05, z], turn: i * 1.9, scale: scale * (0.85 + chance(i) * 0.35) })
/** Water coconuts stand where the mud meets the water, and leave the landing free. */
export const NIPAS: PlantSpot[] = range(1500, (i): [number, number, number] => [100 + noise2(i * 1.31, 4) * 104, (noise2(i * 2.17, 8) * 2 - 1) * 98, i]).filter(([x, z]) => { const off = offShore(x, z), home = Math.hypot(x - ISLET.x, z - ISLET.z); return off > -7 && off < 1.6 && inDelta(x, z) && !(home < 25 && z < 31) && !(home < 12.5) }).slice(0, 430).map(([x, z, i]) => ({ at: [x, Math.max(height(x, z), -0.7), z], turn: i * 1.9, scale: 0.7 + chance(i) * 0.4 }))
export const PALMS: PlantSpot[] = [[133, 41], [159, 45], [146, 50], [160, 30], [130, 33], [-104, 21.6], [-140, 21.6], [-172, 21.6]].map(([x, z], i) => spot(x!, z!, i, 0.95))
export const TREES: PlantSpot[] = [...range(26, (i) => spot(-196 + i * 11.6, -84 - chance(i) * 22, i, 1)).filter(({ at: [x, , z] }) => !paved(x, z) && Math.abs(x - CREEK.x) > 9 && Math.abs(x + 30) > 7 && !(x > 9 && x < 43) && !(x > 54 && x < 70)), ...[[18, -70], [34, -72], [17, -94], [35, -94]].map(([x, z], i) => spot(x!, z!, i + 50, 0.7)), ...range(12, (i) => spot(-184 + i * 25, 23.4, i + 70, 0.75)).filter(({ at: [x] }) => !nearQuay(x, 1) && !(x > 40 && x < 60))]
/** Bougainvillea at the corners and over the walls. */
export const FLOWERS: PlantSpot[] = [...range(34, (i) => spot(-188 + i * 8.6, i % 2 ? -33.6 : 33.8, i, 0.55)).filter(({ at: [x] }) => Math.abs(x - CREEK.x) > 8 && Math.abs(x + 30) > 5 && Math.abs(x - 50) > 4), ...[[14, -78], [38, -78], [14, -110], [38, -110], [58.4, -90], [65.6, -90], [-68, -52], [-68, -62], [-92, -52]].map(([x, z], i) => spot(x!, z!, i + 40, 0.75))]
export const BUSHES: PlantSpot[] = [...range(150, (i) => spot(-196 + noise2(i * 3.1, 5) * 292, -72 - noise2(i * 5.7, 9) * 44, i, 0.6)).filter(({ at: [x, , z] }) => lawn(x, z) && offShore(x, z) < -1.4), ...range(26, (i) => { const a = i * 2.4, r = 15 + chance(i) * 3; return spot(ISLET.x + Math.cos(a) * r, ISLET.z + Math.sin(a) * r, i, 0.5) }).filter(({ at: [, , z] }) => z > 30)]
export const grass = (x: number, z: number) => lawn(x, z) && offShore(x, z) < -1.6 && noise2(x * 0.2, z * 0.2) > 0.2 && !HUTS.some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < 5) && !(Math.abs(x - ISLET.x) < 3 && z < 34)

export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 16, power: 0.8, color: '#ffc27a' })), ...range(16, (i): Lamp => ({ at: [-60 + i * 10, Y + 4, MAIN_STREET], reach: 13, power: 0.8, color: '#ffab5c' })), ...range(4, (i): Lamp => ({ at: [COVERED[0] - 6 + i * 4, floorAt(0) + 1.8, COVERED[2]], reach: 8, power: 0.7, color: '#ffb066' })), ...HUTS.map(({ at: [x, y, z] }): Lamp => ({ at: [x, y + 2, z], reach: 11, color: '#ffc27a' })), { at: [ASSEMBLY[0], Y + 4, ASSEMBLY[2] + 6], reach: 16, color: '#ffb066' }, { at: [WELL[0], Y + 3, WELL[2]], reach: 9, power: 0.6, color: '#ffc27a' }, ...TOWN.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.4, 0.6), power: 0.45, reach: 8, color: '#ffb066' })))]
export const POOLS: Pool[] = [{ at: [COVERED[0] + 6, 7, -44], power: 70, reach: 28, color: '#ffb066' }, { at: [-50, 5, MAIN_STREET], power: 46, reach: 26, color: '#ff9a4a' }, { at: [-6, 5, MAIN_STREET], power: 46, reach: 26, color: '#ffb35c' }, { at: [2, 5, -27], power: 46, reach: 26, color: '#ff9a4a' }, { at: [-30, 6, 0], power: 50, reach: 30, color: '#ffab5c' }, { at: [ASSEMBLY[0], 6, -88], power: 50, reach: 26, color: '#ffb066' }]
export const GLINTS = [...LAMP_POSTS.filter(([, , z]) => Math.abs(z) < 22).map(([x, y, z], i) => ({ at: [x, y + 3.2, z] as Vec3, paint: ([[34, 18, 6], [34, 8, 5], [30, 24, 7]] as Vec3[])[i % 3]! })), ...[-6, 0, 6].map((x) => ({ at: [COVERED[0] + x, 4, COVERED[2]] as Vec3, paint: [34, 9, 4] as Vec3 })), ...[-8, 0, 8].map((z) => ({ at: [-30, 5, z] as Vec3, paint: [34, 20, 6] as Vec3 }))]
export const PARKED: Parked[] = [...parkedAlong([-46, Y + 0.05, -127.6], [-36, Y + 0.05, -127.6], 0, 1), ...parkedAlong([40, Y + 0.05, -127.6], [52, Y + 0.05, -127.6], 0, 2)]

// ——— People ———
const DAY = [6, 22.5] as [number, number], VISIT = [7, 18] as [number, number], NIGHT = [17, 23] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 2700), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [6, 22], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'swift', at: [0, 18, -40], radius: 30, count: 14 }, { kind: 'egret', at: [20, 6, 2], radius: 17, count: 7 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([16, 1.73, -25.1], 2520),
  ...group([-20, UP, -29], 3, 1), ...group([32, UP, -26], 2, 2), ...group([-44, UP, MAIN_STREET + 0.6], 3, 3), ...group([20, UP, MAIN_STREET - 0.8], 3, 4), ...group([70, UP, MAIN_STREET], 2, 5), ...group([30, UP, -72], 3, 6, VISIT), ...group([-12, UP, 28.6], 3, 7), ...group([66, UP, 24.4], 2, 8, NIGHT), ...group([133, LOW, 32], 2, 9, VISIT),
  onBench(1, -0.4, 2801, 'look'), onBench(1, 0.4, 2804, 'sit'), onBench(4, 0.1, 2807, 'sit'), { at: [-64, UP, -26], yaw: facing([-64, 0, -26], [-78, 0, -57]), look: someone(2810, 'woman'), act: 'picture', hours: DAY }, { at: [-68, UP, -24], yaw: facing([-68, 0, -24], [-80, 0, -57]), look: someone(2813, 'man'), act: 'picture', hours: NIGHT }, { at: [24, UP, -70], yaw: 0, look: someone(2816, 'woman'), act: 'picture', hours: VISIT },
  { at: [-13.4, 0.92, -17.4], yaw: Math.PI, look: someone(2819, 'woman'), act: 'look', hours: NIGHT }, { at: [-30.9, 3.93, -2], yaw: Math.PI / 2, look: someone(2822, 'man'), act: 'look', hours: DAY }, { at: [-28.6, 3.93, 3], yaw: -Math.PI / 2, look: someone(2825, 'woman'), act: 'picture', hours: DAY }, { at: [63.8, UP, -81.6], yaw: facing([63.8, 0, -81.6], WELL), look: { ...someone(2828, 'man'), hat: true }, act: 'work', hours: VISIT }, { at: [153, LOW + 0.2, 37.4], yaw: 0.4, look: { ...someone(2831, 'woman'), hat: true }, act: 'work', hours: VISIT },
  guest(1, 1, 2840, 'eat', 'cao-lau'), guest(1, -1, 2843, 'eat', 'cao-lau'), guest(2, 1, 2846, 'table', 'cao-lau'), guest(4, 1, 2849, 'eat', 'com-ga'), guest(4, -1, 2852, 'eat', 'com-ga'), guest(5, -1, 2855, 'table', 'com-ga'),
]
export const WALKS: Walk[] = [
  { points: [[-62, UP, -31.6], [94, UP, -31.6]], count: 20, seed: 2900, hours: DAY, wide: 0.4 }, { points: [[-64, UP, MAIN_STREET], [94, UP, MAIN_STREET]], count: 26, seed: 2930, hours: DAY, wide: 1.5 }, { points: [[-66, UP, MAIN_STREET], ...[...CROSSING].reverse(), [-150, UP, MAIN_STREET]], count: 8, seed: 2960, hours: DAY, wide: 0.6 },
  { points: [...FOOTBRIDGE, [-30, UP, 30]], count: 9, seed: 2980, hours: DAY, wide: 1.2 }, { points: [[-150, UP, 31], [90, UP, 31]], count: 20, seed: 3000, hours: DAY, wide: 0.5 }, { points: [[LANE.x, UP, -36], [LANE.x, UP, -122]], count: 8, seed: 3030, hours: DAY, wide: 1.4 }, { points: [[ENTRY[0], UP, -58], [ENTRY[0], UP, -84]], count: 4, seed: 3050, hours: VISIT, wide: 0.4 },
]
export const canDrive = (x: number, z: number) => z < -118 && paved(x, z)

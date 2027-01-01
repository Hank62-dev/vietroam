import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, daily, flyers, someone } from '@/features/locals'
import { box, copies, move, rod } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { KiteSpot } from '@/shared/nature/Kites'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { basketBoat, bench, crate, lampPosts, parasols, stall } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { chamTower, type Tower } from '@/shared/nature/models/cham'
import { table } from '@/shared/nature/models/meal'
import { drawRow, parkedAlong, row, rowBlocks, teaStall, type Goods, type Placed } from '@/shared/nature/models/street'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { post, ribbon, slopes, solid, steps, wall } from '../kit/ways'
import { crestAt, GARDEN, HILL, inCanyon, inDunes, inGarden, land, lawn, middleAt, onHill, onSand, ROAD, sandy, STAIRS, TOWN } from './land'
import { boardHut, earthWall, fishRack, flag, gardenPost, garland, harvest, ledge, needles, netBow, netHeap, upturned } from './models'

const Y = TOWN, UP = Y + 0.05, W = Math.PI / 2, { height, offShore } = land, on = (x: number, z: number): Vec3 => [x, height(x, z), z]

// ——— Streets ———
const WALLS = ['#e8dcc0', '#bcd8d2', '#f0cf86', '#e6b79c', '#cfdcea', '#f2ebdc'], SHUTTERS = ['#2f6d7a', '#6a4428', '#3f7a5c', '#8a5a34'], GOODS: Goods[] = ['fruit', 'cafe', 'hats', 'baskets', 'sacks', 'pots']
const town = (x0: number, x1: number, seed: number) => row({ from: [x0, 14], to: [x1, 14], y: Y, depth: 10, styles: ['modern', 'old', 'modern', 'wood'], floors: [1, 2], walls: WALLS, shutters: SHUTTERS, goods: GOODS, awnings: [null, '#2f7f9a', '#d2603c', '#e0a83a'], width: [4.8, 7.4], seed })
export const ROWS: Placed[][] = [town(-96, -43, 61), town(-30, 8, 64), town(23, 106, 67)]
export const ROADS: Road[] = [{ points: [[-196, UP, ROAD], [110, UP, ROAD]], bikes: 13, cars: 5, buses: 1, lanes: { bike: 3, car: 1.6 }, pace: 0.7 }]
/** Where the road crosses the stream. */
const BRIDGE = { x0: -134, x1: -117.5, z0: 17, z1: 36.6 }

// ——— Boats ———
const TRAWLER = [8.7, 2.5] as const, ROUND = [1.05, 1.05] as const, GHE = [4.6, 1.5] as const
/** The bay in front of the village, full to the brim: coloured boats side by side, and baskets in between that carry people ashore. */
export const FLEET: Vessel[] = [
  ...[[-92, 82, 0.25], [-74, 88, 0.4], [-57, 76, 0.15], [-40, 83, 0.35], [-21, 78, 0.2], [-3, 86, 0.45], [-66, 101, 0.3], [-30, 98, 0.2], [-100, 99, 0.5], [-48, 112, 0.1], [-12, 108, 0.35], [-84, 116, 0.2], [-118, 90, 0.6], [14, 100, 0.3]].map(([x, z, yaw], i): Vessel => ({ kind: (['blue', 'green', 'red'] as const)[i % 3]!, x: x!, z: z!, yaw: yaw!, half: TRAWLER })),
  ...[[-84, 74], [-48, 67], [-30, 69], [-12, 72], [-67, 69], [-48, 95], [-20, 91], [7, 80], [-82, 94], [-39, 66], [-58, 91], [-100, 78]].map(([x, z], i): Vessel => ({ kind: 'coracle', x: x!, z: z!, yaw: i * 1.3, half: ROUND })),
  { kind: 'ghe', x: 74, z: 104, yaw: 0, half: GHE, round: { rx: 26, rz: 9, speed: 1.4, start: 0 } }, { kind: 'coracle', x: -38, z: 72, yaw: 0, half: ROUND, round: { rx: 7, rz: 2.6, speed: 0.6, start: 1 }, crew: 4 }, { kind: 'coracle', x: 34, z: 98, yaw: 0, half: ROUND, round: { rx: 9, rz: 3, speed: 0.7, start: 2 }, crew: 9 },
  { kind: 'red', x: 120, z: 150, yaw: 0, half: TRAWLER, round: { rx: 60, rz: 18, speed: 2.1, start: 3 } },
]

// ——— Things to use ———
export const COUNTERS = { lau: [-74, UP, 34.4] as Vec3, goi: [-57, UP, 34.4] as Vec3, qua: [-42.4, UP, -9.4] as Vec3 }, STALL: Vec3 = [31, height(31, -33), -33]
export const TABLES: Table[] = [
  { at: [-79.6, UP, 34.6], foodId: 'lau-tha', view: 0.4, chairs: '#2f6ea8' }, { at: [-79.6, UP, 38.6], chairs: '#c23a2c' }, { at: [-85, UP, 36.6], chairs: '#2f6ea8' },
  { at: [-62.6, UP, 34.6], foodId: 'goi-ca-mai', view: 0.4, chairs: '#2f7d55' }, { at: [-62.6, UP, 38.6], chairs: '#e0a83a' }, { at: [-68, UP, 36.8], chairs: '#2f7d55' },
  { at: [-47.6, UP, -8.6], foodId: 'thanh-long', view: 0.6, chairs: '#c23a6c' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'doi-cat-bay': { at: on(23, -36), turn: 0 }, 'suoi-tien': { at: [-101.4, UP, 11], turn: -W }, 'lang-chai-mui-ne': { at: [-22, UP, 41.2], turn: 0 }, 'po-sah-inu': { at: [-168.6, UP, 5], turn: 0 }, 'vuon-thanh-long': { at: [-31.6, UP, -8.4], turn: -W },
}
export const BENCHES = [{ at: [-96, UP, 41] as Vec3, yaw: Math.PI }, { at: [-46, UP, 41] as Vec3, yaw: Math.PI, taken: true }, { at: [-2, UP, 41] as Vec3, yaw: Math.PI }, { at: [70, UP, 41] as Vec3, yaw: Math.PI, taken: true }, { at: [-163.4, HILL.top + 0.02, -32] as Vec3, yaw: -W }]
const START_X = [62, 97] as const
/** Where the boards start, on the very edge of the front dune. */
export const STARTS: Vec3[] = START_X.map((x) => onSand(x, crestAt(x) + 2.6))
const HUT = on(38, -41)

// ——— Places for the tasks ———
export const ROPES: Vec3[] = [[20, 57.4], [34, 58.2], [48, 57.6]].map(([x, z]) => onSand(x!, z!))
const ROWS_Z = range(14, (i) => GARDEN.z0 + 2 + i * 3.7), AISLE = -36, HALVES: [number, number][] = [[GARDEN.x0 + 1, AISLE - 2.6], [AISLE + 2.6, GARDEN.x1 - 1]]
const between = (i: number) => (ROWS_Z[i]! + ROWS_Z[i + 1]!) / 2
export const BULBS: Vec3[] = [[-32, 2], [-41, 4], [-29, 6], [-43, 8], [-31, 11]].map(([x, i]) => [x!, UP, between(i!)])
export const LOST_BOARDS: Vec3[] = [[55, -57], [71, -62], [86, -58], [104, -66], [47, -66]].map(([x, z]) => onSand(x!, z!))

// ——— What one bumps into ———
const TOWERS: Tower[] = [{ at: [0, 0, 0], width: 7.4, height: 15, roof: 'storeys' }, { at: [0, 0, 0], width: 4.8, height: 9.4, roof: 'storeys' }, { at: [0, 0, 0], width: 3.2, height: 5, roof: 'waist' }]
const TOWER_SPOTS: Vec3[] = [[-180, HILL.top, -36], [-176.6, HILL.top, -46.4], [-166.6, HILL.top, -43]]
const LAMP_POSTS: Vec3[] = [...range(19, (i): Vec3 => [-186 + i * 16, Y, 32.2]).filter(([x]) => x < BRIDGE.x0 - 1 || x > BRIDGE.x1 + 1), [-33, Y, 3], [12, Y, -6], [20, Y, -24]]
const RACKS: { at: Vec3; turn: number }[] = [[-36, 38.6], [-28.6, 38.4], [-12, 38.8], [6, 38.4]].map(([x, z], i) => ({ at: [x!, UP, z!], turn: 0.06 * Math.sin(i * 3) }))
const ASHORE = [[-88, 51], [-83, 49.6], [-70, 47.4], [-58, 48], [-52, 46.4], [-40, 48.4], [-29, 48.6], [-20, 50.6], [-9, 52.6], [4, 55]].map(([x, z]) => onSand(x!, z!))
const TURNED = [[-78, 47.8], [-64.6, 46], [-46, 46.6], [-34.6, 46.4], [-14.6, 49], [-3, 51.4]].map(([x, z]) => onSand(x!, z!)), HEAPS = [[-75, 50], [-36.6, 50], [-25, 46.8], [22.4, 51], [45, 51.6]].map(([x, z]) => onSand(x!, z!))
const SHADES = range(7, (i) => onSand(58 + i * 7.4, 54 + chance(i) * 2)), BASKETS: Vec3[] = [[-45, UP, -11.2], [-46.1, UP, -11.4], [-40.2, UP, -11.3], [-32.4, UP, -11.4], [-33.6, UP, -14.4]]
/** Every four metres along the stream: where it runs, and which way. */
const BENDS = range(40, (i) => { const z = -171.5 + i * 4, x = middleAt(z), dx = middleAt(z + 2) - middleAt(z - 2); return { x, z, turn: Math.atan2(dx, 4) } })
const rail = (x: number, y: number, z: number, w: number, d: number) => wall([x, y, z], [w, 1, d]), span = BRIDGE.x1 - BRIDGE.x0, over = (BRIDGE.x0 + BRIDGE.x1) / 2
export const BLOCKS: Block[] = [
  ...LAMP_POSTS.map((at) => post(at, 0.24, 4)), ...ROWS.flatMap(rowBlocks),
  solid([over, Y - 0.3, (BRIDGE.z0 + BRIDGE.z1) / 2], [span, 0.3, BRIDGE.z1 - BRIDGE.z0], '#a39a88', { surface: 'concrete' }), rail(over, Y, BRIDGE.z0, span, 0.2), rail(over, Y, BRIDGE.z1, span, 0.2),
  // The walls of the canyon, and the step at its end
  ...BENDS.flatMap(({ x, z, turn }) => [-1, 1].map((k) => wall([x + k * 8.1, -0.5, z], [2, 6, 4.6], turn))), wall([-116, 0, -174.6], [24, 7, 2]),
  ...slopes([[STAIRS.x, Y, STAIRS.z0], [STAIRS.x, HILL.top, STAIRS.z1]], STAIRS.half * 2), ...[-1, 1].flatMap((k) => slopes([[STAIRS.x + k * 2.1, Y + 1.2, STAIRS.z0], [STAIRS.x + k * 2.1, HILL.top + 1.2, STAIRS.z1]], 0.24).map((block): Block => ({ ...block, size: [block.size[0], 2.2, 0.24] }))),
  ...TOWER_SPOTS.map((at, i) => wall(at, [TOWERS[i]!.width * (i < 2 ? 1.12 : 1), 9, TOWERS[i]!.width * (i < 2 ? 1.12 : 1)])), wall([-180 + 5, HILL.top, -36], [4.6, 5, 3.8]), wall([-176.6 + 3.4, HILL.top, -46.4], [3, 4, 2.5]),
  ...ROWS_Z.flatMap((z) => HALVES.map(([a, b]) => wall([(a + b) / 2, Y, z], [b - a + 1, 2.2, 0.9]))),
  ...RACKS.map(({ at, turn }) => wall(at, [5, 1, 1.3], turn)), ...ASHORE.map(([x, y, z]) => post([x, y, z], 2, 0.9)), ...TURNED.map(([x, y, z]) => post([x, y, z], 2, 0.7)), ...HEAPS.map(([x, y, z]) => post([x, y, z], 1.2, 0.5)), ...SHADES.flatMap(([x, y, z]) => [post([x, y, z], 0.16, 2.4), wall([x, y, z + 0.4], [2.8, 0.5, 1.7])]), ...BASKETS.map((at) => post(at, 0.86, 0.5)),
  wall(HUT, [3.4, 2.4, 0.5]), wall([HUT[0] - 0.7, HUT[1], HUT[2] - 0.7], [1.2, 0.5, 0.6]), ...[-1.5, 1.5].map((x) => post([HUT[0] + x, HUT[1], HUT[2] - 1], 0.14, 2.3)), ...STARTS.map(([x, y, z]) => post([x + 2.2, y, z - 1.4], 0.1, 3)),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), ...Object.values(COUNTERS).map((at) => wall(at, [1.7, 1, 0.8])), wall(STALL, [2.8, 2.6, 1.1]),
  ...range(8, (i) => GARDEN.z0 + i * 7.4).flatMap((z) => [GARDEN.x0 - 1, AISLE - 1.7, AISLE + 1.7, GARDEN.x1 + 1].map((x) => post([x, Y, z], 0.1, 3))),
]

// ——— What one sees ———
const flat = (x0: number, x1: number, z0: number, z1: number, color = '#c9b898', up = 0.03) => box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, Y + up - 0.025, (z0 + z1) / 2], surface: 'tiles' })
const kitchen = ([x, y, z]: Vec3, color: string) => [box(1.6, 0.86, 0.75, '#3f7f8a', { at: [x, y + 0.42, z], surface: 'planks' }), box(1.7, 0.05, 0.85, '#c4cacb', { at: [x, y + 0.87, z], surface: 'steel' }), box(0.5, 0.05, 0.4, color, { at: [x - 0.45, y + 0.92, z] }), ...range(5, (i) => box(0.16, 0.07, 0.16, '#f3f0e8', { at: [x + 0.4, y + 0.93 + i * 0.05, z - 0.1] })), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.03, 0.03, 2.4, '#d8d4c8', { at: [x + a * 1.5, y + 1.2, z + b * 1.1] }, 6))), ...[-1, 1].map((k) => box(3.5, 0.03, 1.4, k > 0 ? '#2f7f9a' : '#f0e6d0', { at: [x, y + 2.5, z + k * 0.66], turn: [k * 0.2, 0, 0], surface: 'stripes' }))]
const STEP = '#b98a66', LINES = range(7, (i) => between(i * 2) + 0.6)
export const SCENERY: Part[] = [
  part('ground', false, 520, () => [flat(-198, BRIDGE.x0, 13.6, 18.6), flat(BRIDGE.x1, 111, 13.6, 18.6), flat(-198, BRIDGE.x0, 29.4, 42.6), flat(BRIDGE.x1, 111, 29.4, 42.6), ...[[-198, -132], [-120.6, 111]].map(([a, b]) => box(b! - a!, 0.5, 0.4, '#b0a590', { at: [(a! + b!) / 2, Y - 0.12, 42.7], surface: 'concrete' })), flat(BRIDGE.x0, BRIDGE.x1, 31, BRIDGE.z1, '#c9b898', 0.035), box(span, 0.5, 0.3, '#b0a590', { at: [over, Y - 0.2, BRIDGE.z1], surface: 'concrete' }), box(span, 0.5, 0.3, '#b0a590', { at: [over, Y - 0.2, BRIDGE.z0], surface: 'concrete' }), ...railing([BRIDGE.x0, Y, BRIDGE.z0], [BRIDGE.x1, Y, BRIDGE.z0], '#d8cfb8', 2), ...railing([BRIDGE.x0, Y, BRIDGE.z1], [BRIDGE.x1, Y, BRIDGE.z1], '#d8cfb8', 2)]),
  part('roads', false, 520, () => [ribbon([[-198, Y, ROAD], [0, Y, ROAD], [111, Y, ROAD]], 10.8, '#55565a', 'asphalt', 0.045), ribbon([[AISLE, Y, 14], [AISLE, Y, -14], [AISLE, Y, GARDEN.z0 - 2]], 2.9, '#b08a5e', 'concrete', 0.02, height), ribbon([[15, Y, 14], [15, Y, -8], [20, Y, -26], [34, Y, -36]], 3.2, '#c09a6c', 'concrete', 0.03, height)]),
  ...range(5, (k) => part(`canyon ${k}`, false, 9999, () => { const z0 = -172.4 + k * 32; return [...earthWall(1, z0, z0 + 32.4, 14.5), ...earthWall(-1, z0, z0 + 32.4, 8.4), ...needles(1, z0 + 2, z0 + 31, k * 9), ...needles(-1, z0 + 2, z0 + 31, k * 9 + 50)] })), part('ledge', false, 9999, ledge),
  ...TOWER_SPOTS.map((at, i) => part(`tower ${i}`, false, 9999, () => move(chamTower(TOWERS[i]!), { at, turn: [0, -W, 0] }))), part('stairs', false, 420, () => [...steps([[STAIRS.x, Y, STAIRS.z0], [STAIRS.x, HILL.top, STAIRS.z1]], STAIRS.half * 2, STEP, { rail: '#c9a07c' }), flat(STAIRS.x - 3, STAIRS.x + 3, STAIRS.z0, 14, STEP)]),
  ...ROWS.map((houses, i) => part(`houses ${i}`, i > 0, 95, () => drawRow(houses), () => drawRow(houses, true))),
  part('on the sand', true, 260, () => [...ASHORE.flatMap(basketBoat), ...TURNED.flatMap((at, i) => move(upturned(['#2f7fae', '#d9482c', '#3f8f5c'][i % 3]!), { at, turn: [0, i, 0] })), ...HEAPS.flatMap((at, i) => move(netHeap(i * 2.3), { at })), ...netBow(34, 65.5, 15, 24), ...[[-55, 49.4], [-31.6, 50.6], [-6, 54]].flatMap(([x, z]) => crate(onSand(x!, z!)))]),
  part('racks', false, 130, () => RACKS.flatMap(({ at, turn }, i) => move(fishRack(i * 13), { at, turn: [0, turn, 0] }))), part('shades', true, 180, () => parasols(SHADES)),
  part('boards for sand', true, 260, () => [...move(boardHut(), { at: HUT }), ...STARTS.flatMap(([x, y, z], i) => move(flag(i ? '#2f7fae' : '#d9482c'), { at: [x + 2.2, y, z - 1.4], turn: [0, 0.5, 0] }))]),
  part('garlands', true, 420, () => [...LINES.flatMap((z) => [[GARDEN.x0 - 1, AISLE - 1.7], [AISLE + 1.7, GARDEN.x1 + 1]].flatMap(([a, b]) => garland([a!, Y + 3, z], [b!, Y + 3, z], 5))), ...range(8, (i) => GARDEN.z0 + i * 7.4).flatMap((z) => [GARDEN.x0 - 1, AISLE - 1.7, AISLE + 1.7, GARDEN.x1 + 1].map((x) => gardenPost([x, Y, z]))), ...BASKETS.flatMap((at, i) => harvest(at, i))]),
  part('kitchens', true, 110, () => [...kitchen(COUNTERS.lau, '#e0872c'), ...kitchen(COUNTERS.goi, '#dfe3e0'), ...kitchen(COUNTERS.qua, '#d32e68'), ...stall(STALL, '#d2603c', 'fruit'), ...teaStall([-150, Y, 37], 0.4), ...teaStall([88, Y, 37.4], 0.2)]), part('tables', true, 100, () => TABLES.flatMap(({ at }) => table(at))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('information', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 170, () => lampPosts(LAMP_POSTS)),
  // Footprints of the wind: dry branches that the sand has buried again and again
  part('driftwood', false, 120, () => copies([rod(0.02, 0.05, 1.5, '#8a765c', { at: [0, 0.2, 0], turn: [0.9, 0, 0.3], surface: 'trunk' }, 6), rod(0.012, 0.028, 0.8, '#8a765c', { at: [0.2, 0.42, 0.3], turn: [0.3, 0, -0.8], surface: 'trunk' }, 5)], range(16, (i) => ({ at: on(34 + chance(i) * 150, -56 - chance(i + 20) * 130), turn: [0, i * 2, 0] as Vec3, scale: 0.7 + chance(i) })))),
]

// ——— Plants ———
const spot = (x: number, z: number, i: number, scale: number): PlantSpot => ({ at: [x, height(x, z) - 0.06, z], turn: i * 1.9, scale: scale * (0.85 + chance(i) * 0.35) })
const clear = (x: number, z: number, room: number) => !ROWS.some((houses) => houses.some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < room)) && Math.abs(x - AISLE) > 4.5 && !(x > 9 && x < 40 && z > -44 && z < 14) && !(Math.abs(x + 104) < 9 && z > -24 && z < 14)
/** The rows of dragon fruit: with fruit, and still without. */
export const CACTI: PlantSpot[][] = [0, 1, 2].map((k) => ROWS_Z.flatMap((z, r) => HALVES.flatMap(([a, b], h) => range(Math.floor((b - a) / 2.5) + 1, (i) => ({ i: i + r * 11 + h * 5, x: a + i * 2.5 })).filter(({ i }) => i % 3 === k).map(({ i, x }) => spot(x, z, i, 1)))))
const firm = ({ at: [x, , z] }: PlantSpot) => lawn(x, z) && clear(x, z, 13) && !(onHill(x, z) && (Math.abs(x - STAIRS.x) < 7 || Math.hypot(x - HILL.x, z - HILL.z) < HILL.flat + 3)) && !(x > -104 && x < -96 && z > -4)
export const TREES: PlantSpot[] = range(900, (i) => spot(noise2(i * 1.31, 4) * 396 - 198, -240 + noise2(i * 2.17, 8) * 250, i, 0.72)).filter((one) => firm(one) && one.at[0] < 2).slice(0, 90)
export const PALMS: PlantSpot[] = [...range(46, (i) => spot(-196 + i * 8.6, 44.6 + chance(i) * 3, i, 0.95)).filter(({ at: [x, , z] }) => sandy(x, z) && offShore(x, z) < -5 && (x < -140 || x > 54 || (x > -116 && x < -92)) && !SHADES.some((at) => Math.hypot(at[0] - x, at[2] - z) < 3.4)), ...range(240, (i) => spot(noise2(i * 3.3, 14) * 240 - 198, -200 + noise2(i * 1.7, 18) * 204, i + 60, 0.86)).filter(firm).slice(0, 54)]
export const BUSHES: PlantSpot[] = range(900, (i) => spot(-198 + noise2(i * 3.1, 5) * 396, -240 + noise2(i * 5.7, 9) * 262, i, 0.62)).filter(({ at: [x, , z] }) => (lawn(x, z) || (inDunes(x, z) > 0.1 && inDunes(x, z) < 0.5) || (inCanyon(x, z) && Math.abs(x - middleAt(z)) > 13)) && clear(x, z, 10) && !(onHill(x, z) && Math.abs(x - STAIRS.x) < 4)).slice(0, 300)
export const FLOWERS: PlantSpot[] = range(20, (i) => spot(-190 + i * 15, 42, i, 0.5)).filter(({ at: [x] }) => x < BRIDGE.x0 - 2 || (x > BRIDGE.x1 + 2 && x < 108)).filter(({ at: [x] }) => !BENCHES.some(({ at }) => Math.abs(at[0] - x) < 2) && !Object.values(BOARD_SPOTS).some(({ at }) => Math.abs(at[0] - x) < 2 && at[2] > 30))
export const grass = (x: number, z: number) => lawn(x, z) && !inGarden(x, z) && clear(x, z, 9) && noise2(x * 0.17, z * 0.17) > 0.46 && !(onHill(x, z) && Math.abs(x - STAIRS.x) < 3)

// ——— Light ———
const hanging = LINES.flatMap((z) => [-50, -24].map((x): Vec3 => [x, Y + 2.6, z]))
export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 4.6, z], reach: 17, power: 0.9, color: '#ffc98a' })), ...hanging.map((at): Lamp => ({ at, reach: 14, power: 1.1, color: '#ffb14a' })), { at: [-77, Y + 2.4, 36], reach: 12, power: 0.8, color: '#ffd9a0' }, { at: [-60, Y + 2.4, 36], reach: 12, power: 0.8, color: '#ffd9a0' }, { at: [-172, HILL.top + 3, -38], reach: 16, power: 0.9, color: '#ffb870' }]
export const POOLS: Pool[] = [{ at: [-36, 6, -40], power: 90, reach: 44, color: '#ffb14a' }, { at: [-68, 5, 36], power: 46, reach: 26, color: '#ffd9a0' }, { at: [-172, HILL.top + 4, -36], power: 46, reach: 24, color: '#ffb870' }, { at: [-20, 7, 33], power: 40, reach: 28, color: '#ffc98a' }]
export const GLINTS = [...FLEET.filter(({ kind }) => ['blue', 'green', 'red'].includes(kind)).map(({ x, z }) => ({ at: [x, 3.4, z] as Vec3, paint: [34, 30, 18] as Vec3 })), ...LAMP_POSTS.filter(([, , z], i) => z > 30 && i % 2 === 0).map(([x, y, z]) => ({ at: [x, y + 4.6, z] as Vec3, paint: [30, 18, 8] as Vec3 }))]
export const PARKED: Parked[] = [...parkedAlong([-92, UP, 31.6], [-84, UP, 31.6], 0, 1), ...parkedAlong([-12, UP, 31.6], [-4, UP, 31.6], 0, 2), ...parkedAlong([76, UP, 31.6], [82, UP, 31.6], 0, 3), ...parkedAlong([-164, UP, 16], [-158, UP, 16], 0, 4)]

// ——— People ———
const DAY = [5.5, 21.5] as [number, number], WORK = [5, 17] as [number, number], DUSK = [15.5, 21] as [number, number], DAWN = [4.5, 10] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 7300), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * W, look: { ...someone(seed), hat: false }, act, hours: [6, 21], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
const worker = (at: Vec3, yaw: number, seed: number, kind: 'woman' | 'man', hours = WORK, act: Stander['act'] = 'work'): Stander => ({ at, yaw, look: { ...someone(seed, kind), hat: true }, act, hours })
const child = (at: Vec3, yaw: number, seed: number, act: Stander['act']): Stander => ({ at, yaw, look: { ...someone(seed, 'child'), hat: false }, act, hours: [7, 18] })
export const BIRDS: Flock[] = [{ kind: 'swift', at: [-120, 16, -90], radius: 26, count: 8 }, { kind: 'raptor', at: [90, 46, -120], radius: 40, count: 2 }]
export const KITES: KiteSpot[] = [{ at: onSand(84, 48), wind: 1.1 }, { at: onSand(100, 50), wind: 1.2 }]
const S = (x: number, z: number) => onSand(x, z)
export const STANDERS: Stander[] = [
  ...daily([18, UP + 0.02, 38], 7440), ...flyers(KITES, 7408),
  // At both ropes of the net, leaning back together
  ...[-0.9, 0.9].flatMap((aside, k) => [0, 1].map((i) => worker(S(20 + aside, 54.4 - i * 2.2), Math.PI, 7420 + k * 5 + i * 3, (i + k) % 2 ? 'woman' : 'man', DAWN))), ...[-0.9, 0.9].flatMap((aside, k) => [0, 1].map((i) => worker(S(48 + aside, 54.6 - i * 2.2), Math.PI, 7450 + k * 5 + i * 3, (i + k) % 2 ? 'man' : 'woman', DAWN))),
  worker([-35, UP, 37.3], Math.PI, 7470, 'woman'), worker([-29.6, UP, 37.1], Math.PI, 7473, 'woman'), worker([-12.6, UP, 37.5], Math.PI, 7476, 'woman'), worker(S(-41.8, 49.6), -1.4, 7479, 'man', WORK, 'crouch'), worker(S(-25.8, 48.6), 0.6, 7482, 'woman', WORK, 'crouch'), worker(S(-71.8, 49.4), 1, 7485, 'man', WORK, 'crouch'), worker(S(-60, 50), 2, 7488, 'man'),
  worker([-45, UP, between(1) + 0.3], 0, 7491, 'woman'), worker([-26, UP, between(5) + 0.3], 0, 7494, 'man'), worker([-52, UP, between(9) + 0.3], Math.PI, 7497, 'woman'),
  ...group([-14, UP, 35], 3, 1), ...group([62, UP, 36.6], 3, 2, DUSK), ...group([-106, UP, 37], 2, 3), ...group([24, height(24, -28) + 0.02, -28], 3, 4), ...group([-171, HILL.top + 0.02, -28], 2, 5, DUSK), ...group([-130, UP, 33.4], 2, 6),
  { at: S(80, crestAt(80) - 1), yaw: 2.6, look: someone(7510, 'woman'), act: 'picture', hours: DAY }, { at: S(112, crestAt(112)), yaw: -1.4, look: someone(7513, 'man'), act: 'picture', hours: [5, 9] }, child(S(57, -61), Math.PI, 7516, 'hail'), child(S(66, -50), 0, 7519, 'hail'), child(S(91, -52), 0.3, 7522, 'crouch'),
  { at: S(middleAt(-58) + 3.6, -58), yaw: 1.4, look: someone(7525, 'woman'), act: 'picture', hours: [7, 17] }, { at: S(middleAt(-120) - 3.4, -120), yaw: 2.6, look: someone(7528, 'man'), act: 'picture', hours: [7, 17] }, child(S(middleAt(-30) + 3.2, -30), 0.8, 7531, 'crouch'),
  onBench(1, -0.4, 7540, 'look'), onBench(1, 0.4, 7543, 'sit'), onBench(3, 0, 7546, 'sit'), { at: [-171.4, HILL.top + 0.02, -40], yaw: W, look: someone(7549, 'woman'), act: 'picture', hours: DAY },
  guest(1, 1, 7550, 'eat', 'lau-tha'), guest(1, -1, 7553, 'table', 'lau-tha'), guest(2, 1, 7556, 'eat', 'lau-tha'), guest(4, 1, 7559, 'eat', 'goi-ca-mai'), guest(5, -1, 7562, 'eat', 'goi-ca-mai'), guest(5, 1, 7565, 'table', 'goi-ca-mai'),
]
export const WALKS: Walk[] = [
  { points: [[-192, UP, 33.6], [108, UP, 33.6]], count: 20, seed: 7600, hours: DAY, wide: 0.5 }, { points: [[-94, UP, 16.4], [108, UP, 16.4]], count: 14, seed: 7640, hours: DAY, wide: 0.5 },
  { points: [...range(12, (i): Vec3 => { const z = -24 - i * 12; return S(middleAt(z) + 3.3, z) })], count: 5, seed: 7670, hours: [7, 17], wide: 0.4 },
]
export const canDrive = (x: number, z: number) => z > 18.6 && z < 29.4 && x < 110

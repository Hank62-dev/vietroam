import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { EDE, inDress, chairAt, someone, daily } from '@/features/locals'
import { box, move, rod } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { scatter } from '@/shared/nature/lib/scatter'
import { bench, stall } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { campfire, drying, mortar, sacks, spring } from '@/shared/nature/models/highland'
import { table } from '@/shared/nature/models/meal'
import { before, drawRow, oldLamp, parkedAlong, row, rowBlocks, type Placed } from '@/shared/nature/models/street'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import { bend, type Road } from '../kit/roads'
import { dense, post, ribbon, slopes, solid, wall } from '../kit/ways'
import { basket } from '../ha-giang/models'
import { grill, hangingBridge } from '../sa-pa/models'
import { bare, BRIDGE, BRIDGE_Y, BRIDGE_Z, FLOOR, GROVE, inCoffee, inLevel, land, onWay, PATHS, POOL, riverX, SHORE, SOUTH, SPRING, TO_BRIDGE, TOWN, VIEW, VILLAGE, WEST } from './land'
import { basalt, boulders, DECK, GONGS_AT, household, longHouse, PORCH, STAIR, WIDE } from './models'

const { height, offShore } = land, Y = FLOOR + 0.02, S = Math.PI

// ——— Long houses ———
interface Home { x: number; z: number; long: number; turn: number }
/** The one whose door is open. */
export const MAIN: Home = { x: 14, z: -9, long: 25, turn: 0 }
const HOMES: Home[] = [
  ...[-122, -100, -78, -56, -10].map((x, i): Home => ({ x, z: -9, long: 21 + (i % 3) * 2, turn: 0 })), ...[-110, -88, -66, -44, -4].map((x, i): Home => ({ x, z: 9, long: 22 + (i % 2) * 3, turn: S })),
]
const inside = ({ x, z, turn }: Home, ax: number, up: number, az: number): Vec3 => { const k = turn ? -1 : 1; return [x + k * ax, FLOOR + up, z + k * az] }
const FLOOR_UP = FLOOR + DECK
export const GONGS: Vec3 = [MAIN.x + GONGS_AT.x + 1.1, FLOOR_UP + 0.02, MAIN.z + GONGS_AT.z]
const mainBlocks: Block[] = [
  solid([MAIN.x, FLOOR - 0.3, MAIN.z - MAIN.long / 2], [WIDE, DECK + 0.3, MAIN.long], '#8a6846', { hidden: true }), ...[-1, 1].map((k) => wall([MAIN.x + k * (WIDE / 2 + 0.05), FLOOR, MAIN.z - MAIN.long / 2], [0.2, 4.4, MAIN.long])), wall([MAIN.x, FLOOR, MAIN.z - MAIN.long], [WIDE, 4.4, 0.2]),
  ...[-1, 1].map((k) => wall([MAIN.x + k * 1.85, FLOOR_UP, MAIN.z - PORCH], [2.3, 3, 0.2])), wall([MAIN.x - 2.45, FLOOR_UP, MAIN.z - 0.1], [1.1, 1, 0.12]), wall([MAIN.x + 1.15, FLOOR_UP, MAIN.z - 0.1], [3.7, 1, 0.12]),
  ...slopes([[MAIN.x + STAIR.x, FLOOR, MAIN.z + STAIR.long + 0.1], [MAIN.x + STAIR.x, FLOOR_UP, MAIN.z]], 0.9),
  wall([MAIN.x + 2.3, FLOOR_UP, MAIN.z - 11.5], [0.8, 0.5, 9]), wall([MAIN.x - 2.35, FLOOR_UP, MAIN.z - 8.6], [0.5, 2, 6.4]), wall([MAIN.x - 2.3, FLOOR_UP, MAIN.z - 14.4], [0.6, 0.8, 3.6]), wall([MAIN.x, FLOOR_UP, MAIN.z - 10], [1.5, 0.4, 1.5]), wall([MAIN.x + 1.6, FLOOR_UP, MAIN.z - 5.4], [1.1, 1.1, 0.9]),
]

// ——— The street of the town ———
const street = (from: [number, number], to: [number, number], seed: number) => row({ from, to, y: FLOOR, styles: ['modern', 'french', 'modern', 'wood'], floors: [2, 4], walls: ['#d9c49a', '#c9d0c4', '#e0b98a', '#d8d4c8', '#c98f6a', '#e3d3a8'], shutters: ['#3a5a68', '#5a4030', '#2f5d4a'], goods: ['cafe', 'fruit', 'cafe', 'sacks', 'pots', 'baskets'], awnings: [null, '#7a3a22', '#2f5d4a', '#b0662f'], width: [5, 8], depth: 10, seed })
const ROAD_Z = 104
export const ROWS: Placed[][] = [street([-120, 95], [-64, 95], 51), street([-62, 95], [12, 95], 52), street([12, 113], [-58, 113], 53), street([-60, 113], [-142, 113], 54)]
const MAIN_ROAD = bend([[-196, 0, ROAD_Z], [-90, 0, ROAD_Z], [6, 0, ROAD_Z], [34, 0, 112], [44, 0, 140], [44, 0, 196]], 4).map(([x, , z]): Vec3 => [x, height(x, z) + 0.07, z])
const LINK: Vec3[] = [[-130, FLOOR + 0.06, 2], [-129, FLOOR + 0.06, 12], [-128, FLOOR + 0.06, 30], [-128, FLOOR + 0.06, 78], [-128, FLOOR + 0.06, 100]]
export const ROADS: Road[] = [{ points: MAIN_ROAD, bikes: 20, cars: 5, buses: 1, lanes: { bike: 2.6, car: 1.8, bus: 1.9 }, pace: 0.75 }, { points: LINK, bikes: 3, lanes: { bike: 1.1 }, pace: 0.55 }]

// ——— Places to eat and drink ———
export const COUNTERS = { ga: [-26, FLOOR, 29] as Vec3, phin: [30, FLOOR, -12] as Vec3, bun: [-40, FLOOR, 96.4] as Vec3 }, STALL: Vec3 = [-8, FLOOR, 96.4]
export const TABLES: Table[] = [
  { at: [-30, Y, 24], foodId: 'ga-nuong', view: Math.PI * 0.25, chairs: '#6a4a2e' }, { at: [-22, Y, 24], chairs: '#6a4a2e' }, { at: [27.4, Y, -7], foodId: 'ca-phe-phin', view: Math.PI * 0.6, chairs: '#6a4a2e' }, { at: [33, Y, -7], chairs: '#6a4a2e' },
  { at: [-46, Y, 98], foodId: 'bun-do', view: Math.PI * 0.8, chairs: '#c23a2c' }, { at: [-34, Y, 98], chairs: '#2d63a8' }, { at: [-29, Y, 98], chairs: '#c23a2c' },
]
export const SPRING_AT: Vec3 = [SPRING.x - 2.9, SPRING.y, SPRING.z]
export const FIRE: Vec3 = [-25, FLOOR, 14]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'nha-dai': { at: [20, FLOOR, -5], turn: S }, 'cong-chieng': { at: [-31, FLOOR, 8.6], turn: 0 }, 'ben-nuoc': { at: [62.6, SPRING.y, 11.6], turn: S }, 'dray-nur': { at: [VIEW.x - 3.4, VIEW.y, VIEW.z - 1.6], turn: S / 2 + 2.2 }, 'ca-phe': { at: [-26.6, FLOOR, -33], turn: S }, 'buon-don': { at: [WEST.x + 1, WEST.y, WEST.z - 4.4], turn: S },
}
export const BENCHES = [{ at: [VIEW.x + 1.6, VIEW.y, VIEW.z + 3] as Vec3, yaw: 0 }, { at: [2, FLOOR, 6] as Vec3, yaw: 0, taken: true }, { at: [GROVE.x - 8, GROVE.y, GROVE.z + 12] as Vec3, yaw: 0 }, { at: [-60, FLOOR, -5.6] as Vec3, yaw: S }]

// ——— The bridge, elephants, dugouts ———
const [WEST_END, EAST_END] = BRIDGE, deckLong = EAST_END - WEST_END, middle = (WEST_END + EAST_END) / 2
/** At home in the shade on the far bank; one takes a bath. */
export const HERD: { at: Vec3; yaw: number; size: number; tusks: boolean }[] = [
  { at: [128, GROVE.y, 34], yaw: S / 2 - 0.5, size: 1, tusks: true }, { at: [139, GROVE.y, 41], yaw: S / 2 + 0.4, size: 0.92, tusks: false }, { at: [135.4, GROVE.y, 45.6], yaw: S / 2 + 0.9, size: 0.5, tusks: false }, { at: [riverX(54) + 1.5, -1.45, 54], yaw: S / 2 - 0.5, size: 1, tusks: false }, { at: [106.5, height(106.5, 49) - 0.06, 49], yaw: S / 2 + 0.3, size: 0.96, tusks: false },
]
const BANYAN: Vec3 = [WEST.x - 1, WEST.y, WEST.z + 6.6]
export const FLEET: Vessel[] = [{ kind: 'dugout', x: 86.6, z: 96, yaw: 0, half: [2.4, 0.7], round: { rx: 4, rz: 24, speed: 1, start: 1 }, crew: 5 }, { kind: 'dugout', x: riverX(66) - 9, z: 66, yaw: S / 2 - 0.2, half: [2.4, 0.7] }, { kind: 'dugout', x: riverX(72) - 9.2, z: 72, yaw: S / 2 + 0.1, half: [2.4, 0.7] }]
const YARD_FENCE: [Vec3, Vec3][] = [[[VIEW.x + 5, VIEW.y, VIEW.z + 2], [VIEW.x + 4.6, VIEW.y, VIEW.z - 4]], [[VIEW.x + 4.6, VIEW.y, VIEW.z - 4], [VIEW.x - 1, VIEW.y, VIEW.z - 4.2]]]
const fence = ([a, b]: [Vec3, Vec3]) => wall([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], [Math.hypot(b[0] - a[0], b[2] - a[2]), 1.1, 0.15], Math.atan2(-(b[2] - a[2]), b[0] - a[0]))

export const BLOCKS: Block[] = [
  ...ROWS.flatMap(rowBlocks), ...mainBlocks, ...HOMES.flatMap((home) => { const [x, , z] = inside(home, 0, 0, -home.long / 2); return [wall([x, FLOOR, z], [WIDE + 0.4, 5, home.long]), wall(inside(home, STAIR.x, 0, 1.2), [0.9, 1, 2.2])] }),
  solid([middle, BRIDGE_Y - 0.12, BRIDGE_Z], [deckLong + 1, 0.12, 1.9], '#8a6d4c', { hidden: true }), ...[-1, 1].map((k) => wall([middle, BRIDGE_Y, BRIDGE_Z + k * 1.02], [deckLong, 1.5, 0.12])), post(BANYAN, 3.3, 6), ...HERD.map(({ at, yaw, size }) => wall(at, [1.7 * size, 2.5 * size, 3.6 * size], yaw)),
  wall([SPRING.x - 3.2, SPRING.y, SPRING.z], [1.2, 2.4, 7]), wall([SPRING.x - 2.2, SPRING.y, SPRING.z], [1.3, 0.3, 6.6]), post(FIRE, 1.9, 0.6), ...YARD_FENCE.map(fence), wall([12.6, FLOOR, 13.5], [2.8, 0.9, 1]),
  wall(COUNTERS.ga, [2.1, 1, 0.9]), wall(COUNTERS.phin, [2.6, 1, 0.8]), wall(COUNTERS.bun, [2.6, 1, 0.8]), wall(STALL, [2.8, 2.6, 1.1]), ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)),
]

const LAMP_POSTS: Vec3[] = [...range(9, (i): Vec3 => [-116 + i * 15, FLOOR, i % 2 ? 99.2 : 108.8]), ...range(7, (i): Vec3 => [-111 + i * 21, FLOOR, i % 2 ? 4.2 : -4.2])]
/** A counter of planks with what is sold on it. */
const kitchen = ([x, y, z]: Vec3, color: string): BufferPieces => [box(2.6, 0.92, 0.7, color, { at: [x, y + 0.46, z], surface: 'planks' }), box(2.8, 0.06, 0.84, '#6d4b30', { at: [x, y + 0.94, z], surface: 'planks' })]
type BufferPieces = ReturnType<typeof drying>
const urnsOfBroth = ([x, y, z]: Vec3): BufferPieces => [rod(0.3, 0.28, 0.42, '#b9c0c4', { at: [x - 0.7, y + 1.18, z], surface: 'steel' }, 20), rod(0.27, 0.27, 0.02, '#b8492a', { at: [x - 0.7, y + 1.37, z], surface: 'broth' }, 20), ...range(6, (i) => rod(0.1, 0.05, 0.08, '#f3f0e8', { at: [x + 0.1 + (i % 3) * 0.26, y + 1.02 + Math.floor(i / 3) * 0.05, z] }, 14))]
const roasts = ([x, y, z]: Vec3): BufferPieces => [...range(5, (i) => rod(0.14, 0.11, 0.3, ['#2f1c12', '#4a2c18', '#6a4022', '#8a5a30', '#a98a5a'][i]!, { at: [x - 1 + i * 0.38, y + 1.12, z], surface: 'concrete' }, 14)), ...range(4, (i) => rod(0.05, 0.04, 0.09, '#b9c0c4', { at: [x + 0.92 + (i % 2) * 0.16, y + 1.02, z - 0.12 + Math.floor(i / 2) * 0.2], surface: 'steel' }, 12))]
export const SCENERY: Part[] = [
  part('main house', false, 260, () => move([...longHouse(MAIN.long, 1, true), ...household()], { at: [MAIN.x, FLOOR, MAIN.z] })), ...HOMES.map(({ x, z, long, turn }, i) => part(`long house ${i}`, false, 260, () => move(longHouse(long, i + 2), { at: [x, FLOOR, z], turn: [0, turn, 0] }))),
  part('basalt', false, 420, basalt), part('boulders', false, 260, boulders), part('spring', false, 160, () => spring(SPRING_AT)),
  part('bridge', false, 300, () => move(hangingBridge(0, 0, [deckLong / 2, -deckLong / 2]), { at: [middle, BRIDGE_Y, BRIDGE_Z], turn: [0, S / 2, 0] })),
  // The roots of an old fig hold the near end of the bridge.
  part('banyan', false, 260, () => range(26, (i) => { const a = i * 2.4, r = 0.3 + chance(i) * 1.5, high = 5 + chance(i + 5) * 2.6; return rod(0.1 + chance(i + 9) * 0.14, 0.14 + chance(i + 9) * 0.22, high, i % 3 ? '#7d6d5a' : '#6b5c4b', { at: [BANYAN[0] + Math.cos(a) * r * 0.8, BANYAN[1] + high / 2 - 0.3, BANYAN[2] + Math.sin(a) * r * 0.8], turn: [Math.sin(a) * -0.09 * r, 0, Math.cos(a) * 0.09 * r], surface: 'bark' }, 8) })),
  part('ways', false, 320, () => [ribbon(dense([[-132, FLOOR, 0], [46, FLOOR, 0]], 4), 5, '#a5623c', 'concrete', 0.04), ...PATHS.map((points) => ribbon(dense(points, 2), 2.4, '#a8683f', 'concrete', 0.07, height)), ribbon(dense([[20, FLOOR, 2], [20, FLOOR, 34]], 4), 2.4, '#a5623c', 'concrete', 0.045), ribbon(dense([[-30, FLOOR, -2], [-30, FLOOR, -34]], 4), 2.4, '#a5623c', 'concrete', 0.045)]),
  part('roads', true, 400, () => [ribbon(MAIN_ROAD, 9, '#4b4a48', 'asphalt', 0.01), ribbon(dense(LINK, 3), 4.4, '#5a5754', 'asphalt', 0.01, (x, z) => height(x, z) + 0.06), ...[-1, 1].map((k) => box(136, 0.14, 4.6, '#a89f90', { at: [-54, FLOOR + 0.02, ROAD_Z + k * 6.8], surface: 'tiles' }))]),
  ...ROWS.map((houses, i) => part(`street ${i}`, true, 130, () => drawRow(houses), () => drawRow(houses, true))),
  part('coffee yard', false, 130, () => [...drying([6.5, FLOOR, 17], 7.5, 10, ['#8a2a1e', '#a5382a', '#74241c']), ...drying([6.5, FLOOR, 28], 7.5, 8, ['#a98a55', '#97794a']), ...sacks([11.6, FLOOR, 13.5], 7), ...mortar([-18, FLOOR, 9.6]), ...mortar([20, FLOOR, -8.4]), ...basket([11.4, FLOOR, 20], 'none'), ...basket([-28.4, FLOOR, -36]), ...basket([-31.8, FLOOR, -44.4])]),
  part('fire', false, 120, () => [...campfire(FIRE), ...range(4, (i) => rod(0.17, 0.17, 2.4, '#6d4b30', { at: [FIRE[0] + Math.cos(i * 1.57 + 0.78) * 3, FLOOR + 0.17, FIRE[2] + Math.sin(i * 1.57 + 0.78) * 3], turn: [S / 2, 0, 1.57 * i + 0.78], surface: 'trunk' }, 9))]),
  part('kitchens', true, 100, () => [...grill(COUNTERS.ga), ...kitchen(COUNTERS.phin, '#7d5b3c'), ...roasts(COUNTERS.phin), ...kitchen(COUNTERS.bun, '#a9452a'), ...urnsOfBroth(COUNTERS.bun), ...stall(STALL, '#7a3a22', 'fruit')]),
  part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))), part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 160, () => LAMP_POSTS.flatMap(oldLamp)), part('fences', false, 100, () => YARD_FENCE.flatMap(([a, b]) => railing(a, b, '#8a7a5c'))),
]

// ——— Plants ———
const on = (x: number, z: number): Vec3 => [x, height(x, z) - 0.08, z]
const roomy = (x: number, z: number, margin: number) => offShore(x, z) < -3 && onWay(x, z) > margin && ![VILLAGE, TOWN, SPRING, VIEW, WEST, GROVE, SHORE, SOUTH].some((level) => inLevel(level, x, z, 1)) && !(Math.abs(x + 128) < 5 && z > 0)
/** Rows of coffee, three metres apart. */
export const COFFEE: PlantSpot[] = range(58, (r) => -104 + r * 3.1).flatMap((z, r) => range(76, (i): PlantSpot => { const x = -148 + i * 2.25 + (chance(r * 91 + i) - 0.5) * 0.5; return { at: on(x, z + (chance(r * 31 + i) - 0.5) * 0.4), turn: i * 2.1 + r, scale: 0.85 + chance(r + i * 7) * 0.4 } })).filter(({ at: [x, , z] }) => inCoffee(x, z) && onWay(x, z) > 2.2 && Math.abs(x + 128) > 5 && noise2(x * 0.05, z * 0.05) > 0.14)
export const TREES: PlantSpot[] = [
  ...[[-111, -20], [-89, -14], [-67, -22], [-45, -13], [-22, -20], [2, -20], [26, -22], [38, -14], [-99, 20], [-77, 16], [-55, 21], [-36, 30], [-13, 30], [17, 31], [30, 12], [38, 24], [-131, -14]].map(([x, z], i): PlantSpot => ({ at: [x!, FLOOR - 0.1, z!], turn: i * 1.7, scale: 0.85 + chance(i) * 0.45 })),
  ...range(8, (i): PlantSpot => ({ at: [-104 + i * 15, FLOOR, i % 2 ? 110.9 : 98.4], turn: i, scale: 0.62 })), { at: [BANYAN[0], BANYAN[1] + 1.5, BANYAN[2]], turn: 1, scale: 1.9 }, ...[[118, 27], [124, 54], [144, 32], [146, 52], [136, 57], [115, 57]].map(([x, z], i): PlantSpot => ({ at: on(x!, z!), turn: i * 2.2, scale: 1.1 + chance(i + 3) * 0.6 })), { at: on(51, 11), turn: 2, scale: 1.3 },
  // Shade for the coffee
  ...range(44, (i): PlantSpot => { const x = -144 + ((i * 0.618) % 1) * 164, z = i % 3 ? -102 + ((i * 0.377) % 1) * 58 : 43 + ((i * 0.377) % 1) * 27; return { at: on(x, z), turn: i * 1.3, scale: 0.8 + chance(i + 30) * 0.5 } }).filter(({ at: [x, , z] }) => onWay(x, z) > 4 && Math.abs(x + 128) > 7),
]
const strew = (count: number, seed: number, scale: number, margin: number): PlantSpot[] => range(count, (i) => { const x = -172 + noise2(i * 12.98 + seed, seed * 7.1) * 344, z = -172 + noise2(i * 7.77 + seed * 3, i * 0.37 + 9) * 344; return { at: on(x, z), turn: i * 2.3, scale: scale * (0.7 + chance(i + seed) * 0.7) } }).filter(({ at: [x, , z] }) => roomy(x, z, margin) && !inCoffee(x, z))
export const BUSHES = strew(1100, 1, 0.95, 2.4), FERNS = strew(700, 2, 0.9, 2)
export const FLOWERS: PlantSpot[] = [...[...HOMES, MAIN].flatMap((home, i): PlantSpot[] => [-1, 1].map((k) => ({ at: inside(home, k * (WIDE / 2 + 0.9), -0.05, 0.4), turn: i + k, scale: 0.6 }))), ...range(5, (i): PlantSpot => ({ at: [24 + i * 3.4, FLOOR - 0.05, -15.4], turn: i, scale: 0.55 }))]
const open = (_: number, x: number, z: number) => roomy(x, z, 6) && !inCoffee(x, z)
export const WOODS = [scatter(620, 3, [102, 172], [-90, 172], height, (y, x, z) => open(y, x, z) && !(x < 152 && z > 22 && z < 74)), scatter(420, 7, [-172, 172], [-172, -108], height, (y, x, z) => open(y, x, z) && Math.hypot((x - POOL.x) / 48, (z - POOL.z) / 32) > 1), scatter(260, 9, [-172, 66], [142, 172], height, open), scatter(130, 5, [22, 68], [-60, 96], height, (y, x, z) => open(y, x, z) && z < 96 && Math.hypot(x - 60, z - 64) > 13 && Math.hypot(x - 62, z - 7) > 15 && !(z > 24 && z < 56) && noise2(x * 0.06, z * 0.06) > 0.4)]
const inHouse = (x: number, z: number) => [...HOMES, MAIN].some((home) => Math.abs(x - home.x) < WIDE / 2 + 0.6 && (home.turn ? z > home.z - 3 && z < home.z + home.long + 1 : z < home.z + 3 && z > home.z - home.long - 1))
export const grass = (x: number, z: number) => offShore(x, z) < -3 && !inCoffee(x, z) && !(inLevel(VILLAGE, x, z) && (bare(x, z) || inHouse(x, z))) && !inLevel(TOWN, x, z, 1) && onWay(x, z) > 1.8 && ![SPRING, VIEW, WEST, GROVE, SHORE, SOUTH].some((level) => inLevel(level, x, z, 0.5)) && !(Math.abs(x + 128) < 3.4 && z > 0) && height(x, z) < 17

// ——— Light and life ———
export const LAMPS: Lamp[] = [
  ...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 17 })), { at: [FIRE[0], FLOOR + 1, FIRE[2]], color: '#ffb884', power: 0.8, reach: 15 }, ...[...HOMES, MAIN].map((home): Lamp => ({ at: inside(home, 0, DECK + 1.9, -2), color: '#ffb765', power: 0.7, reach: 10 })), ...[COUNTERS.ga, COUNTERS.phin].map(([x, y, z]): Lamp => ({ at: [x, y + 2.6, z], color: '#ffb765', power: 0.8, reach: 12 })),
  { at: [WEST.x + 3, WEST.y + 2.6, WEST.z], color: '#ffc27a', reach: 12 }, ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.6, 0.6), power: 0.5, reach: 9, color: '#ffc27a' }))),
]
export const POOLS: Pool[] = [{ at: [FIRE[0], FLOOR + 1.4, FIRE[2]], power: 26, reach: 20, color: '#ffa766' }, { at: [MAIN.x, FLOOR_UP + 2, MAIN.z - 10], power: 16, reach: 14, color: '#ffb067' }, { at: [30, FLOOR + 3, -9], power: 24, reach: 16, color: '#ffb765' }, { at: [-40, FLOOR + 3.4, 98.4], power: 28, reach: 18, color: '#ffcf8a' }]
export const PARKED: Parked[] = [...parkedAlong([-26, FLOOR + 0.05, 99], [-13, FLOOR + 0.05, 99], 0, 4), ...parkedAlong([-100, FLOOR + 0.05, 109], [-84, FLOOR + 0.05, 109], S, 6), ...parkedAlong([-37, FLOOR + 0.03, -5], [-33, FLOOR + 0.03, -5], 0.4, 2)]
export const canDrive = (x: number, z: number) => (inLevel(VILLAGE, x, z, -1) && Math.abs(z) < 6) || inLevel(TOWN, x, z, -1) || (Math.abs(x + 128) < 3.4 && z > -2 && z < 100) || (Math.abs(x - 20) < 1.6 && z > 0 && z < 84) || inLevel(SOUTH, x, z, -1)

const DAY = [6, 21] as [number, number], NIGHT = [17.6, 23] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.7, y, z + Math.cos(angle) * 0.7]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 2100), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [6.5, 21], meal } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'raptor', at: [10, 45, 0], radius: 40, count: 3 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([28, 6.95, 5.9], 2660),
  // Around the fire, where the gongs are played at night
  // The women around the fire wear what their mothers wove.
  ...inDress(range(7, (i): Stander => { const a = (i / 7) * Math.PI * 2 + 0.3, at: Vec3 = [FIRE[0] + Math.cos(a) * 4.4, Y, FIRE[2] + Math.sin(a) * 4.4]; return { at, yaw: facing(at, FIRE), look: { ...someone(2200 + i), shirt: i % 2 ? '#1d2233' : '#7a2620', hat: false }, act: i % 3 === 0 ? 'talk' : 'breathe', hours: NIGHT } }), EDE),
  ...group([-70, Y, 3], 3, 1), ...group([28, Y, 2], 2, 2), ...group([-96, Y, -3], 2, 3), ...group([GROVE.x - 11, GROVE.y + 0.02, GROVE.z - 2], 3, 5), ...group([-70, FLOOR + 0.1, 98.4], 3, 6), ...group([-10, FLOOR + 0.1, 110.6], 2, 7), { at: [VIEW.x + 0.6, VIEW.y, VIEW.z - 2.9], yaw: -0.6, look: someone(2150, 'woman'), act: 'picture', hours: DAY }, { at: [7, Y, 23], yaw: 0, look: { ...someone(2154, 'man'), hat: true }, act: 'work', hours: [6, 17.5] },
  { at: [GROVE.x - 7, GROVE.y + 0.02, GROVE.z - 6], yaw: -S / 2, look: someone(2158, 'man'), act: 'picture', hours: DAY }, { at: [2, FLOOR, 6], yaw: 0, look: someone(2161, 'woman'), act: 'sit', hours: DAY }, guest(1, 1, 2170, 'eat', 'ga-nuong'), guest(1, -1, 2173, 'table', 'ga-nuong'), guest(3, 1, 2176, 'table', 'ca-phe-phin'), guest(3, -1, 2179, 'eat', 'ca-phe-phin'), guest(5, 1, 2182, 'eat', 'bun-do'), guest(5, -1, 2185, 'eat', 'bun-do'), guest(6, 1, 2188, 'table', 'bun-do'),
]
const up = (points: readonly Vec3[]) => points.map(([x, y, z]): Vec3 => [x, y + 0.03, z])
export const WALKS: Walk[] = [
  { points: [[-126, Y, 1], [40, Y, 1]], count: 12, seed: 2300, hours: DAY, wide: 1.2 }, { points: [[-118, FLOOR + 0.1, 99.3], [8, FLOOR + 0.1, 99.3]], count: 10, seed: 2330, hours: DAY, wide: 0.3 }, { points: [[8, FLOOR + 0.1, 109.2], [-138, FLOOR + 0.1, 109.2]], count: 10, seed: 2360, hours: DAY, wide: 0.4 },
  { points: up(TO_BRIDGE.slice(1)), count: 3, seed: 2390, hours: DAY, wide: 0.3 }, { points: [[-30, height(-30, -60) + 0.05, -60], [-30, height(-30, -74) + 0.05, -74], [-30, height(-30, -100) + 0.05, -100]], count: 4, seed: 2410, hours: [6, 17.5], wide: 0.3, look: { hat: true } },
]

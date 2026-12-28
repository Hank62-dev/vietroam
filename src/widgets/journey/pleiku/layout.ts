import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, EDE, inDress, someone, daily } from '@/features/locals'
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
import { laidOut, SUNNY } from '@/shared/nature/models/glider'
import { campfire, mortar, sacks, spring } from '@/shared/nature/models/highland'
import { table } from '@/shared/nature/models/meal'
import { before, drawRow, oldLamp, parkedAlong, row, rowBlocks, type Placed } from '@/shared/nature/models/street'
import { basket } from '../ha-giang/models'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import { bend, type Road } from '../kit/roads'
import { post, ribbon, slopes, solid, wall } from '../kit/ways'
import { grill } from '../sa-pa/models'
import { AVENUE_Z, bare, BELVEDERE, FIELD, FOOT, inLevel, inTea, land, LAUNCH, LOOKOUT, onRoad, onWay, PEAK, PLAIN, ROAD, SPRING, sunflowers, TO_VILLAGE, TOWN, TRAIL, VILLAGE } from './land'
import { harvest, HOME, pole, rong, RONG, stiltHouse, windsock } from './models'

const { height, offShore } = land, Y = PLAIN + 0.02, S = Math.PI, W = S / 2
const on = (x: number, z: number, sunk = 0.08): Vec3 => [x, height(x, z) - sunk, z]

// ——— The village ———
/** The communal house looks west, over the yard. */
export const RONG_AT: Vec3 = [-13, PLAIN, -100]
/** From the plan of the house to the village: `x` along its front, `z` out of the door. */
export const atRong = (x: number, up: number, z: number): Vec3 => [RONG_AT[0] - z, RONG_AT[1] + up, RONG_AT[2] + x]
const rongWall = (x: number, up: number, z: number, long: number, high: number, deep: number) => wall(atRong(x, up, z), [deep, high, long])
const { deck, long, deep, porch, stair, eaves } = RONG
const rongBlocks: Block[] = [
  solid(atRong(0, -0.3, 0), [deep * 2, deck + 0.3, long * 2], '#8a6846', { hidden: true }), solid(atRong(0, -0.3, (porch + deep) / 2), [porch - deep, deck + 0.3, 5], '#8a6846', { hidden: true }), ...slopes([atRong(0, 0, stair + 0.05), atRong(0, deck, porch - 0.05)], 2),
  ...[-1, 1].map((k) => rongWall((k * (long + 1.1)) / 2, deck, deep - 0.05, long - 1.1, 3, 0.2)), rongWall(0, deck, -deep, long * 2, 3, 0.3), ...[-1, 1].map((k) => rongWall(0, eaves + 0.05, k * (deep + 0.35), long * 2 + 2, 5, 1.2)), ...[-1, 1].map((k) => rongWall(k * long, deck, 0, 0.3, 3, deep * 2)),
  ...[-1, 1].map((k) => rongWall(k * 2.45, deck, (porch + deep) / 2, 0.12, 1, porch - deep)), ...[-1, 1].map((k) => rongWall(k * 1.82, deck, porch - 0.06, 1.25, 1, 0.12)), ...[-1, 1].map((k) => rongWall(k * 1.12, 0, 6.7, 0.16, 1.2, 2.4)),
  rongWall(-0.1, deck, -deep + 0.35, 6, 1.9, 0.5), rongWall(long - 0.7, deck, -0.5, 0.7, 0.8, 3.8), rongWall(-long + 0.9, deck, 0.6, 1, 1.1, 1.3), rongWall(2.4, deck, 0, 1.5, 0.4, 1.5),
]
interface Home { x: number; z: number; turn: number }
const HOMES: Home[] = [{ x: -46, z: -119, turn: 0 }, { x: -34, z: -122, turn: 0 }, { x: -21, z: -121, turn: 0 }, { x: -2, z: -119, turn: 0 }, { x: -46, z: -72, turn: S }, { x: -14, z: -71, turn: S }]
const inHome = ({ x, z, turn }: Home, ax: number, up: number, az: number): Vec3 => { const k = turn ? -1 : 1; return [x + k * ax, PLAIN + up, z + k * az] }
export const POLE_AT: Vec3 = [-31, PLAIN, -106], FIRE: Vec3 = [-36, PLAIN, -99], SPRING_AT: Vec3 = [SPRING.x - 2.9, SPRING.y, SPRING.z], GONGS: Vec3 = atRong(-0.4, deck + 0.02, -1.6)

// ——— The street of the town ———
const street = (from: [number, number], to: [number, number], seed: number) => row({ from, to, y: PLAIN, styles: ['modern', 'french', 'modern', 'wood'], floors: [2, 4], walls: ['#d9c49a', '#c4d0cc', '#e0c08a', '#d8d4c8', '#b8c7a4', '#e3d3a8'], shutters: ['#3a5a68', '#5a4030', '#2f5d4a'], goods: ['cafe', 'fruit', 'pots', 'sacks', 'cafe', 'flowers'], awnings: [null, '#2f5d4a', '#7a3a22', '#b0662f'], width: [5, 8], depth: 10, seed })
const ROAD_Z = 138
export const ROWS: Placed[][] = [street([-140, 129], [-112, 129], 61), street([-96, 129], [-14, 129], 62), street([-14, 147], [-78, 147], 63), street([-80, 147], [-146, 147], 64)]
const MAIN_ROAD = bend(ROAD, 4).map(([x, , z]): Vec3 => [x, height(x, z) + 0.07, z]), LANE: Vec3[] = bend([[22, PLAIN, 102], ...TO_VILLAGE], 3).map(([x, , z]): Vec3 => [x, height(x, z) + 0.05, z])
export const ROADS: Road[] = [{ points: MAIN_ROAD, bikes: 18, cars: 4, buses: 1, lanes: { bike: 2.5, car: 1.7, bus: 1.8 }, pace: 0.7 }, { points: LANE, bikes: 2, lanes: { bike: 0.9 }, pace: 0.5 }]

// ——— Places to eat, to read, to rest ———
export const COUNTERS = { pho: [-52, PLAIN, 130.4] as Vec3, bun: [-84, PLAIN, 130.4] as Vec3, khoai: [15.2, PLAIN, -56] as Vec3 }, STALL: Vec3 = [-28, PLAIN, 130.4]
export const TABLES: Table[] = [
  { at: [-58, Y, 132.4], foodId: 'pho-kho', view: S * 0.8, chairs: '#c23a2c' }, { at: [-47, Y, 132.4], chairs: '#2d63a8' }, { at: [-42, Y, 132.4], chairs: '#c23a2c' }, { at: [-90, Y, 132.4], foodId: 'bun-mam-cua', view: S * 0.8, chairs: '#2f7d55' }, { at: [-79, Y, 132.4], chairs: '#2f7d55' },
  { at: [10, Y, -50.6], foodId: 'khoai-nuong', view: S * 0.25, chairs: '#6a4a2e' }, { at: [15, Y, -50.6], chairs: '#6a4a2e' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'bien-ho': { at: [BELVEDERE.x - 3.2, BELVEDERE.y, BELVEDERE.z - 2.2], turn: -W }, 'hang-thong': { at: [42, PLAIN, 80.9], turn: S }, 'doi-che': { at: [98, PLAIN, 96.2], turn: 0 }, 'chu-dang-ya': { at: [14.4, PLAIN, -68.4], turn: W }, 'nha-rong': { at: [-25.6, PLAIN, -93], turn: W }, 'giot-nuoc': { at: [SPRING.x + 2.6, SPRING.y, SPRING.z + 3.6], turn: S },
}
export const BENCHES = [{ at: [BELVEDERE.x - 1.4, BELVEDERE.y, BELVEDERE.z + 2.6] as Vec3, yaw: W }, { at: [LOOKOUT.x + 2.6, LOOKOUT.y, LOOKOUT.z - 1.6] as Vec3, yaw: 0, taken: true }, { at: [-40, PLAIN, -90] as Vec3, yaw: -W }, { at: [70, height(70, 81.4), 81.4] as Vec3, yaw: S }]
/** Where one straps on the wing: at the edge of the rim, with the lake far below. */
export const START: Vec3 = [LAUNCH.x - 1.6, LAUNCH.y, LAUNCH.z + 1], START_YAW = Math.atan2(START[0] + 40, START[2] - 40)

const LOOKOUT_RAIL: [Vec3, Vec3] = [[LOOKOUT.x - 5, LOOKOUT.y, LOOKOUT.z - 4], [LOOKOUT.x - 1.6, LOOKOUT.y, LOOKOUT.z - 4]], SPIT_RAIL: [Vec3, Vec3] = [[BELVEDERE.x - 4, BELVEDERE.y, BELVEDERE.z - 3.6], [BELVEDERE.x - 4, BELVEDERE.y, BELVEDERE.z + 3.6]]
const fence = ([a, b]: [Vec3, Vec3]) => wall([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], [Math.hypot(b[0] - a[0], b[2] - a[2]), 1.1, 0.15], Math.atan2(-(b[2] - a[2]), b[0] - a[0]))
export const FLEET: Vessel[] = [{ kind: 'dugout', x: -104, z: 14, yaw: 0, half: [2.4, 0.7], round: { rx: 12, rz: 20, speed: 0.8, start: 1 }, crew: 5 }, { kind: 'dugout', x: -62, z: -27, yaw: 0.4, half: [2.4, 0.7] }, { kind: 'dugout', x: -92, z: 62, yaw: S / 2 - 0.3, half: [2.4, 0.7], crew: 8 }]
const COUNTER_BLOCKS = [wall(COUNTERS.pho, [2.6, 1, 0.8]), wall(COUNTERS.bun, [2.6, 1, 0.8]), wall(COUNTERS.khoai, [2.1, 1, 0.9]), wall(STALL, [2.8, 2.6, 1.1])]
const HEAP: Vec3 = [11.6, PLAIN, -56.4], SACKS: Vec3 = [-40.6, PLAIN, -115.6], MORTAR: Vec3 = [-20, PLAIN, -76.4]

export const BLOCKS: Block[] = [
  ...ROWS.flatMap(rowBlocks), ...rongBlocks, ...HOMES.flatMap((home) => [wall(inHome(home, 0, 0, -HOME.deep / 2), [HOME.long, 5, HOME.deep]), wall(inHome(home, -HOME.long / 2 + 0.6, 0, 0.85), [0.95, 1.2, 1.8])]),
  post(POLE_AT, 1.1, 6), post(FIRE, 1.9, 0.6), wall([SPRING.x - 3.2, SPRING.y, SPRING.z], [1.2, 2.4, 7]), wall([SPRING.x - 2.2, SPRING.y, SPRING.z], [1.3, 0.3, 6.6]), fence(LOOKOUT_RAIL), fence(SPIT_RAIL), ...COUNTER_BLOCKS, wall([HEAP[0] + 0.4, HEAP[1], HEAP[2]], [1.9, 0.5, 1]), wall([SACKS[0] + 0.95, PLAIN, SACKS[2]], [2.8, 0.9, 1]), post(MORTAR, 0.6, 0.7),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), post([LAUNCH.x + 2.4, LAUNCH.y, LAUNCH.z + 2.2], 0.12, 3.2),
]

const LAMP_POSTS: Vec3[] = [...range(10, (i): Vec3 => [-140 + i * 14, PLAIN, i % 2 ? 133.2 : 142.8]), [0, PLAIN, 60], [1, PLAIN, 20], [0, PLAIN, -20], [-8, PLAIN, -91]]
/** A counter of planks with what is sold on it. */
type Pieces = ReturnType<typeof campfire>
const kitchen = ([x, y, z]: Vec3, color: string): Pieces => [box(2.6, 0.92, 0.7, color, { at: [x, y + 0.46, z], surface: 'planks' }), box(2.8, 0.06, 0.84, '#6d4b30', { at: [x, y + 0.94, z], surface: 'planks' })]
const pots = ([x, y, z]: Vec3, broth: string): Pieces => [rod(0.3, 0.28, 0.42, '#b9c0c4', { at: [x - 0.7, y + 1.18, z], surface: 'steel' }, 20), rod(0.27, 0.27, 0.02, broth, { at: [x - 0.7, y + 1.37, z], surface: 'broth' }, 20), ...range(6, (i) => rod(0.1, 0.05, 0.08, '#f3f0e8', { at: [x + 0.1 + (i % 3) * 0.26, y + 1.02 + Math.floor(i / 3) * 0.05, z] }, 14)), ...range(3, (i) => rod(0.13, 0.13, 0.03, '#e6dcc4', { at: [x + 0.98, y + 1 + i * 0.035, z] }, 18))]
const facing = (at: Vec3, turn: number, pieces: Pieces) => move(pieces, { at, turn: [0, turn, 0] })
export const SCENERY: Part[] = [
  part('communal house', false, 460, () => facing(RONG_AT, -W, rong())), ...HOMES.map((home, i) => part(`stilt house ${i}`, false, 260, () => facing([home.x, PLAIN, home.z], home.turn, stiltHouse(i)))),
  part('feast pole', false, 220, () => facing(POLE_AT, 2.4, pole())), part('spring', false, 160, () => spring(SPRING_AT)), part('yard', false, 130, () => [...campfire(FIRE), ...range(4, (i) => rod(0.17, 0.17, 2.4, '#6d4b30', { at: [FIRE[0] + Math.cos(i * 1.57 + 0.78) * 3, PLAIN + 0.17, FIRE[2] + Math.sin(i * 1.57 + 0.78) * 3], turn: [W, 0, 1.57 * i + 0.78], surface: 'trunk' }, 9)), ...sacks(SACKS, 6), ...mortar(MORTAR), ...basket([-41.4, PLAIN, -114.2], 'corn'), ...basket([13.6, PLAIN, -23.4]), ...harvest(HEAP)]),
  part('ways', false, 340, () => [ribbon(LANE, 3.4, '#a5623c', 'concrete', 0.02)]),
  part('roads', true, 420, () => [ribbon(MAIN_ROAD, 6.4, '#4b4a48', 'asphalt', 0.01), ...[-1, 1].map((k) => box(140, 0.14, 6.4, '#a89f90', { at: [-76, PLAIN + 0.02, ROAD_Z + k * 6], surface: 'tiles' }))]),
  ...ROWS.map((houses, i) => part(`street ${i}`, true, 130, () => drawRow(houses), () => drawRow(houses, true))),
  part('kitchens', true, 100, () => [...kitchen(COUNTERS.pho, '#7d5b3c'), ...pots(COUNTERS.pho, '#c9a05a'), ...kitchen(COUNTERS.bun, '#2f5d4a'), ...pots(COUNTERS.bun, '#4a3426'), ...grill(COUNTERS.khoai), ...stall(STALL, '#2f5d4a', 'fruit')]),
  part('flying gear', true, 160, () => [...facing([LAUNCH.x + 2.4, LAUNCH.y, LAUNCH.z + 2.2], 0.6, windsock()), ...move(laidOut(SUNNY), { at: [LAUNCH.x + 1.4, LAUNCH.y + 0.02, LAUNCH.z - 2.4], turn: [0, START_YAW, 0], scale: 0.62 })]),
  part('rails', true, 120, () => [...railing(...LOOKOUT_RAIL, '#7a5c40'), ...railing(...SPIT_RAIL, '#7a5c40')]), part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))), part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => facing(at, yaw, bench([0, 0, 0])))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 160, () => LAMP_POSTS.flatMap(oldLamp)),
]

// ——— Plants ———
/** Around whatever has to be reached or seen. */
const POINTS: [x: number, z: number, room: number][] = [...Object.values(BOARD_SPOTS).map(({ at }): [number, number, number] => [at[0], at[2], 3]), ...BENCHES.map(({ at }): [number, number, number] => [at[0], at[2], 2.4]), ...LAMP_POSTS.map(([x, , z]): [number, number, number] => [x, z, 1.4]), [START[0], START[2], 8.5]]
const LEVELS = [VILLAGE, TOWN, SPRING, BELVEDERE, LOOKOUT, LAUNCH, FOOT, FIELD], free = (x: number, z: number, margin: number) => onWay(x, z) > margin && !onRoad(x, z, margin) && !LEVELS.some((level) => inLevel(level, x, z, 0.6)) && !POINTS.some(([px, pz, room]) => Math.hypot(px - x, pz - z) < room)
/** What one looks at from the south shore, and from the yard up to the volcano. */
const seen = (x: number, z: number) => (z > 66 && z < 94 && x > -122 && x < -62) || (z > -128 && z < -66 && x > -60 && x < 20)
const strew = (count: number, seed: number, scale: number, keep: (x: number, z: number) => boolean): PlantSpot[] => range(count, (i): [number, number, number] => [-174 + noise2(i * 12.98 + seed, seed * 7.1) * 348, -174 + noise2(i * 7.77 + seed * 3, i * 0.37 + 9) * 348, i]).filter(([x, z]) => keep(x, z)).map(([x, z, i]) => ({ at: on(x, z), turn: i * 2.3, scale: scale * (0.75 + chance(i + seed) * 0.55) }))
const byLake = (x: number, z: number) => { const off = offShore(x, z); return x < 4 && off < -3.4 && (off > -40 || z < -136 || x < -140) && free(x, z, 2.2) && !seen(x, z) }
const pines = strew(3400, 3, 1.02, (x, z) => byLake(x, z) && noise2(x * 0.05 + 4, z * 0.05) > 0.36)
/** Planted a hundred years ago, and taller than anything around. */
const OLD_PINES: PlantSpot[] = range(34, (i): PlantSpot => ({ at: on(48 + Math.floor(i / 2) * 7.4 + chance(i) * 0.8, AVENUE_Z + (i % 2 ? 1 : -1) * (6.5 + chance(i + 9) * 0.5), 0.1), turn: i * 2.1, scale: 1.45 + chance(i + 3) * 0.3 }))
export const PINES: PlantSpot[] = [...pines.filter((_, i) => i % 2 === 0), ...OLD_PINES.filter((_, i) => i % 3 !== 1)], PINES_TOO: PlantSpot[] = [...pines.filter((_, i) => i % 2 === 1), ...OLD_PINES.filter((_, i) => i % 3 === 1)]
/** Hedges of tea, two metres apart, with a gap here and there to walk through. */
export const TEA: PlantSpot[] = range(79, (r) => range(68, (i): [number, number, number] => [25 + i * 2.2 + (r % 2) * 1.1, 15 + r * 2 + Math.sin(i * 0.16) * 0.5, r * 68 + i])).flat().filter(([x, z, i]) => x < 173 && inTea(x, z) && Math.floor(x / 2.2) % 13 !== 0 && free(x, z, 1.4) && noise2(x * 0.04 + 9, z * 0.04) > 0.1 && i > 0).map(([x, z, i]) => ({ at: on(x, z, 0.14), turn: 0.07 * Math.sin(i) + (i % 2 ? S : 0), scale: 0.98 + chance(i) * 0.1 }))
/** The wild sunflowers of November: all over the volcano, and in hedges along the way to it. */
export const SUNFLOWERS: PlantSpot[] = [
  ...range(4600, (i): [number, number, number] => { const a = i * 2.39996, r = 86 * Math.sqrt((i + 0.5) / 4600); return [PEAK.x + r * Math.cos(a) + chance(i) * 0.8, PEAK.z + r * Math.sin(a) + chance(i + 7) * 0.8, i] }).filter(([x, z, i]) => chance(i + 21) < sunflowers(x, z) * 0.86 && onWay(x, z) > 1.7 && free(x, z, 1.5)).map(([x, z, i]): PlantSpot => ({ at: on(x, z, 0.12), turn: i * 1.7, scale: 1.25 + chance(i + 5) * 0.95 })),
  ...range(150, (i): PlantSpot => { const z = 70 - Math.floor(i / 2) * 1.75, x = 6 + (i % 2 ? 1 : -1) * (3.9 + chance(i) * 1.5); return { at: on(x, z, 0.1), turn: i * 2.2, scale: 0.8 + chance(i + 40) * 0.45 } }).filter(({ at: [x, , z] }, i) => free(x, z, 1.7) && noise2(i * 0.13, 4) > 0.36 && z > -56),
]
export const TREES: PlantSpot[] = [...[[-52, -112], [-54, -80], [-28, -126], [-9, -126], [8, -118], [-4, -76], [8, -92]].map(([x, z], i): PlantSpot => ({ at: [x!, PLAIN - 0.1, z!], turn: i * 1.7, scale: 0.85 + chance(i) * 0.4 })), ...range(9, (i): PlantSpot => ({ at: [-132 + i * 14, PLAIN, i % 2 ? 144.8 : 131.8], turn: i, scale: 0.6 })).filter(({ at: [x, , z] }) => z > 140 || !TABLES.some(({ at }) => Math.abs(at[0] - x) < 2.6)), ...strew(90, 12, 0.95, (x, z) => x > 10 && z < 12 && offShore(x, z) < -20 && free(x, z, 4) && sunflowers(x, z) === 0 && Math.hypot(x - PEAK.x, z - PEAK.z) > 86)]
export const BUSHES = strew(2100, 1, 0.8, (x, z) => offShore(x, z) < -2.6 && free(x, z, 2) && !inTea(x, z) && sunflowers(x, z) < 0.3), FERNS = strew(900, 2, 0.85, (x, z) => byLake(x, z))
/** Where somebody can lend a hand: dry cones along the way over the spit, bushes at the end of a hedge, and potatoes that are ready. */
export const CONES: Vec3[] = [[-44.6, BELVEDERE.y, 30.2], [-48.6, BELVEDERE.y, 28], [-31, 0, 28.2], [-18, 0, 28.6], [-6, 0, 29]].map(([x, y, z]): Vec3 => [x!, (y || height(x!, z!)) + 0.02, z!])
export const TEA_BUSHES: Vec3[] = [55, 59.2, 63.4, 75].map((x): Vec3 => [x, height(x, 79.2) + 0.02, 79.2]), POTATOES: Vec3[] = [[18.2, Y, -31], [21.4, Y, -26.4], [18.8, Y, -21.4], [24.6, Y, -32.6]]
/** Rows of sweet potatoes, green above the red earth. */
export const SWEET: PlantSpot[] = range(17, (r) => range(27, (i): PlantSpot => ({ at: [FIELD.x - 10 + i * 0.86, PLAIN - 0.06 + chance(r * 27 + i) * 0.04, FIELD.z - 12 + r * 1.5], turn: r * 2 + i * 1.3, scale: 0.72 + chance(i + r * 9) * 0.3 }))).flat().filter(({ at: [x, , z] }) => !POTATOES.some((at) => Math.hypot(at[0] - x, at[2] - z) < 0.95))
export const FLOWERS: PlantSpot[] = HOMES.flatMap((home, i) => [-1.4, 2.2].map((x, k) => ({ at: inHome(home, x, -0.05, 0.5), turn: i + k, scale: 0.5 })))
const outside = (_: number, x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) > 181
export const WOODS = [scatter(700, 3, [-430, 430], [-430, -181], height, outside), scatter(420, 7, [181, 430], [-180, 300], height, outside), scatter(460, 9, [-430, -181], [-180, 300], height, outside), scatter(420, 11, [-300, 300], [181, 400], height, outside)].map((trees) => trees.map((tree) => ({ ...tree, at: [tree.at[0], tree.at[1] - 1.4, tree.at[2]] as Vec3, size: tree.size * 1.45 + 0.8 })))
const inHouse = (x: number, z: number) => HOMES.some((home) => Math.abs(x - home.x) < HOME.long / 2 + 0.6 && (home.turn ? z > home.z - 2.4 && z < home.z + HOME.deep + 0.6 : z < home.z + 2.4 && z > home.z - HOME.deep - 0.6)) || (Math.abs(x - RONG_AT[0]) < 8.6 && Math.abs(z - RONG_AT[2]) < 7)
export const grass = (x: number, z: number) => offShore(x, z) < -2.4 && !inTea(x, z) && !bare(x, z) && !inHouse(x, z) && !inLevel(TOWN, x, z, 1) && ![SPRING, BELVEDERE, LOOKOUT, FIELD, LAUNCH].some((level) => inLevel(level, x, z, 0.4)) && onWay(x, z) > 1.6 && !onRoad(x, z, 0.4) && (offShore(x, z) < -40 || noise2(x * 0.045, z * 0.045) < 0.5)

// ——— Light and life ———
export const LAMPS: Lamp[] = [
  ...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 17 })), { at: [FIRE[0], PLAIN + 1, FIRE[2]], color: '#ffb884', power: 0.8, reach: 15 }, { at: atRong(0, deck + 2, 0), color: '#ffb765', power: 0.7, reach: 12 }, ...HOMES.map((home): Lamp => ({ at: inHome(home, 0, HOME.deck + 1.7, -0.8), color: '#ffb765', power: 0.7, reach: 10 })),
  ...Object.values(COUNTERS).map(([x, y, z]): Lamp => ({ at: [x, y + 2.6, z], color: '#ffb765', power: 0.8, reach: 12 })), ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.6, 0.6), power: 0.5, reach: 9, color: '#ffc27a' }))),
]
export const POOLS: Pool[] = [{ at: [FIRE[0], PLAIN + 1.4, FIRE[2]], power: 26, reach: 20, color: '#ffa766' }, { at: atRong(2.4, deck + 1.4, 0), power: 16, reach: 12, color: '#ffb067' }, { at: [-54, PLAIN + 3.4, 132.4], power: 28, reach: 18, color: '#ffcf8a' }, { at: [-86, PLAIN + 3.4, 132.4], power: 26, reach: 17, color: '#ffcf8a' }]
export const PARKED: Parked[] = [...parkedAlong([-38, PLAIN + 0.05, 133], [-31, PLAIN + 0.05, 133], 0, 4), ...parkedAlong([-116, PLAIN + 0.05, 143], [-102, PLAIN + 0.05, 143], S, 6), ...parkedAlong([0, PLAIN + 0.03, -57], [0, PLAIN + 0.03, -52], W, 2), ...parkedAlong([34, height(34, 99) + 0.04, 99.4], [39, height(34, 99) + 0.04, 99.4], 0, 9)]
export const canDrive = (x: number, z: number) => onRoad(x, z, 0) || inLevel(TOWN, x, z, -1) || (inLevel(VILLAGE, x, z, -1) && !inHouse(x, z))

const DAY = [6, 21] as [number, number], WORK = [6, 17.5] as [number, number], NIGHT = [17.6, 23] as [number, number], towards = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.7, y, z + Math.cos(angle) * 0.7]; return { at, yaw: towards(at, [x, y, z]), look: someone(seed * 10 + i + 4100), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * W, look: { ...someone(seed), hat: false }, act, hours: [6.5, 21], meal } }
const picking = (x: number, z: number, yaw: number, seed: number): Stander => ({ at: [x, height(x, z) + 0.02, z], yaw, look: { ...someone(seed, 'woman'), hat: true }, act: 'work', hours: WORK })
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'raptor', at: [0, 60, -60], radius: 40, count: 4 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-45, 9.95, -89.1], 2590),
  ...inDress(range(7, (i): Stander => { const a = (i / 7) * Math.PI * 2 + 0.3, at: Vec3 = [FIRE[0] + Math.cos(a) * 4.4, Y, FIRE[2] + Math.sin(a) * 4.4]; return { at, yaw: towards(at, FIRE), look: { ...someone(4200 + i), shirt: i % 2 ? '#1d2233' : '#7a2620', hat: false }, act: i % 3 === 0 ? 'talk' : 'breathe', hours: NIGHT } }), EDE),
  ...inDress(group([-42, Y, -106], 3, 1), EDE), ...group([-20, Y, -84], 2, 2), ...group([-100, PLAIN + 0.1, 132.6], 3, 6), ...group([-66, PLAIN + 0.1, 144.4], 2, 7), ...group([110, Y, 82.2], 2, 8),
  // Among the tea, on the field, at the views
  picking(72, 72.4, 0.4, 4160), picking(78, 68.4, 2.6, 4163), picking(92, 105.4, 1.2, 4166), picking(100, 109.4, -1, 4169), { at: [30, PLAIN, -21.8], yaw: 1, look: { ...someone(4172, 'man'), hat: true }, act: 'work', hours: WORK }, { at: [LOOKOUT.x - 2.4, LOOKOUT.y, LOOKOUT.z - 2.4], yaw: -0.5, look: someone(4175, 'woman'), act: 'picture', hours: DAY }, { at: [LOOKOUT.x + 2.6, LOOKOUT.y, LOOKOUT.z - 1.6], yaw: 0, look: someone(4178, 'man'), act: 'sit', hours: DAY },
  { at: [LAUNCH.x - 2, LAUNCH.y, LAUNCH.z - 2.4], yaw: 1.2, look: someone(4181, 'woman'), act: 'picture', hours: WORK }, { at: [60, Y, 83], yaw: -W, look: someone(4184, 'woman'), act: 'picture', hours: DAY },
  guest(1, 1, 4190, 'eat', 'pho-kho'), guest(1, -1, 4193, 'table', 'pho-kho'), guest(2, 1, 4196, 'eat', 'pho-kho'), guest(4, 1, 4199, 'eat', 'bun-mam-cua'), guest(4, -1, 4202, 'table', 'bun-mam-cua'), guest(6, 1, 4205, 'eat', 'khoai-nuong'),
]
const up = (points: readonly Vec3[]) => points.map(([x, , z]): Vec3 => [x, height(x, z) + 0.05, z])
export const WALKS: Walk[] = [
  { points: [[-138, PLAIN + 0.1, 133.4], [-16, PLAIN + 0.1, 133.4]], count: 12, seed: 4300, hours: DAY, wide: 0.3 }, { points: [[-16, PLAIN + 0.1, 143.4], [-138, PLAIN + 0.1, 143.4]], count: 10, seed: 4330, hours: DAY, wide: 0.3 }, { points: up([[7, 0, 76], [6, 0, 42], [5, 0, 2], [6, 0, -38], [4, 0, -60]]), count: 6, seed: 4360, hours: DAY, wide: 0.8 },
  { points: up(TRAIL.slice(2, -2)), count: 5, seed: 4390, hours: WORK, wide: 0.5 }, { points: up(range(12, (i): Vec3 => [50 + i * 9, 0, 84.2])), count: 5, seed: 4420, hours: DAY, wide: 0.3 },
]

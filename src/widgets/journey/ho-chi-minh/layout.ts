import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
import { box, move, rod, slab } from '@/shared/lib/mesh-kit'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { bench, lampPosts } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { before, cables, cyclo, drawRow, drawSkyline, flowerBike, oldLamp, parkedAlong, row, rowBlocks, skyline, skylineBlocks, type Placed } from '@/shared/nature/models/street'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { post, ribbon, slopes, solid, stretches, wall } from '../kit/ways'
import { CANAL, CANAL_HALF, CITY, FAR_SHORE, land, lawn, QUAY } from './land'
import { AISLES, arch, BARGE_HALF, cathedral, coffeeStand, DRAGON_HOUSE, dragonHouse, flowerBed, MARKET, market, MONG, NAVE, noodleCart, POST, postOffice, statue, tower, TOWN_HALL, townHall, WATERBUS_HALF, yard } from './models'

const Y = CITY, UP = Y + 0.05, S = Math.PI, { offShore } = land
const between = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1

// ——— Roads ———
/** A rectangle with round corners. */
const rounded = (x0: number, x1: number, z0: number, z1: number, r: number): Vec3[] => ([[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]] as const).flatMap(([cx, cz, k]) => range(7, (i): Vec3 => { const a = (k + i / 6) * (S / 2); return [cx + Math.cos(a) * r, UP, cz + Math.sin(a) * r] }))
const BIG = rounded(-30, 80, -63, 63, 11), WALKING = rounded(-19, 68, -13, 13, 6), CHURCH_ROAD = rounded(-160, -78, -84, -42, 9)
export const ROADS: Road[] = [
  { points: BIG, closed: true, bikes: 46, cars: 8, buses: 2, lanes: { bike: 3.3, car: 1.9, bus: 1.9 }, pace: 0.8 }, { points: WALKING, closed: true, oneWay: true, bikes: 13, cars: 3, pace: 0.7 }, { points: CHURCH_ROAD, closed: true, bikes: 14, cars: 3, lanes: { bike: 2.8, car: 1.7 }, pace: 0.7 },
]
const closed = (points: Vec3[]) => [...points, points[0]!]

// ——— Houses ———
const CITY_LOOK = { styles: ['modern', 'french', 'modern', 'modern'] as const, walls: ['#e6d9b8', '#d8c49a', '#b9cad0', '#e0b98c', '#cfd8c8', '#e8c8b0', '#d9d4c6'], shutters: ['#3f5a6a', '#5a3a2a', '#2f5d4a', '#6a3a3a'], awnings: ['#c8412f', '#1f6f94', null, '#2f7d55', '#e0a02c'] }
const street = (from: [number, number], to: [number, number], depth: number, seed: number, floors: [number, number] = [3, 5]) => row({ from, to, y: Y, depth, floors, goods: ['cafe', 'silk', 'books', 'fruit', 'hats', null, 'flowers'], width: [4.4, 7], seed, ...CITY_LOOK })
const alley = (from: [number, number], to: [number, number], depth: number, seed: number) => row({ from, to, y: Y, depth, floors: [2, 3], goods: ['cafe', 'sacks', null, 'fruit', 'pots', null], width: [3.2, 4.4], seed, ...CITY_LOOK })
export const ROWS: Placed[][] = [
  street([-22, -20], [72, -20], 8, 21), street([72, 20], [-22, 20], 9, 22), street([72, -56], [-22, -56], 8, 23), street([-22, -71], [72, -71], 9, 24), street([-22, 55], [72, 55], 9, 25), street([72, 71], [37, 71], 9, 26), street([23, 71], [-22, 71], 9, 27),
  alley([72, -35], [39, -35], 7, 28), alley([15, -35], [-22, -35], 7, 29), alley([-22, -41.5], [72, -41.5], 6.5, 30), street([-38, 56], [-38, 34], 10, 31), street([37, 86.5], [72, 86.5], 6.5, 35), street([-22, 86.5], [23, 86.5], 6.5, 36), street([-60, 114], [-120, 114], 8, 32), street([-122, 53], [-52, 53], 9, 33), street([-132, 106], [-132, 60], 10, 34),
]
const GLASS = ['#a9c4cc', '#8fb0bd', '#c9d3d6', '#b7c4c0', '#dfe3e0', '#9db4c4']
/** Towers of today, behind the old fronts. */
export const TOWERS: { at: [number, number]; size: [number, number, number]; kind: number; wall: string }[] = [
  { at: [2, 37.6], size: [17, 96, 14], kind: 1, wall: GLASS[0]! }, { at: [31, 37.6], size: [15, 132, 14], kind: 2, wall: GLASS[1]! }, { at: [58, 37.6], size: [16, 74, 14], kind: 0, wall: GLASS[4]! }, { at: [8, -90], size: [20, 88, 16], kind: 0, wall: GLASS[2]! }, { at: [46, -92], size: [18, 118, 18], kind: 1, wall: GLASS[5]! }, { at: [-100, -8], size: [22, 46, 26], kind: 0, wall: GLASS[4]! }, { at: [-132, 6], size: [20, 72, 20], kind: 2, wall: GLASS[3]! },
  { at: [-78, 38], size: [18, 58, 12], kind: 0, wall: GLASS[2]! }, { at: [-110, 38], size: [16, 84, 12], kind: 1, wall: GLASS[0]! }, { at: [10, 150], size: [24, 64, 20], kind: 0, wall: GLASS[5]! }, { at: [-26, 172], size: [22, 92, 20], kind: 2, wall: GLASS[2]! }, { at: [74, -128], size: [22, 150, 22], kind: 2, wall: GLASS[1]! }, { at: [16, -132], size: [24, 104, 20], kind: 1, wall: GLASS[3]! }, { at: [-40, -122], size: [24, 82, 20], kind: 0, wall: GLASS[0]! },
]
/** Across the river, and one that stands far above all others up the river. */
const ACROSS = [...range(16, (i) => ({ at: [FAR_SHORE + 46 + chance(i) * 120, -210 + i * 27] as [number, number], size: [18 + chance(i + 4) * 12, 40 + chance(i * 3 + 9) ** 2 * 130, 18] as [number, number, number], kind: i % 3, wall: GLASS[(i * 5) % 6]! })), { at: [40, -430] as [number, number], size: [42, 330, 42] as [number, number, number], kind: 2, wall: '#a9c0cc' }, { at: [-20, -380] as [number, number], size: [30, 140, 26] as [number, number, number], kind: 0, wall: GLASS[4]! }, { at: [96, -360] as [number, number], size: [30, 170, 28] as [number, number, number], kind: 1, wall: GLASS[1]! }]
const FAR = skyline({ from: 118, to: 760, y: Y, count: 760, seed: 9, floors: [2, 13], walls: ['#e6e2d6', '#d8c49a', '#c2ccd0', '#e0c8a4', '#d5dccf', '#d9d4c6'], keep: (x, z) => x < 90 && !between(x, z, -172, 100, -140, 200) && offShore(x, z) < -16 && !(z > 118 && z < 172 && x < -20) && [...TOWERS, ...ACROSS].every(({ at }) => Math.hypot(at[0] - x, at[1] - z) > 28) })
const NEAR: ReturnType<typeof skyline> = ([[-20, -100, 14, 20, 16], [28, -98, 12, 28, 14], [68, -92, 12, 24, 20], [-60, -116, 16, 22, 14], [-140, -112, 14, 18, 18], [-20, 150, 18, 16, 14], [-60, 178, 24, 26, 18], [16, 184, 26, 20, 16], [-100, 182, 26, 30, 18], [-152, 40, 18, 24, 30], [-152, 100, 16, 30, 34]] as const).map(([x, z, w, high, d], i) => ({ at: [x, Y, z], size: [w, high, d], turn: 0, wall: CITY_LOOK.walls[i % 7]!, tiled: false }))

// ——— Great buildings ———
const MARKET_AT: Vec3 = [-64, Y, 84], POST_AT: Vec3 = [-100, Y, -94.6], CHURCH_AT: Vec3 = [-102, Y, -63], HALL_AT: Vec3 = [-52, Y, 0], DRAGON_AT: Vec3 = [74, Y, 152], STATUE: Vec3 = [-89, Y, -63]
/** A place in the market: metres to the right of someone who looks out of the gate, and out of it. */
export const inMarket = (x: number, y: number, z: number): Vec3 => [MARKET_AT[0] + z, Y + y, MARKET_AT[2] - x]
const inHouse = (x: number, y: number, z: number): Vec3 => [DRAGON_AT[0] + z, Y + y, DRAGON_AT[2] - x]
const marketWalls = (): Block[] => {
  const { w, d, gate } = MARKET, thing = (x: number, z: number, wide: number, deep: number, high = 4.6) => wall(inMarket(x, 0, z), [deep, high, wide])
  return [...[-1, 1].flatMap((k) => [thing(k * (w + 14) / 4, -0.2, (w - 14) / 2, 0.5), thing(k * (w + gate) / 4, -d + 0.2, (w - gate) / 2, 0.5), thing(k * 4.85, 0.4, 4.3, 1.7, 7), ...[-1, 1].map((n) => thing(k * (w / 2 - 0.2), -d / 2 + n * (d + gate) / 4, 0.5, (d - gate) / 2)), ...range(7, (i) => [8.4, 14].map((x) => post(inMarket(k * x, 0, -6.5 - i * 7.5), 0.3, 6))).flat()]), ...AISLES.map(([x, from, to]) => thing(x, (from + to) / 2, 1.6, from - to, 1.6))]
}
const RAMP: Vec3[][] = [[[MONG.x, Y, MONG.z0 - 10], [MONG.x, MONG.deck, MONG.z0 - 1]], [[MONG.x, Y, MONG.z1 + 10], [MONG.x, MONG.deck, MONG.z1 + 1]]]

// ——— River ———
const PIERS = [-6, 152]
export const STOPS: Stop[] = PIERS.map((z, i) => ({ name: i ? t('Bến Nhà Rồng') : t('Bến Bạch Đằng'), berth: [108, z], ashore: { position: [103, 0.94, z], yaw: -S / 2 } }))
export const WAY: [number, number][] = [[108, -6], [108.4, -26], [120, -52], [150, -76], [186, -66], [204, -30], [206, 30], [200, 100], [178, 160], [146, 184], [118, 180], [108.6, 166], [108, 152], [109, 130], [112, 90], [110, 30]]
export const FLEET: Vessel[] = [
  { kind: 'barge', x: 160, z: 40, yaw: 0, half: BARGE_HALF, round: { rx: 16, rz: 84, speed: 1.6, start: 1 } }, { kind: 'barge', x: 222, z: -60, yaw: S / 2, half: BARGE_HALF }, { kind: 'barge', x: 223, z: 96, yaw: -S / 2, half: BARGE_HALF }, { kind: 'waterbus', x: 105.2, z: -40, yaw: S / 2, half: WATERBUS_HALF },
  { kind: 'ghe', x: 84, z: 113, yaw: 0.05, half: [4.4, 1.3] }, { kind: 'ghe', x: 66, z: 103.6, yaw: S, half: [4.4, 1.3] }, { kind: 'ghe', x: 4, z: 111, yaw: 0.35, half: [4.4, 1.3], crew: 3 }, { kind: 'sampan', x: 60, z: 108, yaw: 0, half: [3.45, 0.98], round: { rx: 18, rz: 1.6, speed: 0.7, start: 0 }, crew: 5 },
]
const quays: { from: Vec3; to: Vec3; side: 1 | -1 }[] = [...[[-174, 98], [118, 206]].flatMap(([a, b]) => stretches(a!, b!, PIERS)).map(([a, b]) => ({ from: [QUAY, Y, a] as Vec3, to: [QUAY, Y, b] as Vec3, side: 1 as const })), ...[-1, 1].flatMap((k) => range(CANAL.length - 1, (i) => { const a = CANAL[i]!, b = CANAL[i + 1]!, along = (p: Vec3, q: Vec3) => { const long = Math.hypot(q[0] - p[0], q[2] - p[2]); return [-(q[2] - p[2]) / long, (q[0] - p[0]) / long] as const }, [nx, nz] = along(a, b), out = k * (CANAL_HALF + 0.1); return { from: [Math.min(a[0] + nx * out, 100.4), Y, a[2] + nz * out] as Vec3, to: [b[0] + nx * out, Y, b[2] + nz * out] as Vec3, side: 1 as const } }))]
const quayWall = ({ from, to }: (typeof quays)[number]) => { const long = Math.hypot(to[0] - from[0], to[2] - from[2]) + 0.6, turn: Vec3 = [0, Math.atan2(-(to[2] - from[2]), to[0] - from[0]), 0], x = (from[0] + to[0]) / 2, z = (from[2] + to[2]) / 2; return [box(long, 4.6, 0.8, '#9d968a', { at: [x, Y - 2.28, z], turn, surface: 'stone' }), box(long + 0.06, 0.16, 1.3, '#c4bcab', { at: [x, Y + 0.03, z], turn, surface: 'concrete' })] }
const guard = (z0: number, z1: number, gaps: number[]) => { const cuts = [z0, ...gaps.flatMap((z) => [z - 2.6, z + 2.6]), z1]; return range(cuts.length / 2, (i): [Vec3, Vec3] => [[QUAY - 0.7, Y, cuts[i * 2]!], [QUAY - 0.7, Y, cuts[i * 2 + 1]!]]) }
const GUARDS = [...guard(-110, 96, [PIERS[0]!]), ...guard(124, 196, [PIERS[1]!])]

// ——— Things to use ———
export const COUNTERS = { vot: [20, UP, -30.4] as Vec3, tam: [27, UP, -30.4] as Vec3, hutieu: [34, UP, -30.4] as Vec3 }, STALL: Vec3 = [-46, Y, 71], CLOTH: Vec3 = [-57.6, Y, 77]
export const TABLES: Table[] = [
  { at: [23.5, UP, -33.4], foodId: 'ca-phe-vot', view: S * 0.86, chairs: '#c23a2c' }, { at: [30.5, UP, -33.4], foodId: 'com-tam', view: S * 0.86, chairs: '#2d63a8' }, { at: [37, UP, -33.6], foodId: 'hu-tieu', view: S * 1.14, chairs: '#2f7d55' }, { at: [17.4, UP, -33.6], chairs: '#c23a2c' }, { at: [89, UP, 22], chairs: '#2d63a8' }, { at: [89, UP, 28], chairs: '#c23a2c' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'cho-ben-thanh': { at: [-52, UP, 98], turn: -S / 2 }, 'buu-dien': { at: [-88, UP, -89.8], turn: S }, 'nha-tho-duc-ba': { at: [-84, UP, -72], turn: -S / 2 }, 'toa-nha-uy-ban': { at: [-40, UP, 12], turn: -S / 2 }, 'ben-nha-rong': { at: [84, UP, 138], turn: -S / 2 }, 'cau-mong': { at: [34.6, UP, 90.5], turn: 0 },
}
export const BENCHES = [{ at: [0, UP, 0] as Vec3, yaw: S / 2 }, { at: [36, UP, 0] as Vec3, yaw: -S / 2, taken: true }, { at: [96.6, UP, -20] as Vec3, yaw: -S / 2 }, { at: [96.6, UP, 14] as Vec3, yaw: -S / 2 }, { at: [96.6, UP, 40] as Vec3, yaw: -S / 2, taken: true }, { at: [-60, UP, -45] as Vec3, yaw: S / 2 }, { at: [92, UP, 160] as Vec3, yaw: -S / 2 }]
const BEDS: [x: number, long: number, z: number][] = [[12, 18, 0], [52, 18, 0], /* in front of Nhà Rồng */ [85.4, 7, 144.6], [85.4, 7, 159.4]], CYCLOS: [Vec3, number][] = [[[-48, UP, 104], 0.4], [[-51, UP, 105], 0.6], [[-74, UP, -52], 1.4]]

const STREET_LAMPS: Vec3[] = [...range(8, (i) => [[-16 + i * 12, Y, 8.8], [-16 + i * 12, Y, -8.8]] as Vec3[]).flat(), ...range(6, (i): Vec3 => [-14 + i * 15, Y, -57.4]), ...range(6, (i): Vec3 => [-14 + i * 15, Y, 69]), ...range(9, (i): Vec3 => [86.6, Y, -96 + i * 23]), ...range(4, (i): Vec3 => [-36.6, Y, -52 + i * 34])], OLD_LAMPS: Vec3[] = [[-46, Y, 66], [-46, Y, 95], [-46, Y, 108], [-76, Y, -88.6], [-122, Y, -89], [-91, Y, -72], [-91, Y, -54], [-42, Y, -14], [-42, Y, 18], [88, Y, 126], [88, Y, 172], [81.6, Y, 147.6], [81.6, Y, 156.4], [25.4, Y, 90], [34.6, Y, 130]]
export const BLOCKS: Block[] = [
  ...[...STREET_LAMPS, ...OLD_LAMPS].map((at) => post(at, 0.24, 3.6)),
  ...ROWS.flatMap(rowBlocks), ...skylineBlocks(NEAR), ...TOWERS.map(({ at: [x, z], size: [w, high, d] }) => wall([x, Y, z], [w, high, d])), ...marketWalls(), wall([POST_AT[0] - 14.5, Y, POST_AT[2] - POST.d / 2], [17, 9.6, POST.d]), wall([POST_AT[0] + 14.5, Y, POST_AT[2] - POST.d / 2], [17, 9.6, POST.d]), ...[-1, 1].map((k) => wall([POST_AT[0] + k * 5.7, Y, POST_AT[2] + 1], [2.6, 9, POST.porch])), wall([POST_AT[0], Y, POST_AT[2] - POST.d], [12, 8, 0.6]), ...[-1, 1].map((k) => wall([POST_AT[0] + k * 5, Y, POST_AT[2] - 15.6], [1.2, 2.2, 31])), ...[-12, -20].map((z) => wall([POST_AT[0], Y, POST_AT[2] + z], [3.2, 1, 4.8])),
  wall([CHURCH_AT[0] - NAVE.d / 2, Y, CHURCH_AT[2]], [NAVE.d + 4, 12, NAVE.w + 5]), wall([CHURCH_AT[0] + 0.4, Y, CHURCH_AT[2]], [7, 12, 20.2]), wall([CHURCH_AT[0] - NAVE.d - 3, Y, CHURCH_AT[2]], [9, 10, 14]), post(STATUE, 7, 3), wall([HALL_AT[0] - TOWN_HALL.d / 2 + 1.6, Y, 0], [TOWN_HALL.d + 3.4, 12, TOWN_HALL.w + 0.8]), wall([DRAGON_AT[0] - DRAGON_HOUSE.d / 2, Y, DRAGON_AT[2]], [DRAGON_HOUSE.d, 9, DRAGON_HOUSE.w]), wall(inHouse(0, 0, 2.4), [5.2, 2.4, 5]),
  solid([MONG.x, MONG.deck - 0.3, (MONG.z0 + MONG.z1) / 2], [MONG.half * 2 + 0.6, 0.3, MONG.z1 - MONG.z0 + 2.4], '#8a6a48', { hidden: true }), ...RAMP.flatMap((ramp) => slopes(ramp, 4.4)), ...[-1, 1].flatMap((k) => [wall([MONG.x + k * (MONG.half + 0.2), MONG.deck, (MONG.z0 + MONG.z1) / 2], [0.3, 1.2, MONG.z1 - MONG.z0]), ...RAMP.map(([low, high]) => wall([MONG.x + k * 2.3, Y, (low![2] + high![2]) / 2], [0.2, 4, 9]))]),
  ...PIERS.flatMap((z) => [solid([103, 0.72, z], [5, 0.2, 7], '#8a7257'), ...slopes([[QUAY - 1.6, UP, z], [101.6, 0.92, z]], 3.4)]), ...GUARDS.map(([a, b]) => wall([a[0], Y, (a[2] + b[2]) / 2], [0.15, 1.1, b[2] - a[2]])), ...BEDS.map(([x, long, z]) => wall([x, Y, z], [long, 0.7, 2.4])), ...CYCLOS.map(([at]) => post(at, 1.3, 1)),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), ...Object.values(COUNTERS).map((at) => wall(at, [2.5, 2.3, 0.9])), wall(STALL, [2.6, 2.3, 1]), wall(CLOTH, [1, 1, 2.6]),
]

// ——— Scenery ———
const tiled = (x0: number, x1: number, z0: number, z1: number, color: string, lift = 0.03) => box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, Y + lift - 0.025, (z0 + z1) / 2], surface: 'tiles' })
const asphalt = (points: Vec3[], wide: number) => ribbon(points, wide, '#4c4e50', 'asphalt', -0.005)
/** A bulb over the alley, every few metres. */
const BULBS: Vec3[] = range(9, (i): Vec3 => [-16 + i * 10.4, Y + 3.5, -38 + (i % 2 ? 0.8 : -0.8)])
const WIRES = [range(7, (i): Vec3 => [-20 + i * 15, Y, -36.2]), range(7, (i): Vec3 => [-20 + i * 15, Y, -40.4]), range(6, (i): Vec3 => [-18 + i * 17, Y, 69.8])]
export const SCENERY: Part[] = [
  part('market', false, 260, () => move(market(), { at: MARKET_AT, turn: [0, S / 2, 0] })), part('post office', false, 260, () => move(postOffice(), { at: POST_AT })), part('cathedral', false, 420, () => [...move(cathedral(), { at: CHURCH_AT, turn: [0, S / 2, 0] }), ...move(statue(), { at: STATUE, turn: [0, S / 2, 0] })]), part('town hall', false, 340, () => move(townHall(), { at: HALL_AT, turn: [0, S / 2, 0] })), part('dragon house', false, 340, () => move(dragonHouse(), { at: DRAGON_AT, turn: [0, S / 2, 0] })),
  part('arch bridge', false, 300, () => [...arch(), ...RAMP.map(([low, high]) => { const long = Math.hypot(high![2] - low![2], high![1] - low![1]); return box(4.6, 0.3, long + 0.3, '#a39a88', { at: [MONG.x, (low![1] + high![1]) / 2 - 0.12, (low![2] + high![2]) / 2], turn: [-Math.atan((high![1] - low![1]) / (high![2] - low![2])), 0, 0], surface: 'concrete' }) }), ...RAMP.flatMap(([low, high]) => [-1, 1].map((k) => { const out = Math.sign(high![2] - low![2]), long = Math.abs(high![2] - low![2]); return slab([[0, -0.1], [out * long, -0.1], [out * long, high![1] - low![1]], [0, 0]], 0.3, '#a39a88', { at: [MONG.x + k * 2.15 + 0.15, low![1], low![2]], turn: [0, -S / 2, 0], surface: 'stone' }) })), ...RAMP.flatMap(([low, high]) => [-1, 1].map((k) => box(0.12, 0.12, 9.6, '#4f8a78', { at: [MONG.x + k * 2.25, (low![1] + high![1]) / 2 + 1, (low![2] + high![2]) / 2], turn: [-Math.atan((high![1] - low![1]) / (high![2] - low![2])), 0, 0] })))]),
  ...ROWS.map((houses, i) => part(`street ${i}`, true, 95, () => drawRow(houses), () => drawRow(houses, true))), part('towers', true, 2000, () => [...TOWERS, ...ACROSS].flatMap(({ at: [x, z], size: [w, high, d], kind, wall: paint }) => move(tower(w, d, high, paint, kind), { at: [x, Y, z] }))), part('skyline', true, 2000, () => drawSkyline([...FAR, ...NEAR])),
  part('quay', false, 500, () => [...quays.flatMap(quayWall), ...PIERS.map((z) => box(0.8, 3.4, 4.2, '#9d968a', { at: [QUAY, Y - 2.88, z], surface: 'stone' }))]), part('guards', true, 140, () => GUARDS.flatMap(([a, b]) => railing(a, b, '#dfe2e0', 2.6))), part('piers', true, 220, () => PIERS.flatMap((z) => [...steps(z), box(4.6, 0.12, 6.4, '#e9a922', { at: [102.8, 3.7, z] }), ...[-1, 1].flatMap((k) => [100.9, 104.7].map((x) => rod(0.06, 0.06, 2.8, '#f1eadb', { at: [x, 2.3, z + k * 2.9] }, 8))), ...range(3, (i) => rod(0.16, 0.18, 4, '#6a5238', { at: [101 + i * 1.8, -0.9, z + 3.3], surface: 'trunk' }, 8))])),
  part('ground', false, 500, () => [asphalt(closed(BIG), 11), asphalt(closed(WALKING), 7), asphalt(closed(CHURCH_ROAD), 8.6), asphalt([[-78, UP, -63], [-35, UP, -63]], 9), asphalt([[80, UP, -58], [80, UP, -170]], 10), tiled(-52, -35.6, -34, 34, '#b7aea0'), tiled(-16, 65, -9.4, 9.4, '#c4b8a4', 0.05), tiled(-24.4, 74.4, 16.4, 20, '#b0a798'), tiled(-24.4, 74.4, -20, -16.4, '#b0a798'), tiled(-24.4, 74.4, -57.4, -56, '#b0a798'), tiled(-24.4, 74.4, -71, -68.6, '#b0a798'), tiled(-24.4, 74.4, 55, 57.4, '#b0a798'), tiled(-24.4, 74.4, 68.6, 71, '#b0a798'), tiled(-24.4, 74.4, -41.5, -35, '#8f897e'), tiled(15, 39, -35, -28, '#9a9184'), tiled(-125, -35.6, 57, 114, '#b0a798'), tiled(85.6, 92.6, -172, 96, '#c4b8a4'), tiled(96.4, 99.8, -172, 96, '#c4b8a4'), tiled(-123, -74, -94, -88.4, '#b7aea0'), tiled(-101, -83, -79, -47, '#b7aea0'), tiled(27, 99.6, 128, 133, '#b7aea0'), tiled(80, 99.6, 133, 172, '#b7aea0'), tiled(24, 36, 71, 90, '#b0a798'), tiled(-24, 74.4, 86.5, 90, '#b0a798'), tiled(-35.6, -24.4, 68.6, 112, '#b0a798')]),
  part('walking street', true, 170, () => [...BEDS.slice(0, 2).flatMap(([x, long, z], i) => flowerBed([x, Y, z], long, i * 3)), ...flowerBike([-44, UP, 78], 0.4, 4), ...flowerBike([88.4, UP, 6], 1.5, 9)]), part('yard of flowers', false, 170, () => BEDS.slice(2).flatMap(([x, long, z], i) => flowerBed([x, Y, z], long, i * 3 + 7))), part('street lamps', true, 200, () => lampPosts(STREET_LAMPS)), part('old lamps', false, 160, () => OLD_LAMPS.flatMap(oldLamp)), part('wires', true, 110, () => [...WIRES.flatMap((line) => cables(line)), ...BULBS.flatMap(([x, y, z]) => [rod(0.09, 0.07, 0.16, '#ffdf9e', { at: [x, y, z], surface: 'lamp' }, 8), box(0.02, 0.02, 6.4, '#1d1d1d', { at: [x, y + 0.1, -38.2] })])]),
  part('yard', true, 60, () => yard([27, UP, -28.05], 24)), part('stands', true, 90, () => [...coffeeStand(COUNTERS.vot), ...riceStand(COUNTERS.tam), ...noodleCart(COUNTERS.hutieu), ...coffeeStand(STALL), ...move([box(2.6, 0.8, 1, '#7a5636', { at: [0, 0.4, 0], surface: 'planks' }), ...range(14, (i) => rod(0.09, 0.09, 0.95, ['#c23a2c', '#e0a032', '#2f6d6a', '#7a3a78', '#3f7a3a', '#c9607a', '#2d63a8'][(i * 3) % 7]!, { at: [-1.12 + (i % 7) * 0.37, 0.9 + Math.floor(i / 7) * 0.17, 0], turn: [S / 2, 0, 0] }, 9))], { at: CLOTH, turn: [0, S / 2, 0] })]),
  part('cyclos', false, 90, () => CYCLOS.flatMap(([at, turn], i) => cyclo(at, turn, ['#a8322a', '#2f5f7a', '#3f6a3a'][i]))), part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))), part('benches', true, 100, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))),
]
function steps(z: number) { return range(6, (i) => box(0.42, 0.16, 3.4, '#a39a88', { at: [QUAY - 1.2 + i * 0.44, Y - 0.1 - i * 0.2, z], surface: 'stone' })) }
/** Charcoal with pork ribs on it, a glass case with skin and egg cake, a pot of broken rice. The cook stands on the +z side. */
function riceStand(at: Vec3) {
  return move([box(2.4, 0.85, 0.85, '#c9d3d2', { at: [0, 0.42, 0], surface: 'steel' }), box(1, 0.24, 0.5, '#3a3430', { at: [-0.6, 0.97, 0], surface: 'steel' }), box(0.9, 0.03, 0.42, '#ff7a2a', { at: [-0.6, 1.08, 0], surface: 'lamp' }), ...range(9, (i) => box(0.045, 0.02, 0.5, '#8a8f92', { at: [-1 + i * 0.1, 1.12, 0] })), ...range(5, (i) => rod(0.09, 0.1, 0.03, i % 2 ? '#a8561f' : '#8a3f1a', { at: [-0.98 + i * 0.19, 1.15, (i % 2) * 0.14 - 0.07], scale: [1, 1, 1.4] }, 10)), box(0.8, 0.42, 0.55, '#cfdcd8', { at: [0.3, 1.08, 0], surface: 'glass' }), ...range(6, (i) => box(0.1, 0.06, 0.2, i % 2 ? '#e8b84a' : '#e0c8a0', { at: [0.02 + i * 0.11, 0.95, -0.28] })), rod(0.24, 0.22, 0.36, '#b9c0c4', { at: [0.95, 1.04, 0.05], surface: 'steel' }, 18), rod(0.21, 0.21, 0.02, '#f4efe0', { at: [0.95, 1.22, 0.05], surface: 'concrete' }, 16), box(2.8, 0.05, 1.9, '#2d63a8', { at: [0, 2.45, 0.05], turn: [-0.1, 0, 0], surface: 'stripes' }), ...[-1.25, 1.25].map((x) => rod(0.03, 0.03, 2.4, '#aab2b5', { at: [x, 1.2, 0.42] }, 6)), rod(0.09, 0.09, 0.05, '#ffe3ae', { at: [0, 2.2, 0], surface: 'lamp' }, 8)], { at })
}

// ——— Plants ———
const spot = (x: number, z: number, i: number, scale: number): PlantSpot => ({ at: [x, Y - 0.08, z], turn: i * 2.4, scale: scale * (0.85 + chance(i) * 0.3) })
export const TREES: PlantSpot[] = [
  ...range(9, (i) => [spot(-12 + i * 10, -7, i, 0.72), spot(-12 + i * 10, 7, i + 20, 0.72)]).flat().filter(({ at: [x] }) => Math.abs(x - 28) > 6), ...range(26, (i) => spot(FAR_SHORE + 6 + chance(i + 5) * 5, -190 + i * 15, i + 110, 1.3)), ...range(22, (i) => spot(94.6, -160 + i * 11.8, i + 40, 0.95)).filter(({ at: [, , z] }) => Math.abs(z + 6) > 5 && z < 96), ...([[-60, -40], [-70, -48], [-56, -52], [-48, -78], [-60, -84], [-70, -76], [-84, -26], [-90, 16], [-116, -26], [-116, 20], [-84, 28], [-140, -26], [44, 126], [48, 142], [44, 166], [52, 184], [72, 186], [90, 186], [90, 122], [70, 124], [95, 176], [94, 168], [-18, 94], [-4, 94], [10, 94], [50, 94], [66, 94], [82, 94], [-150, -100], [-134, -124]] as const).map(([x, z], i) => spot(x, z, i + 70, 1.1)),
]
export const FRANGIPANIS: PlantSpot[] = ([[-126, -90], [-74, -90], [-44, 24], [-44, -24], [84, 174], [81, 125.4], [83, 138.4], [83, 165.8]] as const).map(([x, z], i) => spot(x, z, i, 0.75))
export const BLOOMS: PlantSpot[] = [...range(16, (i) => spot(-104 - i * 3, i % 2 ? -48.6 : -77.4, i, 0.45)), ...range(12, (i) => spot(-49.4, -26 + i * 4.8, i + 30, 0.5)).filter(({ at: [, , z] }) => Math.abs(z) > 6), ...range(10, (i) => spot(16.4 + i * 0.9 + (i > 4 ? 14 : 0), -28.6, i + 50, 0.3)), ...range(12, (i) => spot(80.6, 134 + i * 3.2, i + 70, 0.45)).filter(({ at: [, , z] }) => Math.abs(z - 152) > 5)]
/** Leaves between the flowers of the beds. */
export const CARPETS: PlantSpot[] = BEDS.flatMap(([x, long, z], n) => range(Math.floor(long / 0.62) * 3, (i): PlantSpot => ({ at: [x - long / 2 + 0.5 + Math.floor(i / 3) * 0.62, Y + 0.44, z + ((i % 3) - 1) * 0.66], turn: i * 2.1 + n, scale: 0.72 + chance(i + n) * 0.2 })))
export const grass = (x: number, z: number) => lawn(x, z) && offShore(x, z) < -2 && !between(x, z, 27, 100, 127, 134) && !between(x, z, 79, 100, 127, 173) && !between(x, z, 53, 82, 132, 172) && ![...TOWERS].some(({ at, size }) => Math.abs(at[0] - x) < size[0] / 2 + 0.6 && Math.abs(at[1] - z) < size[2] / 2 + 0.6)

// ——— Light and life ———
export const LAMPS: Lamp[] = [
  ...STREET_LAMPS.map(([x, y, z]): Lamp => ({ at: [x, y + 4.6, z], reach: 17 })), ...OLD_LAMPS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 15 })), ...BULBS.map((at): Lamp => ({ at, reach: 9, power: 0.8, color: '#ffcf8a' })), ...AISLES.flatMap(([x, from, to]) => range(3, (i): Lamp => ({ at: inMarket(x, 2.9, from - ((from - to) * (i + 0.5)) / 3), reach: 9, power: 0.8, color: '#ffe6bc' }))), ...range(4, (i): Lamp => ({ at: [POST_AT[0], Y + 5, POST_AT[2] - 4 - i * 8], reach: 15, power: 0.9, color: '#ffe0b0' })),
  ...Object.values(COUNTERS).map(([x, y, z]): Lamp => ({ at: [x, y + 2.2, z - 0.6], reach: 8, power: 0.8, color: '#ffd9a0' })), ...PIERS.map((z): Lamp => ({ at: [102.8, 3.4, z], reach: 10 })), { at: [HALL_AT[0] + 6, Y + 6, 0], reach: 30, power: 1.1, color: '#ffd08a' }, { at: [HALL_AT[0] + 6, Y + 6, 18], reach: 24, color: '#ffd08a' }, { at: [HALL_AT[0] + 6, Y + 6, -18], reach: 24, color: '#ffd08a' }, { at: inMarket(0, 6, 8), reach: 22, color: '#ffd9a0' }, { at: inHouse(0, 3, 4), reach: 18, color: '#ffc98a' }, { at: [CHURCH_AT[0] + 8, Y + 4, CHURCH_AT[2]], reach: 22, color: '#ffd9b0' },
  ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.7, 0.8), power: 0.6, reach: 9, color: '#ffc98a' }))),
]
export const POOLS: Pool[] = [{ at: [27, Y + 3.4, -34], power: 13, reach: 18, color: '#ffd29a' }, { at: [POST_AT[0], Y + 6, POST_AT[2] - 14], power: 60, reach: 30, color: '#ffe0b0' }, { at: inMarket(0, 5, -15), power: 46, reach: 26, color: '#ffe6bc' }, { at: [HALL_AT[0] + 9, Y + 5, 0], power: 90, reach: 40, color: '#ffcf8a' }]
export const GLINTS = [...STREET_LAMPS.filter((_, i) => i % 2 === 0).map(([x, y, z]) => ({ at: [x, y + 4.6, z] as Vec3 })), ...ACROSS.slice(0, 16).map(({ at: [x, z], size: [, high] }) => ({ at: [x, Math.min(high, 60), z] as Vec3 }))]
export const PARKED: Parked[] = [...parkedAlong([-36, UP, 64], [-36, UP, 74], -S / 2, 1), ...parkedAlong([-10, UP, -40.6], [2, UP, -40.6], 0, 2), ...parkedAlong([44, UP, -40.6], [56, UP, -40.6], 0, 3), ...parkedAlong([86.6, UP, 34], [86.6, UP, 46], S / 2, 4), ...parkedAlong([-120, UP, -90], [-112, UP, -90], S, 5)]
export const canDrive = (x: number, z: number) => (between(x, z, -36, 86, -69, 69) && !between(x, z, -24, 74, -57, 57)) || between(x, z, -25, 75, -16.6, 16.6) || between(x, z, -165, -35, -89, -37.6) || between(x, z, -62, -35, 57, 113) || (x > 74.6 && x < 92 && z < 96 && z > -170)

const DAY = [6, 21.5] as [number, number], LATE = [6, 24] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, z]: [number, number], count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * S * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.7, UP, z + Math.cos(angle) * 0.7]; return { at, yaw: facing(at, [x, UP, z]), look: someone(seed * 10 + i + 3100), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (S / 2), look: { ...someone(seed), hat: false }, act, hours: LATE, meal } }
/** Sellers in the market stand behind their stalls, buyers in the aisles. */
const trade = (x: number, z: number, side: 1 | -1, seed: number, seller: boolean): Stander => ({ at: inMarket(x, 0.05, z), yaw: side > 0 ? S : 0, look: someone(seed, seller ? 'woman' : undefined), act: seed % 2 ? 'talk' : 'breathe', hours: [6, 19] })
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'swift', at: [-60, 40, -40], radius: 40, count: 12 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-44.5, 2.23, 92.9], 2800),
  ...daily([-12.9, 2.2, 36.3], 2835),
  ...group([-44, 84], 3, 1), ...group([-40, 5], 3, 2), ...group([14, -5], 3, 3, LATE), ...group([46, 4.6], 4, 4, LATE), ...group([-90, -91.4], 3, 5), ...group([-86, -58], 2, 6), ...group([88, -14], 3, 7, LATE), ...group([88, 142], 2, 8), ...group([-100, -101], 2, 9), ...group([4, -38.4], 2, 10, LATE), ...group([60, -38.4], 3, 11, LATE), ...group([32, 131.4], 2, 12),
  { at: [-83.4, UP, -66], yaw: S / 2, look: someone(3230, 'woman'), act: 'picture', hours: DAY }, { at: [-38, UP, -4], yaw: S / 2, look: someone(3233, 'man'), act: 'picture', hours: LATE }, { at: [97.4, UP, 4], yaw: -S / 2, look: someone(3236, 'woman'), act: 'picture', hours: DAY }, { at: [-97.6, UP, -112], yaw: 0, look: someone(3239, 'man'), act: 'phone', hours: DAY },
  ...[[-13.9, -12, 1], [-13.9, -40, -1], [3, -16, 1], [-3, -40, -1], [13.9, -20, -1], [13.9, -45, 1], [3.2, -46, 1], [-3.2, -10, -1]].map(([x, z, side], i) => trade(x!, z!, side as 1 | -1, 3250 + i * 3, i % 2 === 0)), ...[BENCHES[1]!, BENCHES[4]!].map(({ at, yaw }, i): Stander => ({ at, yaw, look: someone(3280 + i, i ? 'man' : 'woman'), act: 'sit', hours: LATE })),
  guest(3, 1, 3290, 'table', 'ca-phe-vot'), guest(3, -1, 3293, 'table', 'ca-phe-vot'), guest(4, 1, 3296, 'eat', 'com-tam'), guest(4, -1, 3299, 'table', 'com-tam'), guest(5, -1, 3302, 'eat', 'hu-tieu'), guest(2, 1, 3305, 'eat', 'hu-tieu'), guest(1, 1, 3308, 'table', 'com-tam'),
]
export const WALKS: Walk[] = [
  { points: [[-14, UP, 4.4], [64, UP, 4.4]], count: 12, seed: 3400, hours: LATE, wide: 1.4 }, { points: [[-14, UP, -4.4], [64, UP, -4.4]], count: 12, seed: 3420, hours: LATE, wide: 1.4 }, { points: [[-22, UP, -37.6], [72, UP, -37.6]], count: 9, seed: 3440, hours: LATE, wide: 0.7 }, { points: [[90, UP, -100], [90, UP, 92]], count: 12, seed: 3460, hours: DAY, wide: 1 },
  { points: [[-50, UP, 64], [-50, UP, 74], [-49, UP, 110]], count: 8, seed: 3480, hours: DAY, wide: 1 }, { points: [inMarket(0, 0.05, 4), inMarket(0, 0.05, -56)], count: 9, seed: 3500, hours: [6, 19], wide: 1.2 }, { points: [[-120, UP, -91], [-76, UP, -91]], count: 5, seed: 3520, hours: DAY, wide: 0.7 }, { points: [[-22, UP, 18.6], [72, UP, 18.6]], count: 8, seed: 3540, hours: DAY, wide: 0.4 }, { points: [[-22, UP, -18.6], [72, UP, -18.6]], count: 8, seed: 3560, hours: LATE, wide: 0.4 }, { points: [[40, UP, 130.4], [92, UP, 130.4], [92, UP, 156]], count: 5, seed: 3580, hours: DAY, wide: 0.8 },
]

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
import { bench, stall } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { bicycle, drawRow, drawSkyline, oldLamp, parkedAlong, row, rowBlocks, skyline, skylineBlocks, teaStall, type Goods, type Placed } from '@/shared/nature/models/street'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { post, ribbon, slopes, solid, steps, stretches, wall } from '../kit/ways'
import { BRIDGE, CITY, DITCH, HOUSE, land, lawn, onPath, PATH, RAFT, RIVER, ROAD, YARD } from './land'
import { cactus, CARGO_HALF, cutter, dryingRow, HALL, innerGate, kiln, marketHall, monkeyBridge, raftHouse, SAMPAN_HALF, shed, stiltHouse, VILLA, villa, type Load } from './models'

const Y = CITY, UP = Y + 0.05, DECK = RAFT.y, STONE = '#a39a88', PAVING = '#b3a893', { height, offShore } = land
export const FLOOR = DECK + 0.02

// ——— Streets ———
const WALLS = ['#e2cf9a', '#cfd8cf', '#e6b95a', '#d8c2a8', '#b9d0cc', '#e8ddc4'], SHUTTERS = ['#4a6a5a', '#6a4428', '#2f5d6a', '#7a5a3a'], GOODS: Goods[] = ['fruit', 'cafe', 'sacks', 'baskets', 'fruit', 'silk', 'pots']
const town = (x0: number, x1: number, seed: number) => row({ from: [x0, -70], to: [x1, -70], y: Y, depth: 11, styles: ['modern', 'french', 'modern', 'old'], floors: [2, 4], walls: WALLS, shutters: SHUTTERS, goods: GOODS, awnings: [null, '#2f6d6a', '#a83a2e', '#c98a2f'], width: [4.4, 7], seed })
const village = (x0: number, x1: number, seed: number) => row({ from: [x0, -70], to: [x1, -70], y: Y, depth: 9, styles: ['wood', 'old', 'wood', 'modern'], floors: [1, 2], walls: ['#a88a62', '#cdbb94', '#9fb0a4', '#c9a878'], shutters: SHUTTERS, tile: '#8a5a44', goods: GOODS, awnings: [null, '#a83a2e', null], width: [4.6, 7.5], seed })
export const ROWS: Placed[][] = [town(-196, -137, 3), town(-83, -8, 5), village(4, 142, 8)]
const FAR = skyline({ from: 70, to: 520, y: Y, count: 420, seed: 12, floors: [1, 4], walls: WALLS, keep: (x, z) => z < -98 && Math.abs(x - BRIDGE.x) > 14 && !(z > -118 && x > -140 && x < -80) })
const SPAN: Vec3[] = [[BRIDGE.x, Y, -BRIDGE.foot], [BRIDGE.x, BRIDGE.deck, -BRIDGE.z], [BRIDGE.x, BRIDGE.deck, BRIDGE.z], [BRIDGE.x, Y, BRIDGE.foot]]
export const ROADS: Road[] = [{ points: [[-196, UP, ROAD], [138, UP, ROAD]], bikes: 16, cars: 3, lanes: { bike: 2.1, car: 1.7 }, pace: 0.7 }, { points: [[BRIDGE.x, UP, -197], ...SPAN.map(([x, y, z]): Vec3 => [x, y + 0.05, z]), [BRIDGE.x, UP, 197]], bikes: 14, cars: 6, buses: 1, lanes: { bike: 3.4, car: 1.5 } }]

// ——— Landings and boats ———
const LANDINGS = [{ x: -110, shore: -RIVER, side: -1 }, { x: 96, shore: RIVER, side: 1 }]
const quay = ({ x, shore, side }: (typeof LANDINGS)[number]): Block[] => [solid([x, 0.7, shore - side * 1.9], [8, 0.2, 5.2], '#8a7257'), ...slopes([[x, 0.9, shore + side * 0.2], [x, UP, shore + side * 3.6]], 4)]
export const STOPS: Stop[] = [
  { name: t('Bến Ninh Kiều'), berth: [-110, -32.4], ashore: { position: [-110, 0.92, -37.6], yaw: Math.PI } }, { name: t('Bè nổi giữa chợ'), berth: [28, -14.4], ashore: { position: [28, FLOOR, -9.6], yaw: Math.PI } }, { name: t('Bến lò hủ tiếu'), berth: [96, 32.4], ashore: { position: [96, 0.92, 37.6], yaw: 0 } },
]
export const WAY: [number, number][] = [[-110, -32.4], [-80, -31], [-48, -27], [-20, -20], [6, -15.4], [28, -14.4], [52, -16], [84, -18], [112, -15], [127, -2], [128, 14], [116, 28], [96, 32.4], [70, 27.5], [36, 23], [0, 22], [-40, 22], [-84, 22], [-118, 16], [-134, 0], [-133, -20]]
const LOADS: Load[] = ['khom', 'bi', 'dua-hau', 'bap-cai', 'khoai', 'hanh', 'la-dua']
/** The big boats lie in rows, side by side, with lanes between them. */
const cargo = (x: number, z: number, i: number, yaw = 0): Vessel => ({ kind: LOADS[i % 7]!, x, z, yaw: yaw + (chance(i * 3) - 0.5) * 0.2, half: CARGO_HALF, guests: i % 3 === 1 ? [[-0.5, 0.74, 1.1]] : i % 3 === 0 ? [[3.6, 0.74, -0.7]] : undefined })
export const FLEET: Vessel[] = [
  ...[[60, -5.5, 0], [60.5, -0.6, 1], [61, 4.6, 3], [60, 11.6, 2], [77, -6.6, 4], [77.5, -1.2, 0], [77, 4.4, 2], [78, 12.4, 5], [94, -4.6, 1], [94.6, 1, 6], [95, 7.4, 3], [111, 1.6, 0], [111, 7.6, 4]].map(([x, z, i], k) => cargo(x!, z!, i!, k % 4 === 3 ? Math.PI : 0)),
  ...[[-6, -4, 2], [-6.5, 1.6, 5], [-7, 7.4, 1], [-24, -5.4, 3], [-24, 0.6, 4], [-24.6, 6.6, 0], [-42, -4, 6]].map(([x, z, i], k) => cargo(x!, z!, i!, k % 3 ? 0 : Math.PI)), ...[[46, -30, 1], [64, -30.4, 3], [82, -31, 0]].map(([x, z, i]) => cargo(x!, z!, i!)),
  // Moored to the raft
  cargo(21, 4.2, 0), cargo(36.4, 4.4, 1, Math.PI), { kind: 'kitchen', x: 44.2, z: -2.2, yaw: Math.PI / 2, half: SAMPAN_HALF },
  // Kitchens and fruit that go where somebody calls
  { kind: 'kitchen', x: -86, z: -4, yaw: 0, half: SAMPAN_HALF, round: { rx: 26, rz: 9, speed: 0.8, start: 0 }, crew: 3 }, { kind: 'fruit', x: -86, z: -4, yaw: 0, half: SAMPAN_HALF, round: { rx: 26, rz: 9, speed: 0.8, start: 2.4 }, crew: 4 }, { kind: 'fruit', x: -86, z: -4, yaw: 0, half: SAMPAN_HALF, round: { rx: 26, rz: 9, speed: 0.8, start: 4.4 }, crew: 5 },
  { kind: 'fruit', x: 156, z: 4, yaw: 0, half: SAMPAN_HALF, round: { rx: 12, rz: 14, speed: 0.7, start: 1 }, crew: 6 }, { kind: 'kitchen', x: 156, z: 4, yaw: 0, half: SAMPAN_HALF, round: { rx: 12, rz: 14, speed: 0.7, start: 4 }, crew: 7 }, { kind: 'fruit', x: -164, z: 6, yaw: 0, half: SAMPAN_HALF, round: { rx: 16, rz: 10, speed: -0.7, start: 0 }, crew: 8 },
  { kind: 'fruit', x: -122, z: -37, yaw: 0.05, half: SAMPAN_HALF }, { kind: 'kitchen', x: -98, z: -36.6, yaw: 3.1, half: SAMPAN_HALF }, { kind: 'fruit', x: 84, z: 36.4, yaw: 0.2, half: SAMPAN_HALF },
]

// ——— Things to use ———
export const COUNTERS = { cong: [-84, UP, -50.6] as Vec3, hu: [35, FLOOR, -1.7] as Vec3 }, STALL: Vec3 = [-62, Y, -51.6]
export const TABLES: Table[] = [
  { at: [-90, UP, -48.6], foodId: 'banh-cong', view: 0.3, chairs: '#2f6ea8' }, { at: [-90, UP, -52], chairs: '#c23a2c' }, { at: [-95, UP, -50], chairs: '#2f6ea8' },
  { at: [28.6, FLOOR, -5.2], foodId: 'hu-tieu-ghe', view: 0.4, chairs: '#2f7d55' }, { at: [28.6, FLOOR, -2], chairs: '#2f7d55' }, { at: [23.4, FLOOR, -5.2], chairs: '#c23a2c' }, { at: [23.4, FLOOR, -2], chairs: '#c23a2c' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = { 'cho-noi': { at: [33.6, FLOOR, -10.2], turn: Math.PI }, 'cay-beo': { at: [19, FLOOR, -10.2], turn: Math.PI }, 'cho-can-tho': { at: [-116.6, UP, -53.6], turn: 0 }, 'lo-hu-tieu': { at: [90.4, UP, 50], turn: 0 }, 'nha-co': { at: [-37, UP, 77.6], turn: 0 } }
export const BENCHES = [{ at: [-128, UP, -44] as Vec3, yaw: Math.PI }, { at: [-72, UP, -44] as Vec3, yaw: Math.PI, taken: true }, { at: [-44, UP, -44] as Vec3, yaw: Math.PI }, { at: [-154, UP, -44] as Vec3, yaw: Math.PI, taken: true }, { at: [104.6, UP, 45.4] as Vec3, yaw: 0 }, { at: [-19, UP, 78] as Vec3, yaw: Math.PI / 2 }]

// ——— What one bumps into ———
const STALLS = { kiln: [108, Y, 74] as Vec3, cutter: [99, Y, 75.6] as Vec3 }, RACKS: { at: Vec3; count: number }[] = [{ at: [83.4, Y, 56], count: 11 }, { at: [83.4, Y, 60.6], count: 11 }, { at: [83.4, Y, 69.4], count: 11 }, { at: [83.4, Y, 74], count: 11 }, { at: [107.6, Y, 53.4], count: 13 }, { at: [107.6, Y, 58], count: 13 }, { at: [107.6, Y, 62.6], count: 13 }]
const MARKET: Vec3 = [-110, Y, -83], STILTS = range(9, (i) => ({ at: [8 + i * 12.6, 0, -41.4] as Vec3, w: 6.4 + chance(i) * 2, tint: ['#8fa89c', '#b59a6e', '#9a7a58', '#a8b4a0'][i % 4]!, seed: i }))
const FENCE = { x0: HOUSE.x - 21, x1: HOUSE.x + 21, z0: 74, z1: 114 }, SPOTS_CACTUS: Vec3[] = [[-44, Y, 86], [-15.4, Y, 84]]
/** The bridge over the ditch, from bank to bank. */
export const MONKEY: Vec3[] = [-7.4, -5, -2.4, 0, 2.4, 5, 7.4].map((x): Vec3 => [DITCH.x + x, UP + 0.02 + 1.15 * Math.max(1 - (x / 7.4) ** 2, 0), 64])
const fences: { at: Vec3; size: Vec3 }[] = [{ at: [(FENCE.x0 + HOUSE.x - 3) / 2, Y, FENCE.z0], size: [18, 1.5, 0.3] }, { at: [(FENCE.x1 + HOUSE.x + 3) / 2, Y, FENCE.z0], size: [18, 1.5, 0.3] }, { at: [FENCE.x0, Y, 94], size: [0.3, 1.5, 40] }, { at: [FENCE.x1, Y, 94], size: [0.3, 1.5, 40] }, { at: [HOUSE.x, Y, FENCE.z1], size: [42, 1.5, 0.3] }]
const front = HOUSE.z - VILLA.d / 2, PIERS = [-28, 0, 28]
const raftSide = (x: number, z: number, w: number, d: number) => wall([x, DECK, z], [w, 0.95, d])
export const BLOCKS: Block[] = [
  ...ROWS.flatMap(rowBlocks), ...skylineBlocks(FAR.filter(({ at }) => Math.hypot(at[0], at[2]) < 330)), ...LANDINGS.flatMap(quay), wall([MARKET[0], Y, MARKET[2]], [HALL.w, 9, HALL.d]), wall([MARKET[0], Y, MARKET[2] + HALL.d / 2 + 0.4], [8, 9, 1.7]),
  // The raft: its floor, and a rail where nobody boards
  solid([RAFT.x, DECK - 0.3, RAFT.z], [RAFT.w, 0.3, RAFT.d], '#8a6644', { hidden: true }), raftSide(RAFT.x - RAFT.w / 2, RAFT.z, 0.12, RAFT.d), raftSide(RAFT.x + RAFT.w / 2, RAFT.z, 0.12, RAFT.d), raftSide(RAFT.x, RAFT.z + RAFT.d / 2, RAFT.w, 0.12), ...[-1, 1].map((k) => raftSide(RAFT.x + k * 8, RAFT.z - RAFT.d / 2, 10, 0.12)), ...range(6, (i) => [-6.6, -0.4].map((z) => post([20 + i * 3.2, DECK, z], 0.2, 2.6))).flat(),
  ...STILTS.map(({ at: [x, , z], w }) => wall([x, 1.2, z - 0.2], [w, 4.6, 7.4])),
  // The bridge over the river
  solid([BRIDGE.x, BRIDGE.deck - 0.5, 0], [BRIDGE.half * 2, 0.5, BRIDGE.z * 2], STONE, { hidden: true }), ...[-1, 1].flatMap((k) => slopes([[BRIDGE.x, Y, k * BRIDGE.foot], [BRIDGE.x, BRIDGE.deck, k * BRIDGE.z]], BRIDGE.half * 2)), ...[-1, 1].flatMap((k) => [wall([BRIDGE.x + k * BRIDGE.half, BRIDGE.deck, 0], [0.3, 1.2, BRIDGE.z * 2]), ...slopes([[BRIDGE.x + k * BRIDGE.half, Y + 1.1, -BRIDGE.foot], [BRIDGE.x + k * BRIDGE.half, BRIDGE.deck + 1.1, -BRIDGE.z]], 0.24), ...slopes([[BRIDGE.x + k * BRIDGE.half, Y + 1.1, BRIDGE.foot], [BRIDGE.x + k * BRIDGE.half, BRIDGE.deck + 1.1, BRIDGE.z]], 0.24)]), ...PIERS.map((z) => wall([BRIDGE.x, -4, z], [7, 12, 2.2])),
  ...slopes(MONKEY, 1.3), ...[-1, 1].flatMap((k) => slopes(MONKEY.map(([x, y, z]): Vec3 => [x, y + 1, z + k * 0.72]), 0.14).map((block): Block => ({ ...block, size: [block.size[0], 1.7, 0.14] }))),
  // The kiln and its yard
  wall(STALLS.kiln, [3.6, 0.9, 1.6]), wall([STALLS.kiln[0] + 2.8, Y, STALLS.kiln[2] + 1.9], [2.6, 0.7, 2]), wall([STALLS.kiln[0] - 2.4, Y, STALLS.kiln[2] - 0.1], [0.8, 0.6, 0.8]), wall(STALLS.cutter, [1, 1, 0.6]), ...range(5, (i) => [71.4, 78.6].map((z) => post([95.6 + i * 4.6, Y, z], 0.2, 2.8))).flat(), ...RACKS.map(({ at, count }) => wall(at, [count * 0.72, 0.95, 1.9])),
  // The old house: a floor one climbs up to from both sides
  solid([HOUSE.x, Y - 0.2, HOUSE.z], [VILLA.w + 1, VILLA.base + 0.2, VILLA.d + 1], STONE, { hidden: true }), wall([HOUSE.x, Y + VILLA.base, HOUSE.z + 1.5], [VILLA.w, 5.2, VILLA.d - 3]), ...range(6, (i) => wall([HOUSE.x + (i - 2.5) * (VILLA.w / 5) * 0.965, Y + VILLA.base, front + 0.4], [0.86, 5, 0.86])), solid([HOUSE.x, Y - 0.2, front - 1.6], [3.2, VILLA.base + 0.2, 2.1], STONE, { hidden: true }), ...[-1, 1].flatMap((k) => slopes([[HOUSE.x + k * 4.3, Y, front - 1.6], [HOUSE.x + k * 1.6, Y + VILLA.base, front - 1.6]], 2)), wall([HOUSE.x, Y, front - 2.7], [8, VILLA.base + 0.8, 0.2]),
  ...fences.map(({ at, size }) => wall(at, size)), ...[-2.4, -1.1, 1.1, 2.4].map((x) => post([HOUSE.x + x, Y, 80], 0.46, 3.2)), ...SPOTS_CACTUS.map((at) => post(at, 1.3, 6)),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), ...Object.values(COUNTERS).map(([x, y, z]) => wall([x, y, z], [1.6, 1, 0.8])), wall(STALL, [2.8, 2.6, 1.1]),
]

// ——— What one sees ———
const flat = (x0: number, x1: number, z0: number, z1: number, color = PAVING, up = 0.03) => box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, Y + up - 0.025, (z0 + z1) / 2], surface: 'tiles' })
const kitchen = ([x, y, z]: Vec3, color: string) => [box(1.6, 0.86, 0.75, '#7a4f32', { at: [x, y + 0.42, z], surface: 'planks' }), box(1.7, 0.05, 0.85, '#c4cacb', { at: [x, y + 0.87, z], surface: 'steel' }), box(0.55, 0.45, 0.55, '#b9c0c2', { at: [x - 0.45, y + 1.1, z], surface: 'steel' }), box(0.46, 0.02, 0.46, color, { at: [x - 0.45, y + 1.33, z], surface: 'broth' }), ...range(5, (i) => box(0.16, 0.07, 0.16, '#f3f0e8', { at: [x + 0.4, y + 0.93 + i * 0.05, z - 0.1] }))]
const LAMP_POSTS: Vec3[] = [...range(15, (i): Vec3 => [-186 + i * 13, Y, -42.4]).filter(([x]) => Math.abs(x + 110) > 5 && x < 0), [92, Y, 47.6], [101, Y, 66.6], [72, Y, 58.6], [-26, Y, 71], [18, Y, 68.6], [-44, Y, 92], [-16, Y, 92]]
const BANK = stretches(-198, -3, [-110])
export const SCENERY: Part[] = [
  part('market hall', false, 520, () => move(marketHall(), { at: MARKET })), part('raft', true, 420, () => [...move(raftHouse(RAFT.w, RAFT.d, DECK), { at: [RAFT.x, 0, RAFT.z] }), ...move(shed(16, 6.2, 2.5), { at: [28, DECK, -3.5] }), ...[[15.1, 1, 15.1, -11], [40.9, 1, 40.9, -11], [15.1, 0.9, 40.9, 0.9], [15.1, -10.9, 25, -10.9], [31, -10.9, 40.9, -10.9]].flatMap(([a, b, c, d]) => railing([a!, DECK, b!], [c!, DECK, d!], '#8a6a48', 2.4))]),
  ...range(3, (k) => part(`stilts ${k}`, true, 420, () => STILTS.slice(k * 3, k * 3 + 3).flatMap(({ at, w, tint, seed }) => move(stiltHouse(w, tint, seed), { at })))),
  part('river bridge', true, 9999, () => [box(BRIDGE.half * 2, 0.7, BRIDGE.z * 2, '#b7b5ad', { at: [BRIDGE.x, BRIDGE.deck - 0.37, 0], surface: 'concrete' }), ribbon([[BRIDGE.x, Y, -198], ...SPAN, [BRIDGE.x, Y, 198]], BRIDGE.half * 2 - 1, '#4c4e50', 'asphalt', 0.03), ...PIERS.flatMap((z) => [box(6.6, 10.8, 1.8, '#a9a7a0', { at: [BRIDGE.x, 2.3, z], surface: 'concrete' }), box(9.6, 0.8, 2.2, '#b7b5ad', { at: [BRIDGE.x, 7.5, z], surface: 'concrete' })]), ...[-1, 1].flatMap((k) => range(12, (i) => { const f = (i + 0.5) / 12, tall = (BRIDGE.deck - Y) * f, z = k * (BRIDGE.foot - (BRIDGE.foot - BRIDGE.z) * f); return Math.abs(Math.abs(z) - 61) < 7 ? [box(10, 0.6, 6.1, '#b7b5ad', { at: [BRIDGE.x, Y + tall - 0.36, z], surface: 'concrete' })] : [box(9.8, tall + 0.6, 6.1, '#b7b5ad', { at: [BRIDGE.x, Y + tall / 2 - 0.42, z], surface: 'concrete' })] }).flat()), ...[-1, 1].flatMap((k) => SPAN.slice(1).flatMap((b, i) => { const a = SPAN[i]!; return railing([a[0] + k * 4.85, a[1], a[2]], [b[0] + k * 4.85, b[1], b[2]], '#d8dcdc', 3) }))]),
  part('ground', false, 520, () => [box(195, 1.8, 0.8, '#8f8674', { at: [-100.5, Y - 2.08, -40.7], surface: 'stone' }), ...BANK.flatMap(([a, b]) => [box(b - a, 1.2, 0.8, '#8f8674', { at: [(a + b) / 2, Y - 0.58, -40.7], surface: 'stone' }), flat(a, b, -43.6, -41)]), flat(-198, -3, -56.4, -43.6), flat(-198, 142, -69.8, -65.8), flat(-132, -88, -71.6, -69.8), ribbon([[-198, Y, ROAD], [0, Y, ROAD], [142, Y, ROAD]], 9.4, '#4c4e50', 'asphalt', 0.018), flat(YARD.x0 + 0.5, YARD.x1 - 0.5, 48.4, 83, '#a59a86', 0.03), box(4, 0.05, 5.4, '#a59a86', { at: [96, Y + 0.005, 46], surface: 'tiles' }), flat(HOUSE.x - 3, HOUSE.x + 3, 73, 89.4, '#b58a6a', 0.032), flat(HOUSE.x - 14, HOUSE.x + 14, 84.6, 91, '#b58a6a', 0.03)]),
  part('path', false, 260, () => [ribbon(PATH.slice(0, 3), 2.2, '#9a8562', 'concrete', 0.035), ribbon(PATH.slice(3), 2.2, '#9a8562', 'concrete', 0.035)]), part('monkey bridge', false, 200, () => move(monkeyBridge(7.4, 1.15), { at: [DITCH.x, UP, 64] })),
  part('quays', true, 220, () => LANDINGS.flatMap(({ x, shore, side: k }) => [box(8, 0.2, 5.2, '#8a7257', { at: [x, 0.8, shore - k * 1.9], surface: 'planks' }), ...[-3.6, 3.6].flatMap((dx) => [-4.1, 0].map((dz) => box(0.24, 2.6, 0.24, '#5d4a38', { at: [x + dx, 0, shore + k * dz], surface: 'planks' }))), ...steps([[x, 0.9, shore + k * 0.4], [x, UP, shore + k * 3.6]], 3.8, STONE)])),
  part('kiln', false, 160, () => [...move(kiln(), { at: STALLS.kiln }), ...move(shed(19, 7.2, 2.9, true), { at: [104.8, Y, 75] }), ...move(cutter(), { at: STALLS.cutter })]), part('drying noodles', false, 160, () => RACKS.flatMap(({ at, count }, i) => move(dryingRow(count, i * 20), { at }))),
  part('old house', false, 420, () => move(villa(), { at: [HOUSE.x, Y, HOUSE.z], turn: [0, Math.PI, 0] })), part('garden', false, 260, () => [...move(innerGate(), { at: [HOUSE.x, Y, 80], turn: [0, Math.PI, 0] }), ...SPOTS_CACTUS.flatMap((at, i) => move(cactus(7.4 - i, i * 3), { at })), ...fences.flatMap(({ at: [x, y, z], size: [w, h, d] }) => [box(w, h, d, '#ded6b4', { at: [x, y + h / 2, z], surface: 'plaster' }), box(w + 0.14, 0.12, d + 0.14, '#f2eddc', { at: [x, y + h + 0.05, z] })]), ...[-1, 1].flatMap((k) => [box(0.7, 2.5, 0.7, '#ded6b4', { at: [HOUSE.x + k * 3, Y + 1.25, 74], surface: 'plaster' }), box(0.95, 0.2, 0.95, '#f2eddc', { at: [HOUSE.x + k * 3, Y + 2.58, 74] })])]),
  ...ROWS.map((houses, i) => part(`town ${i}`, false, 90, () => drawRow(houses), () => drawRow(houses, true))), part('roofs', true, 9999, () => drawSkyline(FAR)),
  part('kitchens', true, 110, () => [...kitchen(COUNTERS.cong, '#d89a3a'), ...kitchen(COUNTERS.hu, '#c9a05a'), ...stall(STALL, '#2f6d6a', 'fruit'), ...teaStall([-140, Y, -52], 0.5), ...teaStall([-30, Y, -52.4], 0.2)]), part('tables', true, 100, () => TABLES.flatMap(({ at }) => table(at))),
  part('bicycles', true, 90, () => [[-52, -68.4], [30, -68.4], [102, 47.6]].flatMap(([x, z], i) => move(bicycle(['#2c4a3a', '#7a2f28', '#2f4d6a'][i % 3]), { at: [x!, UP, z!], turn: [0, Math.PI / 2, 0.08] }))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', false, 170, () => LAMP_POSTS.flatMap(oldLamp)),
]
export const LANTERNS: Lantern[] = [...lanternString([-94, Y + 3.7, -55.4], [-80, Y + 3.7, -55.4], 8)]

// ——— Plants ———
const spot = (x: number, z: number, i: number, scale: number): PlantSpot => ({ at: [x, height(x, z) - 0.05, z], turn: i * 1.9, scale: scale * (0.85 + chance(i) * 0.35) })
const free = (x: number, z: number, room = 3) => lawn(x, z) && offShore(x, z) < -room && ![[0, 0], [room, 0], [-room, 0], [0, room], [0, -room]].some(([dx, dz]) => onPath(x + dx!, z + dz!)) && Math.abs(x - BRIDGE.x) > 9
/** Orchards in rows, the way they are planted along the ditches. */
export const TREES: PlantSpot[] = [...range(11, (i) => range(30, (k) => spot(-190 + k * 13 + (i % 2) * 6 + chance(k * 7 + i) * 3, 78 + i * 11 + chance(k + i * 5) * 3, k + i * 30, 0.72))).flat().filter(({ at: [x, , z] }) => free(x, z)), ...range(14, (i) => spot(-184 + i * 13, -54.6, i + 400, 0.7)).filter(({ at: [x] }) => Math.abs(x + 110) > 12 && Math.abs(x + 88) > 10 && Math.abs(x + 62) > 5 && x < -6), ...[[-46, 78], [-14.6, 98], [-46, 106]].map(([x, z], i) => spot(x!, z!, i + 500, 0.7))]
export const PALMS: PlantSpot[] = [...range(40, (i) => spot(-194 + i * 9.8, 47 + chance(i) * 9, i, 0.95)), ...range(24, (i) => spot(4 + i * 6, -50 - chance(i) * 3, i + 60, 0.85))].filter(({ at: [x, , z] }) => (z > 0 ? free(x, z, 2) : Math.abs(x - BRIDGE.x) > 9 && x < 140))
/** Water coconuts along the south bank and in the ditch. */
export const NIPAS: PlantSpot[] = range(900, (i): [number, number, number] => [noise2(i * 1.31, 4) * 396 - 198, 34 + noise2(i * 2.17, 8) * 110, i]).filter(([x, z]) => { const off = offShore(x, z); return off > -1.6 && off < 1.4 && Math.abs(x - 96) > 9 && Math.abs(x - BRIDGE.x) > 8 && !(Math.abs(x - DITCH.x) < 7 && Math.abs(z - 64) < 7) && !(x > 75 && x < 121 && z > 42) }).slice(0, 210).map(([x, z, i]) => ({ at: [x, Math.max(height(x, z), -0.6), z], turn: i * 1.9, scale: 0.62 + chance(i) * 0.4 }))
export const BUSHES: PlantSpot[] = range(200, (i) => spot(-196 + noise2(i * 3.1, 5) * 392, 46 + noise2(i * 5.7, 9) * 80, i, 0.55)).filter(({ at: [x, , z] }) => free(x, z, 1.6))
export const FLOWERS: PlantSpot[] = [...range(20, (i) => spot(-190 + i * 9.6, -55, i, 0.5)).filter(({ at: [x] }) => Math.abs(x + 110) > 9 && Math.abs(x + 88) > 10 && Math.abs(x + 62) > 5 && x < -6), ...range(12, (i) => spot(-49 + (i % 6) * 7.6, i < 6 ? 75.4 : 112, i + 30, 0.6)).filter(({ at: [x, , z] }) => Math.abs(x + 30) > 5 || z > 90)]
/** Water hyacinth drifts in patches out of the way of the boats. */
export const HYACINTHS: PlantSpot[] = range(1100, (i): [number, number, number] => [noise2(i * 0.91, 14) * 396 - 198, (noise2(i * 1.77, 18) * 2 - 1) * 40, i]).filter(([x, z]) => { const off = offShore(x, z); return off > 0.4 && noise2(x * 0.09, z * 0.12) > 0.56 && (off < 4.5 || (x < -140 && Math.abs(z) > 20)) && !LANDINGS.some((quayAt) => Math.hypot(quayAt.x - x, quayAt.shore - z) < 12) && !(z < 0 && x > -4 && x < 122) }).slice(0, 260).map(([x, z, i]) => ({ at: [x, 0.02, z], turn: i * 1.9, scale: 0.8 + chance(i) * 0.6 }))
export const grass = (x: number, z: number) => lawn(x, z) && z > 0 && offShore(x, z) < -1.6 && noise2(x * 0.2, z * 0.2) > 0.3

export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 15, power: 0.8, color: '#ffc27a' })), ...[22, 28, 34].map((x): Lamp => ({ at: [x, DECK + 2.2, -3.6], reach: 10, power: 0.8, color: '#ffc98a' })), { at: [107, Y + 2.6, 75], reach: 12, color: '#ffb066' }, { at: [-87, Y + 3.4, -51], reach: 12, power: 0.8, color: '#ffd9a0' }, { at: [HOUSE.x, Y + 4, front + 1.6], reach: 14, power: 0.8, color: '#ffd9a0' }, { at: [MARKET[0], Y + 4, MARKET[2] + 16], reach: 18, color: '#ffc98a' }]
export const POOLS: Pool[] = [{ at: [28, 4.4, -5], power: 46, reach: 24, color: '#ffc98a' }, { at: [-110, 7, -62], power: 60, reach: 28, color: '#ffc98a' }, { at: [-84, 5, -50], power: 40, reach: 22, color: '#ffd9a0' }, { at: [106, 5, 72], power: 44, reach: 24, color: '#ffa65c' }, { at: [HOUSE.x, 6, 86], power: 50, reach: 26, color: '#ffd9a0' }]
export const GLINTS = [...LAMP_POSTS.filter(([, , z]) => z < 0).map(([x, y, z]) => ({ at: [x, y + 3.2, z] as Vec3, paint: [34, 20, 8] as Vec3 })), ...[22, 28, 34].map((x) => ({ at: [x, DECK + 2.2, -3.6] as Vec3, paint: [34, 22, 9] as Vec3 }))]
export const PARKED: Parked[] = [...parkedAlong([-78, UP, -67.4], [-66, UP, -67.4], 0, 1), ...parkedAlong([-132, UP, -67.4], [-120, UP, -67.4], 0, 2), ...parkedAlong([40, UP, -67.4], [48, UP, -67.4], 0, 3), ...parkedAlong([112, UP, 49.6], [118, UP, 49.6], Math.PI, 4)]

// ——— People ———
const DAY = [5.5, 22] as [number, number], WORK = [5, 17] as [number, number], NIGHT = [17, 23] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 3300), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [5.5, 21], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'egret', at: [-92, 6, -24], radius: 18, count: 9 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-98.5, 1.73, -51.3], 2870),
  ...group([-134, UP, -49], 3, 1), ...group([-52, UP, -48], 2, 2), ...group([-120, UP, -67.6], 3, 3), ...group([-20, UP, -48], 3, 4, NIGHT), ...group([60, UP, -67.6], 2, 5), ...group([112, UP, 66.4], 2, 6, WORK), ...group([-24, UP, 86.6], 3, 7, WORK),
  onBench(1, -0.4, 3401, 'look'), onBench(1, 0.4, 3404, 'sit'), onBench(3, 0.1, 3407, 'sit'), { at: [38.6, FLOOR, -9.4], yaw: -Math.PI / 2, look: someone(3410, 'woman'), act: 'picture', hours: WORK }, { at: [17, FLOOR, -4.6], yaw: Math.PI / 2, look: someone(3413, 'man'), act: 'look', hours: WORK }, { at: [-35, UP, 84], yaw: facing([-35, 0, 84], [-30, 0, 94]), look: someone(3416, 'woman'), act: 'picture', hours: WORK },
  { at: [83, UP, 58.3], yaw: Math.PI, look: { ...someone(3419, 'woman'), hat: true }, act: 'work', hours: WORK }, { at: [105, UP, 60.3], yaw: 0, look: { ...someone(3422, 'man'), hat: true }, act: 'work', hours: WORK }, { at: [99, UP, 74.4], yaw: Math.PI, look: { ...someone(3425, 'man'), hat: false }, act: 'work', hours: WORK },
  guest(1, 1, 3440, 'eat', 'banh-cong'), guest(1, -1, 3443, 'eat', 'banh-cong'), guest(2, 1, 3446, 'table', 'banh-cong'), guest(4, 1, 3449, 'eat', 'hu-tieu-ghe'), guest(5, 1, 3452, 'eat', 'hu-tieu-ghe'), guest(5, -1, 3455, 'eat', 'hu-tieu-ghe'), guest(6, -1, 3458, 'table', 'hu-tieu-ghe'),
]
export const WALKS: Walk[] = [
  { points: [[-192, UP, -46.6], [-114, UP, -46.6], [-106, UP, -46.6], [-8, UP, -46.6]], count: 26, seed: 3500, hours: DAY, wide: 1 }, { points: [[-190, UP, -67.2], [138, UP, -67.2]], count: 24, seed: 3540, hours: DAY, wide: 0.5 }, { points: [PATH[0]!, PATH[1]!, [48.6, UP, 64]], count: 3, seed: 3570, hours: WORK, wide: 0.3 }, { points: [[31.4, UP, 64], PATH[4]!, PATH[5]!, PATH[6]!], count: 4, seed: 3580, hours: WORK, wide: 0.3 },
]
export const canDrive = (x: number, z: number) => z < -56 && z > -66 && x < 140
/** The pot at which the player steams noodles, by itself in front of the kiln. */
export const STEAMER: Vec3 = [102, UP, 69]

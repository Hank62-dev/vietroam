import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily, flyers } from '@/features/locals'
import { box, move } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { KiteSpot } from '@/shared/nature/Kites'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { Lantern } from '@/shared/nature/PaperLanterns'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { lanternString } from '@/shared/nature/lib/strings'
import { basketBoat, bench, lampPosts, parasols, stall } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { drawRow, parkedAlong, row, rowBlocks, teaStall, type Goods, type Placed } from '@/shared/nature/models/street'
import { shed, stiltHouse } from '../cai-rang/models'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { post, ribbon, slopes, solid, steps, wall } from '../kit/ways'
import { ACROSS, CITY, DECK, inGarden, JETTY, land, LANE, lawn, onSand, paved, PEPPER, PIER, ROAD, sandy, SHRINE, VATS } from './land'
import { boulders, BOULDERS, pier, shrine, traps, VAT, vat, vatHouse } from './models'

const Y = CITY, UP = Y + 0.05, STONE = '#a39a88', { height, offShore } = land
export const FLOOR = PIER.y + 0.02, QUAY = JETTY.y + 0.02

// ——— Streets ———
const WALLS = ['#e8d9b0', '#bcd6d4', '#e9c46a', '#dfb8a0', '#cfe0c4', '#f0e8d4'], SHUTTERS = ['#2f6d7a', '#6a4428', '#3f7a5c', '#8a5a34'], GOODS: Goods[] = ['fruit', 'cafe', 'baskets', 'sacks', 'pots', 'hats']
const town = (x0: number, x1: number, seed: number) => row({ from: [x0, 16], to: [x1, 16], y: Y, depth: 11, styles: ['modern', 'modern', 'old', 'french'], floors: [1, 3], walls: WALLS, shutters: SHUTTERS, goods: GOODS, awnings: [null, '#2f6d8a', '#c8553a', '#d9a63a'], width: [4.6, 7.4], seed })
const village = (x0: number, x1: number, seed: number) => row({ from: [x1, -82], to: [x0, -82], y: Y, depth: 8, styles: ['wood', 'wood', 'old'], floors: [1, 1], walls: ['#a88a62', '#8fa89c', '#c9b488', '#9fb0b8'], shutters: SHUTTERS, tile: '#8a5a44', goods: ['baskets', 'sacks', null, 'fruit'], awnings: [null, '#2f6d8a', null], width: [5, 7.6], seed })
export const ROWS: Placed[][] = [town(-190, -94, 21), town(-86, 12, 23), town(28, 108, 26), village(-78, 11, 31), village(29, 106, 34)]
export const ROADS: Road[] = [
  { points: [[-196, UP, ROAD], [110, UP, ROAD]], bikes: 14, cars: 4, buses: 1, lanes: { bike: 3, car: 1.6 }, pace: 0.7 },
  { points: [[ACROSS, UP, 14], [ACROSS, UP, -82]], bikes: 5, cars: 1, lanes: { bike: 2, car: 1.6 }, pace: 0.8 },
]

// ——— Boats ———
const TRAWLER = [8.7, 2.5] as const, SMALL = [4.2, 1.35] as const, ROUND = [1.05, 1.05] as const, SLIM = [2.4, 0.7] as const
/** By day the squid boats sleep at the jetty and off the beach. At night their lamps stand along the horizon. */
export const SQUID: [number, number, number][] = [[-4, 118, 0.3], [-126, 128, -0.4], [104, 124, 2.9], [30, 152, 0.1], [-60, 164, -0.2]]
export const FLEET: Vessel[] = [
  { kind: 'blue', x: JETTY.x + 5.5, z: 84, yaw: Math.PI / 2, half: TRAWLER }, { kind: 'green', x: JETTY.x - 5.5, z: 90, yaw: -Math.PI / 2, half: TRAWLER }, ...SQUID.map(([x, z, yaw], i): Vessel => ({ kind: i % 2 ? 'blue' : 'green', x, z, yaw, half: TRAWLER })),
  ...[[-24, 74], [-16, 77], [18, 74], [82, 76], [-112, 74]].map(([x, z], i): Vessel => ({ kind: 'coracle', x: x!, z: z!, yaw: i * 1.3, half: ROUND })), { kind: 'small', x: 4, z: 84, yaw: 0, half: SMALL, round: { rx: 28, rz: 9, speed: 1.6, start: 0 }, crew: 3 },
  ...[[-6, -124, 0.4], [-16, -131, 0.9], [-40, -134, 0.2], [34, -132, -0.3], [52, -128, 0.7], [72, -136, 0.1], [-62, -128, 1.2], [26, -148, 0.5]].map(([x, z, yaw], i): Vessel => ({ kind: i % 3 ? 'small' : 'ghe', x: x!, z: z!, yaw: yaw!, half: SMALL })),
  { kind: 'sampan', x: -36, z: -154, yaw: 0, half: SLIM, round: { rx: 24, rz: 10, speed: 0.9, start: 1 }, crew: 6 }, { kind: 'sampan', x: 62, z: -160, yaw: 0, half: SLIM, round: { rx: 26, rz: 12, speed: -0.9, start: 3 }, crew: 7 },
]

// ——— Things to use ———
export const COUNTERS = { bun: [-104, UP, 34.6] as Vec3, goi: [19, FLOOR, -177.4] as Vec3 }, STALL: Vec3 = [-32, Y, 37]
export const TABLES: Table[] = [
  { at: [-110, UP, 34.4], foodId: 'bun-quay', view: 0.4, chairs: '#2f6ea8' }, { at: [-110, UP, 38.4], chairs: '#c23a2c' }, { at: [-115.6, UP, 36.4], chairs: '#2f6ea8' }, { at: [-104, UP, 39.2], chairs: '#c23a2c' },
  { at: [12.6, FLOOR, -178.6], foodId: 'goi-ca-trich', view: 0.2, chairs: '#2f7d55' }, { at: [12.6, FLOOR, -182.4], chairs: '#2f7d55' }, { at: [6.4, FLOOR, -182.4], chairs: '#2f6ea8' }, { at: [18.4, FLOOR, -182.4], chairs: '#2f6ea8' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = { 'dinh-cau': { at: [-65.4, UP, 41.4], turn: 0 }, 'cau-muc': { at: [55.4, UP, 41.6], turn: 0 }, 'nha-thung': { at: [36.6, UP, -20], turn: Math.PI / 2 }, 'vuon-tieu': { at: [11.4, UP, -30], turn: -Math.PI / 2 }, 'ham-ninh': { at: [16.4, UP, -95.4], turn: Math.PI } }
export const BENCHES = [{ at: [-48, UP, 41] as Vec3, yaw: Math.PI, taken: true }, { at: [-12, UP, 41] as Vec3, yaw: Math.PI }, { at: [36, UP, 41] as Vec3, yaw: Math.PI, taken: true }, { at: [-140, UP, 41] as Vec3, yaw: Math.PI }, { at: [-20, UP - 0.12, -94.4] as Vec3, yaw: 0 }]

// ——— What one bumps into ———
const VAT_ROW = range(9, (i) => VATS.x - 18.6 + i * 4.65), VAT_SPOTS: { at: Vec3; turn: number }[] = VAT_ROW.flatMap((x) => [{ at: [x, Y, VATS.z - 7.4] as Vec3, turn: Math.PI }, { at: [x, Y, VATS.z + 7.4] as Vec3, turn: 0 }])
const PARASOLS = range(9, (i): Vec3 => { const x = -44 + i * 10.4; return onSand(x, 53.5 + chance(i) * 2) }).filter(([x]) => Math.abs(x - JETTY.x) > 7)
const STILTS = [-60, -49.6, -38.6, -28, 32, 43, 54.4, 65, 76.6].map((x, i) => ({ at: [x, 0, -114.6] as Vec3, w: 6.4 + chance(i) * 1.8, tint: ['#8fa89c', '#b59a6e', '#7f9ab0', '#a8b4a0'][i % 4]!, seed: i + 20 }))
const PEPPER_ROWS = range(16, (i) => PEPPER.z0 + i * 3), HALVES: [number, number][] = [[PEPPER.x0, PEPPER.gap - 2.4], [PEPPER.gap + 2.4, PEPPER.x1]]
const top = SHRINE.y, mid = (SHRINE.head + SHRINE.back) / 2, deep = SHRINE.back - SHRINE.head
const rail = (x: number, y: number, z: number, w: number, d: number) => wall([x, y, z], [w, 1, d])
const edge = { x0: DECK.x - DECK.w / 2, x1: DECK.x + DECK.w / 2, z0: DECK.z - DECK.d / 2, z1: DECK.z + DECK.d / 2 }
const LAMP_POSTS: Vec3[] = [...range(19, (i): Vec3 => [-186 + i * 16, Y, 32.2]), [13.4, Y, -6], [13.4, Y, -50], [26.6, Y, -28], [27, Y, -74], [-14, Y, -94.6], [-52, Y, -94.6], [44, Y, -94.6], [80, Y, -94.6]]
export const BLOCKS: Block[] = [
  ...LAMP_POSTS.map((at) => post(at, 0.24, 4)),
  ...ROWS.flatMap(rowBlocks),
  // Walkway, steps and top of the shrine
  solid([SHRINE.x, SHRINE.low - 1.6, (SHRINE.z0 + SHRINE.foot) / 2], [3.4, 1.6, SHRINE.foot - SHRINE.z0 + 0.4], STONE, { surface: 'concrete' }), ...slopes([[SHRINE.x, SHRINE.low, SHRINE.foot], [SHRINE.x, top, SHRINE.head]], 3), ...[-1, 1].flatMap((k) => slopes([[SHRINE.x + k * 1.75, SHRINE.low + 1.3, SHRINE.foot], [SHRINE.x + k * 1.75, top + 1.3, SHRINE.head]], 0.24).map((block): Block => ({ ...block, size: [block.size[0], 2.4, 0.24] }))),
  solid([SHRINE.x, top - 9.6, mid], [SHRINE.half * 2, 9.6, deep], STONE, { hidden: true }), ...[-1, 1].map((k) => rail(SHRINE.x + k * SHRINE.half, top, mid, 0.3, deep)), rail(SHRINE.x, top, SHRINE.back, SHRINE.half * 2, 0.3), ...[-1, 1].map((k) => rail(SHRINE.x + k * 3.9, top, SHRINE.head, 4.2, 0.3)), wall([SHRINE.x, top, mid + 2.2], [6.6, 4, 4.8]), post([SHRINE.x, top, mid - 2], 0.6, 0.8),
  ...BOULDERS.map(({ at: [x, y, z], r }) => ({ x: SHRINE.x + x, y, z: SHRINE.head + z, r })).filter(({ x, z, r }) => Math.abs(x - SHRINE.x) - r * 0.7 > 1.8 || z - r * 0.7 > SHRINE.head).map(({ x, y, z, r }) => post([x, y - r, z], r * 1.7, r * 1.75)),
  // Piers
  solid([JETTY.x, JETTY.y - 0.4, (JETTY.z0 + JETTY.z1) / 2], [JETTY.half * 2, 0.4, JETTY.z1 - JETTY.z0], '#8a6644', { hidden: true }), solid([PIER.x, PIER.y - 0.4, (PIER.z0 + PIER.z1) / 2], [PIER.half * 2, 0.4, PIER.z0 - PIER.z1], '#8a6644', { hidden: true }), ...slopes([[JETTY.x, height(JETTY.x, JETTY.z0 - 3.4), JETTY.z0 - 3.4], [JETTY.x, JETTY.y, JETTY.z0]], 4), ...slopes([[PIER.x, height(PIER.x, PIER.z0 + 3), PIER.z0 + 3], [PIER.x, PIER.y, PIER.z0]], 3.2),
  solid([DECK.x, PIER.y - 0.4, DECK.z], [DECK.w, 0.4, DECK.d], '#8a6644', { hidden: true }), rail(edge.x0, PIER.y, DECK.z, 0.14, DECK.d), rail(edge.x1, PIER.y, DECK.z, 0.14, DECK.d), rail(DECK.x, PIER.y, edge.z0, DECK.w, 0.14), rail((edge.x0 + PIER.x - PIER.half) / 2, PIER.y, edge.z1, PIER.x - PIER.half - edge.x0, 0.14), rail((edge.x1 + PIER.x + PIER.half) / 2, PIER.y, edge.z1, edge.x1 - PIER.x - PIER.half, 0.14),
  ...range(5, (i) => [-184.6, -176.4].map((z) => post([5 + i * 4.4, PIER.y, z], 0.2, 2.6))).flat(), ...STILTS.map(({ at: [x, , z], w }) => wall([x, 1.2, z], [w, 4.6, 7.4])),
  // Vats under their roof, and the rows of pepper
  ...[-1, 1].map((k) => wall([VATS.x, Y, VATS.z + (k * VATS.d) / 2], [VATS.w, 4.4, 0.3])), ...VAT_SPOTS.map(({ at }) => post(at, VAT.r * 2, VAT.h)), ...range(9, (i) => [-3.6, 3.6].map((z) => post([VATS.x + (i / 8 - 0.5) * VATS.w, Y, VATS.z + z], 0.3, 4))).flat(), ...PEPPER_ROWS.flatMap((z) => HALVES.map(([a, b]) => wall([(a + b) / 2, Y, z], [b - a + 0.6, 2.6, 0.7]))),
  ...PARASOLS.flatMap(([x, y, z]) => [post([x, y, z], 0.16, 2.4), wall([x, y, z + 0.4], [2.8, 0.5, 1.7])]), ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), ...Object.values(COUNTERS).map(([x, y, z]) => wall([x, y, z], [1.6, 1, 0.8])), wall(STALL, [2.8, 2.6, 1.1]),
]

// ——— What one sees ———
const flat = (x0: number, x1: number, z0: number, z1: number, color = '#c4b69c', up = 0.03) => box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, Y + up - 0.025, (z0 + z1) / 2], surface: 'tiles' })
const kitchen = ([x, y, z]: Vec3, color: string) => [box(1.6, 0.86, 0.75, '#3f6f7a', { at: [x, y + 0.42, z], surface: 'planks' }), box(1.7, 0.05, 0.85, '#c4cacb', { at: [x, y + 0.87, z], surface: 'steel' }), box(0.55, 0.45, 0.55, '#b9c0c2', { at: [x - 0.45, y + 1.1, z], surface: 'steel' }), box(0.46, 0.02, 0.46, color, { at: [x - 0.45, y + 1.33, z], surface: 'broth' }), ...range(5, (i) => box(0.16, 0.07, 0.16, '#f3f0e8', { at: [x + 0.4, y + 0.93 + i * 0.05, z - 0.1] }))]
const TOP: Vec3[] = [[SHRINE.x - SHRINE.half, top, SHRINE.head], [SHRINE.x - SHRINE.half, top, SHRINE.back], [SHRINE.x + SHRINE.half, top, SHRINE.back], [SHRINE.x + SHRINE.half, top, SHRINE.head]]
export const SCENERY: Part[] = [
  part('ground', false, 520, () => [flat(-198, 111, 15.6, 20.6), flat(-198, 111, 31.4, 42.8), box(309, 0.5, 0.4, STONE, { at: [-43.5, Y - 0.12, 42.9], surface: 'concrete' }), flat(ACROSS + 5, VATS.x + 24, -39.4, -16.6, '#b5a68c'), flat(-80, 110, -95, -94, '#b5a68c')]),
  part('roads', false, 520, () => [ribbon([[-198, Y, ROAD], [0, Y, ROAD], [111, Y, ROAD]], 10.6, '#55565a', 'asphalt', 0.03), ribbon([[ACROSS, Y, 21], [ACROSS, Y, -40], [ACROSS, Y, -87]], 7.4, '#8f7a62', 'asphalt', 0.028), ribbon([[-81, Y, LANE], [20, Y, LANE], [111, Y, LANE]], 7.4, '#a08a6c', 'concrete', 0.03)]),
  part('shrine', false, 9999, () => [...move([...boulders()], { at: [SHRINE.x, 0, SHRINE.head] }), ...move(shrine(), { at: [SHRINE.x, top, mid + 2.2], turn: [0, Math.PI, 0] }), box(SHRINE.half * 2 + 0.2, 0.5, deep + 0.2, '#b5aa96', { at: [SHRINE.x, top - 0.24, mid], surface: 'tiles' })]),
  part('steps', false, 420, () => [...steps([[SHRINE.x, SHRINE.low, SHRINE.foot], [SHRINE.x, top, SHRINE.head]], 3, '#b0a691', { rail: '#d8cfb8' }), box(3.4, 0.3, SHRINE.foot - SHRINE.z0, '#b5aa96', { at: [SHRINE.x, SHRINE.low - 0.14, (SHRINE.z0 + SHRINE.foot) / 2], surface: 'concrete' }), ...TOP.slice(1).flatMap((b, i) => railing(TOP[i]!, b, '#d8cfb8', 2.2)), ...[-1, 1].flatMap((k) => railing([SHRINE.x + k * 1.8, top, SHRINE.head], [SHRINE.x + k * SHRINE.half, top, SHRINE.head], '#d8cfb8', 2))]),
  part('long pier', false, 520, () => [...move(pier(PIER.half, PIER.z0, PIER.z1, PIER.y), { at: [PIER.x, 0, 0] }), ribbon([[PIER.x, height(PIER.x, PIER.z0 + 3), PIER.z0 + 3], [PIER.x, PIER.y, PIER.z0]], 3.2, '#9a7a58', 'planks', 0.02)]), part('jetty', true, 420, () => [...move(pier(JETTY.half, JETTY.z0, JETTY.z1, JETTY.y), { at: [JETTY.x, 0, 0] }), ribbon([[JETTY.x, height(JETTY.x, JETTY.z0 - 3.4), JETTY.z0 - 3.4], [JETTY.x, JETTY.y, JETTY.z0]], 4, '#9a7a58', 'planks', 0.02)]),
  part('platform', true, 420, () => [box(DECK.w, 0.12, DECK.d, '#9a7a58', { at: [DECK.x, PIER.y - 0.06, DECK.z], surface: 'planks' }), ...range(5, (i) => range(3, (k) => box(0.26, PIER.y + 3.9, 0.26, '#5d4a38', { at: [edge.x0 + 0.6 + i * 5.7, PIER.y / 2 - 2.05, edge.z0 + 0.5 + k * 5.5], surface: 'planks' }))).flat(), ...move(shed(19, 8.4, 2.6), { at: [13.8, PIER.y, -180.5] }), ...[[edge.x0, edge.z1, edge.x0, edge.z0], [edge.x0, edge.z0, edge.x1, edge.z0], [edge.x1, edge.z0, edge.x1, edge.z1], [edge.x0, edge.z1, PIER.x - PIER.half, edge.z1], [PIER.x + PIER.half, edge.z1, edge.x1, edge.z1]].flatMap(([a, b, c, d]) => railing([a!, PIER.y, b!], [c!, PIER.y, d!], '#8a6a48', 2.4)), ...move(traps(12, 3), { at: [2.4, PIER.y, -176.4] })]),
  ...range(3, (k) => part(`stilts ${k}`, false, 420, () => STILTS.slice(k * 3, k * 3 + 3).flatMap(({ at, w, tint, seed }) => move(stiltHouse(w, tint, seed), { at, turn: [0, Math.PI, 0] })))),
  part('vat house', false, 520, () => move(vatHouse(VATS.w, VATS.d), { at: [VATS.x, Y, VATS.z] })), ...range(3, (k) => part(`vats ${k}`, false, 190, () => VAT_SPOTS.slice(k * 6, k * 6 + 6).flatMap(({ at, turn }) => move(vat(), { at, turn: [0, turn, 0] })))),
  ...ROWS.map((houses, i) => part(`houses ${i}`, i < 3, 95, () => drawRow(houses), () => drawRow(houses, true))),
  part('beach', true, 180, () => [...parasols(PARASOLS), ...[[-22, 58], [-19, 60.4], [22, 58.6], [86, 57]].flatMap(([x, z]) => basketBoat(onSand(x!, z!)))]), part('village things', false, 120, () => [[-24, -98.6], [-31, -100], [40, -99], [58, -98.4]].flatMap(([x, z], i) => move(traps(9, i * 5), { at: onSand(x!, z!) }))),
  part('kitchens', true, 110, () => [...kitchen(COUNTERS.bun, '#e8d9b0'), ...kitchen(COUNTERS.goi, '#8a5a2a'), ...stall(STALL, '#2f6d8a', 'fruit'), ...teaStall([-160, Y, 37], 0.5), ...teaStall([92, Y, 37.4], 0.2)]), part('tables', true, 100, () => TABLES.flatMap(({ at }) => table(at))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 170, () => lampPosts(LAMP_POSTS)),
]
export const LANTERNS: Lantern[] = [...lanternString([5, PIER.y + 2.4, -176.2], [23, PIER.y + 2.4, -176.2], 10), ...lanternString([-117, Y + 3.6, 32.4], [-101, Y + 3.6, 32.4], 8)]

// ——— Plants ———
const spot = (x: number, z: number, i: number, scale: number): PlantSpot => ({ at: [x, height(x, z) - 0.05, z], turn: i * 1.9, scale: scale * (0.85 + chance(i) * 0.35) })
export const PEPPERS: PlantSpot[] = PEPPER_ROWS.flatMap((z, k) => HALVES.flatMap(([a, b]) => range(Math.floor((b - a) / 2.3) + 1, (i) => spot(a + i * 2.3, z, i + k * 13, 1))))
export const TREES: PlantSpot[] = range(1500, (i) => spot(noise2(i * 1.31, 4) * 396 - 198, -88 + noise2(i * 2.17, 8) * 100, i, 0.95)).filter(({ at: [x, , z] }) => lawn(x, z) && Math.abs(x - ACROSS) > 9 && (Math.abs(x) > 104 || noise2(x * 0.06, z * 0.06) > 0.46) && !ROWS.some((houses) => houses.some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < 15)) && !(Math.abs(x - VATS.x) < VATS.w / 2 + 6 && Math.abs(z - VATS.z) < VATS.d / 2 + 5)).slice(0, 330)
export const PALMS: PlantSpot[] = [...range(46, (i) => spot(-196 + i * 8.6, 45.6 + chance(i) * 4.6, i, 0.95)), ...range(40, (i) => spot(-190 + i * 9.6, -98 - chance(i) * 3.6, i + 60, 0.9))].filter(({ at: [x, , z] }) => sandy(x, z) && offShore(x, z) < -5 && Math.abs(x - SHRINE.x) > 19 && Math.abs(x - JETTY.x) > 5 && !(z < 0 && x > -24 && x < 27) && !(Math.abs(x + 55) < 9 && z > 0) && !PARASOLS.some((at) => Math.hypot(at[0] - x, at[2] - z) < 3.2))
export const BUSHES: PlantSpot[] = range(200, (i) => spot(-196 + noise2(i * 3.1, 5) * 392, -80 + noise2(i * 5.7, 9) * 92, i, 0.6)).filter(({ at: [x, , z] }) => lawn(x, z) && !paved(x + 2, z) && !paved(x - 2, z) && !ROWS.some((houses) => houses.some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < 12)))
export const FLOWERS: PlantSpot[] = range(22, (i) => spot(-188 + i * 13.4, 43.9, i, 0.6)).filter(({ at: [x] }) => Math.abs(x - SHRINE.x) > 5 && Math.abs(x - JETTY.x) > 5 && x < 108)
export const grass = (x: number, z: number) => lawn(x, z) && !inGarden(x, z) && noise2(x * 0.2, z * 0.2) > 0.32

const squidLamps = SQUID.map(([x, z]): Vec3 => [x, 3.2, z])
export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 4.6, z], reach: 17, power: 0.9, color: '#ffc98a' })), ...range(4, (i): Lamp => ({ at: [VATS.x - 17 + i * 11.4, Y + 4, VATS.z], reach: 13, power: 0.9, color: '#ffc07a' })), { at: [13, PIER.y + 2.4, -180], reach: 15, color: '#ffc98a' }, { at: [-109, Y + 3.4, 36], reach: 13, power: 0.8, color: '#ffd9a0' }, { at: [SHRINE.x, top + 2.6, mid - 1], reach: 12, power: 0.8, color: '#ffb866' }, { at: [JETTY.x, JETTY.y + 3, 96], reach: 16, power: 1.1, color: '#e8fff0' }]
export const POOLS: Pool[] = [{ at: [VATS.x - 6, 6, VATS.z], power: 60, reach: 30, color: '#ffbe78' }, { at: [13, 4.6, -180], power: 46, reach: 24, color: '#ffc98a' }, { at: [-109, 5, 36], power: 40, reach: 22, color: '#ffd9a0' }, { at: [SHRINE.x, top + 3.4, mid - 2.4], power: 36, reach: 20, color: '#ffb866' }, { at: [JETTY.x, 6.4, 98], power: 60, reach: 30, color: '#d8fff0' }]
export const GLINTS = [...squidLamps.map((at) => ({ at, paint: [60, 78, 70] as Vec3 })), { at: [JETTY.x, 4.4, 88] as Vec3, paint: [46, 58, 52] as Vec3 }, ...LAMP_POSTS.slice(0, 19).filter((_, i) => i % 2 === 0).map(([x, y, z]) => ({ at: [x, y + 4.6, z] as Vec3, paint: [30, 18, 8] as Vec3 })), { at: [13, PIER.y + 2.4, -180] as Vec3, paint: [34, 22, 9] as Vec3 }]
export const PARKED: Parked[] = [...parkedAlong([-124, UP, 33], [-118, UP, 33], 0, 1), ...parkedAlong([-58, UP, 33], [-48, UP, 33], 0, 2), ...parkedAlong([66, UP, 33], [72, UP, 33], 0, 3), ...parkedAlong([30, UP, -20], [30, UP, -17.6], Math.PI / 2, 4)]

// ——— People ———
const DAY = [5.5, 22] as [number, number], WORK = [6, 17.5] as [number, number], DUSK = [16, 22] as [number, number], DAWN = [4.5, 11] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 4300), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [6, 21], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
const worker = (at: Vec3, yaw: number, seed: number, kind: 'woman' | 'man', hours = WORK): Stander => ({ at, yaw, look: { ...someone(seed, kind), hat: true }, act: 'work', hours })
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'raptor', at: [-60, 40, 40], radius: 35, count: 3 }, { kind: 'swift', at: [-30, 20, 40], radius: 34, count: 8 }]
export const KITES: KiteSpot[] = [{ at: [-71, 2.23, 41.1], wind: 1.2 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-35.7, 2.23, 41.4], 2940),
  ...flyers(KITES, 3408),
  ...group([-20, UP, 35.6], 3, 1), ...group([-134, UP, 36], 2, 2), ...group([20, UP, 37], 3, 3, DUSK), ...group([72, UP, 37], 2, 5), ...group([-34, UP, -93.8], 3, 6), ...group([52, UP, -93.8], 2, 7), ...group([-46, UP, 38], 3, 8, DUSK),
  onBench(0, -0.4, 4401, 'look'), onBench(0, 0.4, 4404, 'sit'), onBench(2, 0, 4407, 'sit'), { at: [SHRINE.x + 4.6, top, SHRINE.head + 3], yaw: Math.PI, look: someone(4410, 'woman'), act: 'look', hours: DUSK }, { at: [-49, onSand(-49, 54)[1], 54], yaw: Math.PI, look: someone(4413, 'man'), act: 'picture', hours: DUSK }, { at: [PIER.x + 1, FLOOR, -150], yaw: 0, look: someone(4416, 'woman'), act: 'picture', hours: DAWN },
  worker([-40, UP, -46.5], 0, 4419, 'woman'), worker([-12, UP, -34.5], Math.PI, 4422, 'man'), worker([-20, UP, -52.5], 0, 4425, 'woman'), worker([59, UP, VATS.z + 5], Math.PI, 4428, 'man'), worker([75, UP, VATS.z - 5], 0, 4431, 'man'), worker([-25.6, onSand(-25.6, -100)[1], -100], 0.6, 4434, 'woman', DAWN), worker([41.6, onSand(41.6, -100.4)[1], -100.4], 0, 4437, 'man', DAWN),
  guest(1, 1, 4440, 'eat', 'bun-quay'), guest(1, -1, 4443, 'eat', 'bun-quay'), guest(2, 1, 4446, 'table', 'bun-quay'), guest(3, 1, 4448, 'eat', 'bun-quay'), guest(5, 1, 4449, 'eat', 'goi-ca-trich'), guest(5, -1, 4452, 'table', 'goi-ca-trich'), guest(6, 1, 4455, 'eat', 'goi-ca-trich'), guest(7, -1, 4458, 'eat', 'goi-ca-trich'),
]
export const WALKS: Walk[] = [
  { points: [[-192, UP, 35.4], [108, UP, 35.4]], count: 26, seed: 4500, hours: DAY, wide: 0.9 }, { points: [[-190, UP, 18.2], [108, UP, 18.2]], count: 18, seed: 4540, hours: DAY, wide: 0.5 }, { points: [[-76, UP, LANE + 0.7], [106, UP, LANE + 0.7]], count: 12, seed: 4570, hours: DAY, wide: 1.4 }, { points: [[PIER.x, FLOOR, -104], [PIER.x, FLOOR, -173]], count: 4, seed: 4590, hours: WORK, wide: 0.5 },
]
export const canDrive = (x: number, z: number) => (z > 20.6 && z < 31.4 && x < 110) || (Math.abs(x - ACROSS) < 3.8 && z < 22 && z > -94) || (Math.abs(z - LANE) < 3.8 && x > -80 && x < 110)

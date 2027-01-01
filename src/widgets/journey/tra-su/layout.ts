import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, daily, someone } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
import { box, move, rod } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { Blades } from '@/shared/nature/Grass'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { scatter } from '@/shared/nature/lib/scatter'
import { bench, lampPosts, stall } from '@/shared/nature/models/beach'
import { BOAT_HALF } from '@/shared/nature/models/boats'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { bicycle, drawRow, parkedAlong, row, rowBlocks, teaStall, type Goods, type Placed } from '@/shared/nature/models/street'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { dense, post, ribbon, slopes, solid, steps, wall } from '../kit/ways'
import { BRANCH, BRIDGE, bridge, DECK, DIKES, FORK, inMere, inRice, inYard, isRipe, land, lane, lawn, MERE, MOSQUE, onDike, onFork, onLand, PLAZA, ROAD, TOWER, TOWN, WAY, YARD } from './land'
import { bambooBridge, CLIMB, climbingPole, lookout, loom, mosque, nest, PRAYER, riverHouse, sugarHut, sugarThings } from './models'

const Y = TOWN, UP = Y + 0.05, W = Math.PI / 2, { height, offShore } = land, BASE = DECK, WIDE = 2.2
/** The first place on the bank, seen from the water, that stays dry. */
const shore = (x: number, back = 1.5): Vec3 => { let z = 84; while (offShore(x, z) > -back && z < 110) z += 0.25; return onLand(x, z) }

// ——— Streets ———
const WALLS = ['#e0d2b0', '#b5cfc4', '#e2bd7c', '#c9b393', '#a9c0cc'], SHUTTERS = ['#3f6f5a', '#6a4428', '#2f5d6a', '#7a5a3a'], GOODS: Goods[] = ['baskets', 'fruit', 'pots', 'cafe', 'sacks', 'silk']
const town = (x0: number, x1: number, seed: number) => row({ from: [x1, 134], to: [x0, 134], y: Y, depth: 10, styles: ['wood', 'old', 'wood', 'modern'], floors: [1, 2], walls: WALLS, shutters: SHUTTERS, tile: '#8a5a44', goods: GOODS, awnings: [null, '#a83a2e', null, '#2f6d6a'], width: [5, 7.6], seed })
export const ROWS: Placed[][] = [town(-198, -140, 81), town(-82, 14, 84), town(24, 98, 88)]
export const ROADS: Road[] = [{ points: [[-196, UP, ROAD], [196, UP, ROAD]], bikes: 14, cars: 3, lanes: { bike: 2.6, car: 1.6 }, pace: 0.65 }]
/** Houses of the Chăm weavers, on posts, with their stairs towards the road. */
const RIVER_HOUSES = [[-166, 0], [-148, 1], [-82, 2], [-62, 3], [-44, 4]].map(([x, i]) => ({ at: [x!, Y, 107] as Vec3, w: 7.4 + (i! % 2) * 1.2, tint: ['#a9c4b4', '#c9a878', '#b8cdd6', '#b5946a', '#cdd2b0'][i!]!, roof: i! % 2 ? '#8a4f3c' : '#9a9a94', seed: i! })), F = 2.5
const LOOMS = RIVER_HOUSES.map(({ at: [x, , z] }, i): Vec3 => [x - 1.6, UP, z - 0.4 + (i % 2) * 0.5])

// ——— Boats ———
export const STOPS: Stop[] = [
  { name: t('Bến xuồng rừng tràm'), berth: [4, 83.6], ashore: { position: [4, BASE + 0.07, 88.4], yaw: Math.PI } },
  { name: t('Chân tháp vọng rừng'), berth: [-4, -100.6], ashore: { position: [-4, BASE + 0.02, -105], yaw: 0 } },
]
export { WAY }
const rower = (start: number, crew: number, speed: number, guests?: Vessel['guests']): Vessel => ({ kind: 'boat', x: MERE.x, z: MERE.z, yaw: 0, half: BOAT_HALF, round: { rx: MERE.rx - 11, rz: MERE.rz - 10, speed, start }, crew, guests })
export const FLEET: Vessel[] = [
  rower(0, 3, 0.8, [[0.5, 0.34, 0], [1.9, 0.34, 0]]), rower(Math.PI, 8, 0.8, [[0.5, 0.34, 0]]),
  ...[[-9, 88.4, 0.08], [-17.4, 87.2, -0.1], [17, 88.3, 0.05], [25.6, 87, -0.12], [-12, -107.4, W]].map(([x, z, yaw]): Vessel => ({ kind: 'boat', x: x!, z: z!, yaw: yaw!, half: BOAT_HALF })), { kind: 'boat', x: 46, z: 87, yaw: 0.2, half: BOAT_HALF, guests: [[0.5, 0.34, 0]] },
]
/** Which of them are under way, and leave a track in the green. */
export const ROWERS = [0, 1] as const

// ——— Things to use ———
export const COUNTERS = { bun: [-20, UP, 103] as Vec3, canh: [-8.6, UP, 103] as Vec3, banh: [25, UP, 103] as Vec3 }, STALL: Vec3 = [40, Y, 102]
export const TABLES: Table[] = [
  { at: [-21, UP, 108.6], foodId: 'bun-ca', view: 0.4, chairs: '#2f6ea8' }, { at: [-16, UP, 112.4], chairs: '#c23a2c' }, { at: [-9, UP, 108.6], foodId: 'canh-dien-dien', view: 0.4, chairs: '#e0a83a' }, { at: [-4, UP, 112.4], chairs: '#2f7d55' },
  { at: [25, UP, 108.6], foodId: 'banh-bo', view: 0.5, chairs: '#2f7d55' }, { at: [31, UP, 111.6], chairs: '#e0a83a' },
]
const ON_TOP = BASE + CLIMB.at(-1)![1]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'rung-tram': { at: [10.6, UP, 97.6], turn: 0 }, 'cau-tre': { at: [55.6, UP, 97.4], turn: 0 }, 'thap-vong-rung': { at: [-1.6, BASE, -121.6], turn: 0 }, 'canh-dong-thot-not': { at: onLand(113.4, 101), turn: -0.6 }, 'lang-cham-chau-phong': { at: [-100, UP, 130.6], turn: Math.PI },
}
export const BENCHES = [{ at: [-3, UP, 97] as Vec3, yaw: 0 }, { at: [18, UP, 97] as Vec3, yaw: 0, taken: true }, { at: [36, UP, 97] as Vec3, yaw: 0 }, { at: [0.4, BASE + 0.02, -112.2] as Vec3, yaw: Math.PI }, { at: [116.4, UP, 23.4] as Vec3, yaw: W }, { at: [-104, UP, 117.6] as Vec3, yaw: Math.PI, taken: true }]

// ——— Places for the tasks ———
export const BLOSSOMS: Vec3[] = [-57, -49, -40, -32, 20].map((x) => shore(x, 3.2))
/** On the west side of the bridge, where the keepers let their traps down. */
const beside = (leg: number, t: number): Vec3 => { const a = BRIDGE[leg]!, b = BRIDGE[leg + 1]!, dx = b[0] - a[0], dz = b[2] - a[2], long = Math.hypot(dx, dz); return [a[0] + dx * t - Math.abs(dz / long) * 0.78, DECK + 0.03, a[2] + dz * t + Math.sign(dx * dz) * (Math.abs(dx) / long) * 0.78] }
export const TRAPS: Vec3[] = [beside(1, 0.5), beside(2, 0.45), beside(3, 0.4), beside(4, 0.5)]
export const PANS: Vec3[] = [-3.6, 0, 3.6].map((x) => [YARD.x + x, UP, YARD.z - 1])

// ——— What one bumps into ———
const LAMP_POSTS: Vec3[] = [...range(24, (i): Vec3 => [-190 + i * 16.6, Y, 118.6]).filter(([x]) => !RIVER_HOUSES.some(({ at }) => Math.abs(at[0] - x) < 2.4)), [-1, Y, 95.6], [9, Y, 95.6], [62.6, Y, 96.6]]
const [T, H] = [TOWER, 3.5], climb = CLIMB.map(([x, y, z]): Vec3 => [T.x + x, BASE + y, T.z + z]), QUAYS = { dock: { x: 4, z: 89.2, w: 7, d: 6.4 }, tower: { x: 3, z: -118, w: 20, d: 14 }, pier: { x: -4, z: -107, w: 5, d: 8.4 }, fork: FORK }
const FORK_RAILS = [[[73.5, 6.6], [75.6, 6.6]], [[73.9, 1.4], [75.6, 1.4]], [[75.6, 1.4], [75.6, 2.85]], [[75.6, 5.15], [75.6, 6.6]]] as const
const low = (x: number, z: number, w: number, d: number, y = BASE, high = 1) => wall([x, y, z], [w, high, d])
/** Short pieces of rail on both sides of a bridge, except where another way leaves. */
const rails = (points: readonly Vec3[]): Block[] => dense(points, 1.1).slice(1).flatMap((to, i, all) => { const from = i ? all[i - 1]! : points[0]!, dx = to[0] - from[0], dz = to[2] - from[2], long = Math.hypot(dx, dz); if (long < 0.01) return []; return [-1, 1].flatMap((k): Block[] => { const x = (from[0] + to[0]) / 2 - (dz / long) * k * 1.12, z = (from[2] + to[2]) / 2 + (dx / long) * k * 1.12; return bridge(x, z) < 0.85 || onFork(x, z) || z < -111 ? [] : [wall([x, (from[1] + to[1]) / 2 - 0.1, z], [long, 1.15, 0.12], Math.atan2(-dz, dx))] }) })
export const BLOCKS: Block[] = [
  ...LAMP_POSTS.map((at) => post(at, 0.24, 4)), ...ROWS.flatMap(rowBlocks),
  // The landing, the bridges, and the deck below the tower
  ...Object.values(QUAYS).map(({ x, z, w, d }) => solid([x, BASE - 0.2, z], [w, 0.2, d], '#8a7257', { hidden: true })), ...slopes([[4, BASE, 92.2], [4, UP, 95.4]], 5), ...slopes(BRIDGE, WIDE), ...slopes(BRANCH, WIDE), ...rails(BRIDGE), ...rails(BRANCH),
  ...FORK_RAILS.map(([[ax, az], [bx, bz]]) => low((ax + bx) / 2, (az + bz) / 2, Math.max(bx - ax, 0.14), Math.max(bz - az, 0.14))), low(QUAYS.tower.x, -125, 20, 0.14), low(-7, -118, 0.14, 14), low(13, -121.4, 0.14, 7.2), low(13, -112.6, 0.14, 3.2), low(6, -111, 14, 0.14), ...[-6.5, -1.5].map((x) => low(x, -107, 0.14, 8)),
  // The tower: stairs between walls that are only bars, and the floor at the top with its hole
  ...slopes(climb, 1.25), ...[low(T.x - H, T.z, 0.16, H * 2, BASE, ON_TOP - BASE), low(T.x + H, T.z, 0.16, H * 2, BASE, ON_TOP - BASE), low(T.x, T.z - H, H * 2, 0.16, BASE, ON_TOP - BASE), low(T.x + 0.9, T.z + H, H * 2 - 1.8, 0.16, BASE, ON_TOP - BASE), low(T.x - 2.6, T.z + H, 1.8, 0.16, BASE + 3, ON_TOP - BASE - 3)],
  solid([T.x - 1.25, ON_TOP - 0.14, T.z], [5.9, 0.14, 8.4], '#8a7257', { hidden: true }), solid([T.x + 2.95, ON_TOP - 0.14, T.z - 3.1], [2.5, 0.14, 2.2], '#8a7257', { hidden: true }), solid([T.x + 3.75, ON_TOP - 0.14, T.z + 1.1], [0.9, 0.14, 6.2], '#8a7257', { hidden: true }),
  ...[-4.15, 4.15].flatMap((k) => [low(T.x + k, T.z, 0.14, 8.4, ON_TOP, 1.1), low(T.x, T.z + k, 8.4, 0.14, ON_TOP, 1.1)]), low(T.x + 1.75, T.z + 1.1, 0.1, 6, ON_TOP, 1.1),
  // The weavers: one can go up to the porch, and walk about below
  ...RIVER_HOUSES.flatMap(({ at: [x, y, z], w }) => [...range(3, (i) => range(4, (k) => post([x + (i - 1) * (w / 2 - 0.25), y, z + (k - 1.5) * 2.4], 0.24, F))).flat(), solid([x, y + F - 0.1, z], [w + 0.3, 0.19, 8.4], '#7d6043', { hidden: true }), wall([x, y + F, z - 1], [w, 3, 6]), ...slopes([[x, y + 0.05, z + 7], [x, y + F + 0.09, z + 4.1]], 1.4), ...[-1, 1].map((k) => low(x + k * (w / 4 + 0.4), z + 4, w / 2 - 0.8, 0.12, y + F))]), ...LOOMS.map(([x, y, z]) => wall([x, y, z], [1.6, 1.4, 1.9])),
  wall([MOSQUE.x, Y, MOSQUE.z - 0.8], [PRAYER.w + 2, 9, PRAYER.d + 3]),
  ...[-1, 1].flatMap((x) => [-1, 0, 1].map((z) => post([YARD.x + z * 5.52, Y, YARD.z + x * 3.68], 0.22, 2.8))), wall([YARD.x - 1.2, Y, YARD.z + 5.2], [5.4, 0.8, 0.9]),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), ...Object.values(COUNTERS).map((at) => wall(at, [1.7, 1, 0.8])), wall(STALL, [2.8, 2.6, 1.1]),
]

// ——— What one sees ———
const flat = (x0: number, x1: number, z0: number, z1: number, color = '#bcae90', up = 0.03) => box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, Y + up - 0.025, (z0 + z1) / 2], surface: 'tiles' })
const kitchen = ([x, y, z]: Vec3, color: string) => [box(1.6, 0.86, 0.75, '#6f5238', { at: [x, y + 0.42, z], surface: 'planks' }), box(1.7, 0.05, 0.85, '#c4cacb', { at: [x, y + 0.87, z], surface: 'steel' }), rod(0.24, 0.22, 0.4, '#b9c0c2', { at: [x - 0.45, y + 1.08, z], surface: 'steel' }, 18), rod(0.215, 0.215, 0.01, color, { at: [x - 0.45, y + 1.28, z], surface: 'broth' }, 18), ...range(5, (i) => box(0.16, 0.07, 0.16, '#f3f0e8', { at: [x + 0.4, y + 0.93 + i * 0.05, z - 0.1] })), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.04, 0.04, 2.5, '#8f7a48', { at: [x + a * 1.35, y + 1.25, z + b * 1.2], surface: 'trunk' }, 6))), box(3.2, 0.07, 1.7, '#a08a58', { at: [x, y + 2.72, z + 0.72], turn: [0.3, 0, 0], surface: 'weave' }), box(3.2, 0.07, 1.7, '#a08a58', { at: [x, y + 2.72, z - 0.72], turn: [-0.3, 0, 0], surface: 'weave' })]
const planks = ({ x, z, w, d }: { x: number; z: number; w: number; d: number }) => [...range(Math.round(w / 0.34), (i) => box(0.31, 0.09, d, chance(i + x) > 0.5 ? '#94795a' : '#846a4c', { at: [x - w / 2 + 0.17 + i * 0.34, BASE - 0.045, z], surface: 'planks' })), ...range(Math.ceil(w / 3) + 1, (i) => range(Math.ceil(d / 3) + 1, (k) => rod(0.1, 0.12, 2.7, '#5d4a38', { at: [x - w / 2 + 0.15 + (i * (w - 0.3)) / Math.ceil(w / 3), BASE - 1.45, z - d / 2 + 0.15 + (k * (d - 0.3)) / Math.ceil(d / 3)], surface: 'bark' }, 7))).flat()]
export const SCENERY: Part[] = [
  part('ground', false, 520, () => [flat(PLAZA.x0, PLAZA.x1, PLAZA.z0, PLAZA.z1), flat(MOSQUE.x - 17, MOSQUE.x + 17, ROAD + 4.6, MOSQUE.z + 14, '#cbbfa4'), flat(50, 64, 96, 101.6), ribbon([[-198, Y, ROAD], [0, Y, ROAD], [198, Y, ROAD]], 9, '#5a5a5c', 'asphalt', 0.045), ribbon([[110, Y, 119.4], [110, Y, 102], [110, Y, 84]], 3, '#a88f66', 'concrete', 0.03)]),
  part('quays', true, 420, () => [...Object.values(QUAYS).flatMap(planks), ...steps([[4, BASE, 92.2], [4, UP, 95.4]], 5, '#8a7257', { surface: 'planks' }), ...([[[13, -125], [-7, -125]], [[-7, -125], [-7, -111.2]], [[13, -125], [13, -117.8]], [[13, -111.2], [-1.4, -111.2]], [[-6.5, -111.2], [-6.5, -103]], [[-1.5, -111.2], [-1.5, -103]], ...FORK_RAILS] as const).flatMap(([[ax, az], [bx, bz]]) => railing([ax, BASE, az], [bx, BASE, bz], '#8f7a48'))]),
  part('bridge south', true, 420, () => bambooBridge(BRIDGE.slice(0, 5), WIDE, bridge)), part('bridge north', true, 420, () => bambooBridge(BRIDGE.slice(4), WIDE, bridge)), part('branch', true, 300, () => bambooBridge(BRANCH, WIDE, bridge)),
  part('tower', true, 9999, () => move([...lookout(ON_TOP - BASE), ...steps(CLIMB, 1.15, '#94795a', { surface: 'planks', rail: '#7a5a3c' })], { at: [T.x, BASE, T.z] })), part('nests', false, 260, () => NESTS.flatMap((at, i) => move(nest(i * 9), { at, turn: [0, i * 2, 0] }))),
  ...RIVER_HOUSES.map(({ at, w, tint, roof, seed }) => part(`weavers ${seed}`, false, 420, () => move(riverHouse(w, tint, roof, seed), { at }))), part('looms', false, 120, () => LOOMS.flatMap((at, i) => move(loom(i), { at }))),
  part('mosque', false, 9999, () => move(mosque(), { at: [MOSQUE.x, Y, MOSQUE.z] })), ...ROWS.map((houses, i) => part(`houses ${i}`, i > 0, 95, () => drawRow(houses), () => drawRow(houses, true))),
  part('sugar', false, 260, () => [...move(sugarHut(8, 12), { at: [YARD.x, Y, YARD.z], turn: [0, W, 0] }), ...move(sugarThings(), { at: [YARD.x - 3.4, Y, YARD.z + 5] })]), part('climbing poles', false, 200, () => PALMS.filter((_, i) => i % 4 === 1).flatMap(({ at: [x, y, z], scale }) => move(climbingPole(8.2 * scale), { at: [x, y, z + 0.34 * scale] }))),
  part('kitchens', true, 110, () => [...kitchen(COUNTERS.bun, '#e0a628'), ...kitchen(COUNTERS.canh, '#d8862e'), ...kitchen(COUNTERS.banh, '#f0e2c0'), ...stall(STALL, '#3f7f5a', 'fruit'), ...teaStall([-52, Y, 129.6], Math.PI + 0.3), ...teaStall([70, Y, 129.6], Math.PI - 0.2)]), part('tables', true, 100, () => TABLES.flatMap(({ at }) => table(at))),
  part('bicycles', true, 90, () => [[-30, 131.4], [46, 131.4], [-70, 117.8]].flatMap(([x, z], i) => move(bicycle(['#2c4a3a', '#7a2f28', '#2f4d6a'][i % 3]), { at: [x!, UP, z!], turn: [0, W, 0.08] }))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('information', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 170, () => lampPosts(LAMP_POSTS)),
]

// ——— Plants ———
const spot = (x: number, z: number, i: number, scale: number, y = height(x, z) - 0.06): PlantSpot => ({ at: [x, y, z], turn: i * 1.9, scale: scale * (0.84 + chance(i) * 0.34) })
const nearDeck = (x: number, z: number, room: number) => Object.values(QUAYS).some((q) => Math.abs(x - q.x) < q.w / 2 + room && Math.abs(z - q.z) < q.d / 2 + room)
/** The melaleucas, planted in rows long ago and grown as they liked. They stand in the water. */
const FOREST: PlantSpot[] = range(47, (i) => range(46, (k) => { const n = i * 46 + k; return spot(-166 + i * 5.8 + (chance(n) - 0.5) * 3, -170 + k * 5.8 + (chance(n + 900) - 0.5) * 3, n, 1, 0) })).flat().filter(({ at: [x, , z] }) => offShore(x, z) > 1 && lane(x, z) > 5.6 && bridge(x, z) > 2.3 && inMere(x, z) < -1.5 && !nearDeck(x, z, 3.4) && !(Math.abs(x - 4) < 26 && z > 76))
export const MELALEUCAS: PlantSpot[][] = [0, 1, 2].map((k) => FOREST.filter((_, i) => i % 3 === k))
const NESTS: Vec3[] = [...FOREST].filter(({ at: [x, , z] }) => { const d = Math.hypot(x - T.x, z - T.z); return d > 12 && d < 62 }).filter((_, i) => i % 23 === 4).slice(0, 9).map(({ at: [x, , z], scale }) => [x, 8.5 * scale, z])
export const LILIES: PlantSpot[] = range(240, (i) => spot(MERE.x + (noise2(i * 1.7, 3) - 0.5) * 84, MERE.z + (noise2(i * 2.3, 9) - 0.5) * 62, i, 1, 0.01)).filter(({ at: [x, , z] }) => { const off = inMere(x, z); return off > -1 && off < 5 }).slice(0, 44)
const outside = (y: number, x: number, z: number) => y > 0.6 && (x < -171 || z < -175) && !inRice(x, z)
/** Where the forest goes on beyond the water. */
export const WOODS = [scatter(900, 3, [-470, -171], [-420, 190], height, outside), scatter(620, 5, [-180, 190], [-470, -176], height, outside)]
/** Sugar palms on the dikes. */
export const PALMS: PlantSpot[] = [
  ...DIKES.x.flatMap((x, i) => range(15, (k) => spot(x + (chance(k + i * 20) > 0.5 ? 1.5 : -1.5), -126 + k * 14.4 + chance(k * 3 + i) * 5, k + i * 20, 1))).filter(({ at: [x, , z] }, i) => chance(i * 5 + 2) > 0.3 && !inYard(x, z) && !DIKES.z.some((d) => Math.abs(d - z) < 1.8) && Math.hypot(x - 113, z - 101) > 4 && Math.hypot(x - 110.2, z - 50) > 9),
]
/** The same beyond the edge of what one can walk to. */
export const FAR_PALMS: PlantSpot[] = [...range(150, (i) => spot(203 + chance(i) * 250, -230 + chance(i + 300) * 400, i + 90, 1.02)), ...range(40, (i) => spot(-196 + i * 11, 176 + chance(i) * 40, i + 260, 1))]
const clear = (x: number, z: number, room: number) => !ROWS.some((houses) => houses.some(({ at }) => Math.hypot(at[0] - x, at[2] - z - 4) < room)) && !RIVER_HOUSES.some(({ at }) => Math.abs(at[0] - x) < 6 && Math.abs(at[2] - z) < 9.5) && !BLOSSOMS.some((at) => Math.hypot(at[0] - x, at[2] - z) < 3.4) && Math.abs(x - 110) > 3
export const TREES: PlantSpot[] = [...range(18, (i) => spot(-188 + i * 17, 147 + chance(i) * 9, i, 0.85)).filter(({ at: [x] }) => Math.abs(x - MOSQUE.x) > 20), ...range(300, (i) => spot(noise2(i * 1.31, 4) * 396 - 198, 94 + noise2(i * 2.17, 8) * 24, i + 40, 0.72)).filter(({ at: [x, , z] }) => lawn(x, z) && clear(x, z, 8) && offShore(x, z) < -3 && !(x > 46 && x < 66)).slice(0, 26), spot(-24, 116.4, 91, 0.8), spot(14, 117.6, 92, 0.85), spot(46, 115.6, 93, 0.8)]
export const COCONUTS: PlantSpot[] = range(60, (i) => spot(-194 + i * 6.6, 142 + chance(i) * 34, i, 0.9)).filter(({ at: [x, , z] }) => Math.hypot(x - MOSQUE.x, z - MOSQUE.z) > 24 && z > 149)
export const BUSHES: PlantSpot[] = range(900, (i) => spot(-198 + noise2(i * 3.1, 5) * 396, 92 + noise2(i * 5.7, 9) * 100, i, 0.55)).filter(({ at: [x, , z] }) => lawn(x, z) && clear(x, z, 9) && z > 92).slice(0, 170)
export const NIPAS: PlantSpot[] = range(700, (i) => spot(-168 + noise2(i * 1.31, 4) * 272, 86 + noise2(i * 2.17, 8) * 9, i, 0.62)).filter(({ at: [x, , z] }) => { const off = offShore(x, z); return off > -1 && off < 1.2 && Math.abs(x - 4) > 36 && Math.abs(x - 60) > 5 && !BLOSSOMS.some((at) => Math.abs(at[0] - x) < 4) }).slice(0, 46)
export const grass = (x: number, z: number) => inRice(x, z) || (lawn(x, z) && clear(x, z, 8) && noise2(x * 0.2, z * 0.2) > 0.34)
export const blades: Blades = (x, z) => (inRice(x, z) ? (isRipe(x, z) ? { paint: [3, 1.75, 0.75], tall: 0.66 } : { paint: [1.3, 1.35, 0.85], tall: 0.52 }) : null)

// ——— Light ———
export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 4.6, z], reach: 17, power: 0.9, color: '#ffc98a' })), { at: [YARD.x, Y + 1, YARD.z], reach: 14, power: 1.1, color: '#ff9a4a' }, { at: [T.x, ON_TOP + 2.2, T.z], reach: 12, power: 0.8, color: '#ffc98a' }, ...Object.values(COUNTERS).map(([x, y, z]): Lamp => ({ at: [x, y + 2.3, z + 1.4], reach: 12, power: 0.8, color: '#ffd9a0' })), { at: [MOSQUE.x, Y + 5, MOSQUE.z - 14], reach: 24, power: 0.9, color: '#ffe2b0' }]
export const POOLS: Pool[] = [{ at: [YARD.x, 3.4, YARD.z], power: 50, reach: 22, color: '#ff9a4a' }, { at: [0, 6, 106], power: 60, reach: 34, color: '#ffd9a0' }, { at: [MOSQUE.x, 9, MOSQUE.z - 20], power: 60, reach: 34, color: '#ffe2b0' }, { at: [T.x, ON_TOP + 3, T.z], power: 30, reach: 18, color: '#ffc98a' }]
export const GLINTS = [[-1, 95.6], [9, 95.6], [62.6, 96.6]].map(([x, z]) => ({ at: [x!, Y + 4.6, z!] as Vec3, paint: [26, 16, 7] as Vec3 }))
export const PARKED: Parked[] = [...parkedAlong([32, UP, 117], [44, UP, 117], 0, 1), ...parkedAlong([-130, UP, 130.6], [-124, UP, 130.6], 0, 2), ...parkedAlong([60, UP, 130.8], [68, UP, 130.8], 0, 3)]

// ——— People ———
const DAY = [5.5, 21] as [number, number], WORK = [5, 17.5] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 8300), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * W, look: { ...someone(seed), hat: false }, act, hours: [5.5, 20], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
const worker = (at: Vec3, yaw: number, seed: number, kind: 'woman' | 'man', act: Stander['act'] = 'work', hat = true): Stander => ({ at, yaw, look: { ...someone(seed, kind), hat }, act, hours: WORK })
export const BIRDS: Flock[] = [{ kind: 'egret', at: [MERE.x, 13, MERE.z], radius: 26, count: 16 }, { kind: 'egret', at: [28, 16, -90], radius: 34, count: 18 }, { kind: 'egret', at: [-90, 15, -96], radius: 30, count: 14 }, { kind: 'egret', at: [150, 7, -30], radius: 24, count: 9 }]
export const STANDERS: Stander[] = [
  ...daily([14, UP + 0.02, 109], 8440), ...group([-14, UP, 99.6], 3, 1), ...group([46, UP, 107], 3, 2), ...group([-118, UP, 139], 3, 3), ...group([-30, UP, 130], 2, 4), ...group([84, UP, 130], 3, 5), ...group([113, height(113, 112) + 0.02, 112], 2, 6),
  { at: [T.x - 2.8, ON_TOP + 0.02, T.z - 2.6], yaw: 0.6, look: someone(8510, 'woman'), act: 'picture', hours: DAY }, { at: [76.3, DECK + 0.03, -12], yaw: W, look: someone(8513, 'man'), act: 'picture', hours: DAY }, { at: [-5.6, BASE + 0.02, -122.6], yaw: 0.4, look: someone(8516, 'man'), act: 'look', hours: DAY },
  worker([LOOMS[1]![0], UP, LOOMS[1]![2] + 1.5], 0, 8520, 'woman', 'work', false), worker([LOOMS[3]![0], UP, LOOMS[3]![2] + 1.5], 0, 8523, 'woman', 'work', false), worker([-3.2, UP, 94.9], 0.4, 8526, 'woman', 'crouch'),
  ...([[120, -10, 'woman'], [123, -12, 'man'], [150, 24, 'woman'], [128, 60, 'man'], [131, 62, 'woman'], [156, -50, 'woman']] as const).map(([x, z, kind], i) => worker(onLand(x, z), i, 8530 + i * 3, kind)), worker([YARD.x + 6.6, UP, YARD.z + 2.4], W, 8550, 'man'),
  onBench(1, -0.4, 8560, 'look'), onBench(1, 0.4, 8563, 'sit'), onBench(5, 0, 8566, 'sit'), guest(1, 1, 8570, 'eat', 'bun-ca'), guest(1, -1, 8573, 'eat', 'bun-ca'), guest(3, 1, 8576, 'eat', 'canh-dien-dien'), guest(3, -1, 8579, 'table', 'canh-dien-dien'), guest(5, -1, 8582, 'eat', 'banh-bo'),
]
export const WALKS: Walk[] = [
  { points: [[-192, UP, 130.2], [-132, UP, 130.2], [-60, UP, 130.2], [96, UP, 130.2]], count: 20, seed: 8600, hours: DAY, wide: 0.5 }, { points: [[-24, UP, 114.6], [46, UP, 114.2], [55, UP, 99.4]], count: 9, seed: 8640, hours: DAY, wide: 0.6 },
  { points: BRIDGE.slice(1, 9).map(([x, y, z]): Vec3 => [x, y + 0.03, z]), count: 7, seed: 8660, hours: [6, 18], wide: 0.2 }, { points: [onLand(110, 82), onLand(110, 44), onLand(110, 8)], count: 3, seed: 8680, hours: WORK, wide: 0.1 },
]
export const canDrive = (x: number, z: number) => (Math.abs(z - ROAD) < 4.6 && Math.abs(x) < 196) || (Math.abs(x - 110) < 1.5 && z > 84 && z < ROAD) || (onDike(x, z, 1.4) && z < 86)

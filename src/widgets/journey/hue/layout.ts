import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily, flyers } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
import { box, move } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { KiteSpot } from '@/shared/nature/Kites'
import type { PlantSpot } from '@/shared/nature/Copies'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { bench, stall } from '@/shared/nature/models/beach'
import { BOAT_HALF } from '@/shared/nature/models/boats'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { before, cyclo, drawRow, drawSkyline, oldLamp, parkedAlong, row, rowBlocks, skyline, skylineBlocks, type Placed } from '@/shared/nature/models/street'
import { hall, threeGates, urn } from '@/shared/nature/models/temple'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import { bend, type Road } from '../kit/roads'
import { gateLegs, post, ribbon, slopes, solid, steps, stretches, wall } from '../kit/ways'
import { BRIDGE_X, CITY, CLIMB, DECK, HILL, land, lawn, MOAT, NORTH_ROAD, onHill, paved, RIVER, STREET } from './land'
import { DRAGON_HALF, flagTower, GATE, lotuses, noonGate, parapet, PIERS, sevenStoreys, steelBridge, TIERS } from './models'

const Y = CITY, UP = Y + 0.05, STONE = '#a39a88', PAVING = '#b3a893', BRICK = '#9d735a', { height, offShore } = land
/** Back wall of Ngọ Môn; the hall of Supreme Harmony behind it; the flag tower and the wall of the citadel. */
export const NOON: Vec3 = [0, Y, -149], HARMONY: Vec3 = [0, Y, -208], FLAG: Vec3 = [0, Y, -80], WALL_Z = -76, GATES = [-38, 38], TOP = Y + GATE.high
export const TOWER: Vec3 = [HILL.x, HILL.y, -74]

// ——— Streets ———
/** Over the river and back: open at both ends. */
const SOUTH: Vec3[] = [[-196, 2.05, STREET], [-60, 2.05, STREET], [70, 2.05, STREET], [98, 2.05, STREET - 0.5]], OVER: Vec3[] = [[BRIDGE_X, DECK + 0.03, 42], [BRIDGE_X, DECK + 0.03, -42]]
const LINE: Vec3[] = [...SOUTH, [107, 2.3, 60.6], [BRIDGE_X, 3.2, 53], ...OVER, [BRIDGE_X, 3.4, -48], [106, 2.2, -52.6], [96, 2.05, NORTH_ROAD], [0, 2.05, NORTH_ROAD], [-96, 2.05, NORTH_ROAD]]
export const ROADS: Road[] = [{ points: bend(LINE, 3), bikes: 26, cars: 5, lanes: { bike: 2, car: 1.5 }, pace: 0.7 }, { points: [[122, 2.05, STREET], [196, 2.05, STREET]], bikes: 5, lanes: { bike: 2 }, pace: 0.7 }]
const RAMPS: Vec3[][] = [[[BRIDGE_X, Y, 58], [BRIDGE_X, DECK, 42]], [[BRIDGE_X, Y, -57], [BRIDGE_X, DECK, -42]]]
const street = (x0: number, x1: number, seed: number) => row({ from: [x1, 76], to: [x0, 76], y: Y, depth: 12, styles: ['french', 'old', 'french', 'modern'], floors: [2, 4], walls: ['#d8b45c', '#e0c27a', '#d9c49a', '#c9a487', '#b9c4b0'], shutters: ['#2f5d4a', '#3a6a58', '#6a3a26'], goods: ['hats', 'cafe', 'silk', 'books', 'baskets', 'lanterns'], awnings: [null, '#a83a2e', '#2f6d6a', null], width: [5, 8], seed })
export const ROWS: Placed[][] = [street(-196, -100, 31), street(-92, -4, 32), street(4, 98, 33), street(120, 196, 34)]
const FAR = skyline({ from: 120, to: 640, y: Y, count: 420, seed: 9, floors: [1, 5], walls: ['#d8b45c', '#e0c27a', '#d9c49a', '#c9a487', '#b9c4b0', '#e4e0d4'], keep: (x, z) => (z > 98 && x > -330) || (z < -248 && Math.abs(x) < 420) || (x > 132 && z < -72) || (x > 210 && Math.abs(z) > 76) })

// ——— Quays and boats ———
const quay = (x: number, side: 1 | -1): Block[] => [solid([x, 0.7, side * 38.1], [8, 0.2, 5.2], '#8a7257'), ...slopes([[x, 0.9, side * 40.2], [x, UP, side * 43.4]], 4)]
export const STOPS: Stop[] = [
  { name: t('Bến Tòa Khâm'), berth: [0, 32.4], ashore: { position: [0, 0.92, 37.6], yaw: 0 } }, { name: t('Bến Phu Văn Lâu'), berth: [0, -32.4], ashore: { position: [0, 0.92, -37.6], yaw: 0 } }, { name: t('Bến chùa Thiên Mụ'), berth: [HILL.x, -32.4], ashore: { position: [HILL.x, 0.92, -37.6], yaw: 0 } },
]
export const WAY: [number, number][] = [[0, 32.4], [26, 29], [50, 18], [58, 0], [50, -18], [26, -29], [0, -32.4], [-30, -29], [-70, -22], [-112, -29], [HILL.x, -32.4], [-162, -25], [-170, -6], [-156, 10], [-110, 17], [-60, 20], [-24, 29]]
export const FLEET: Vessel[] = [
  { kind: 'dragon', x: 84, z: 33, yaw: 0, half: DRAGON_HALF }, { kind: 'dragon', x: 84, z: 28.6, yaw: 0.03, half: DRAGON_HALF }, { kind: 'dragon', x: 78, z: -33, yaw: Math.PI, half: DRAGON_HALF }, { kind: 'dragon', x: 158, z: 6, yaw: 0, half: DRAGON_HALF, round: { rx: 26, rz: 15, speed: 1.3, start: 0 } },
  ...range(5, (i): Vessel => ({ kind: 'boat', x: -84 - i * 6, z: 36 - (i % 2), yaw: Math.PI / 2 + (chance(i) - 0.5) * 0.3, half: BOAT_HALF })), { kind: 'boat', x: -52, z: -1, yaw: 0, half: BOAT_HALF, round: { rx: 44, rz: 6, speed: 0.6, start: 1 }, crew: 4 }, { kind: 'boat', x: -52, z: -1, yaw: 0, half: BOAT_HALF, round: { rx: 44, rz: 6, speed: 0.6, start: 4 }, crew: 5 }, { kind: 'boat', x: 176, z: -28, yaw: 0.4, half: BOAT_HALF, crew: 6 },
]

// ——— Things to use ———
export const COUNTERS = { bo: [-32, UP, 47] as Vec3, hen: [32, UP, 47] as Vec3 }, STALL: Vec3 = [54, Y, 47]
export const TABLES: Table[] = [
  { at: [-26, UP, 46.4], foodId: 'bun-bo', view: Math.PI * 0.9, chairs: '#c23a2c' }, { at: [-26, UP, 49.6], chairs: '#2d63a8' }, { at: [-38, UP, 48], chairs: '#c23a2c' }, { at: [26, UP, 46.4], foodId: 'com-hen', view: -Math.PI * 0.9, chairs: '#2f7d55' }, { at: [26, UP, 49.6], chairs: '#2f7d55' }, { at: [38, UP, 48], chairs: '#2d63a8' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = { 'ngo-mon': { at: [8.4, UP, -102.6], turn: Math.PI }, 'thien-mu': { at: [HILL.x + 7, HILL.y, -66], turn: Math.PI / 2 }, 'truong-tien': { at: [70, UP, 44.6], turn: Math.PI }, 'ca-hue': { at: [7, UP, 44.6], turn: Math.PI } }
export const BENCHES = [{ at: [-12, UP, 43.4] as Vec3, yaw: 0 }, { at: [14, UP, 43.4] as Vec3, yaw: 0, taken: true }, { at: [62, UP, 43.4] as Vec3, yaw: 0 }, { at: [-56, UP, 43.4] as Vec3, yaw: 0, taken: true }, { at: [HILL.x - 7.6, HILL.y, -67] as Vec3, yaw: Math.PI / 2 }]

// ——— Walls ———
interface Stretch { at: Vec3; size: Vec3 }
const between = (x0: number, x1: number, z: number, high: number, thick: number): Stretch => ({ at: [(x0 + x1) / 2, Y, z], size: [Math.abs(x1 - x0), high, thick] }), long = (x: number, z0: number, z1: number, high: number, thick: number): Stretch => ({ at: [x, Y, (z0 + z1) / 2], size: [thick, high, Math.abs(z1 - z0)] })
/** The citadel along the river, with two gates, and the wall of the Imperial City on both sides of Ngọ Môn. */
const WALLS: Stretch[] = [between(-96, GATES[0]! - 3, WALL_Z, 4.6, 4), between(GATES[0]! + 3, -22, WALL_Z, 4.6, 4), between(22, GATES[1]! - 3, WALL_Z, 4.6, 4), between(GATES[1]! + 3, 130, WALL_Z, 4.6, 4), long(-96, -240, WALL_Z, 4.6, 4), long(130, -240, WALL_Z, 4.6, 4)]
const INNER: Stretch[] = [between(-90, -GATE.half, -146, 3.6, 1), between(GATE.half, 90, -146, 3.6, 1), long(-90, -236, -146, 3.6, 1), long(90, -236, -146, 3.6, 1), between(-90, 90, -236, 3.6, 1)]
/** Up to the pavilion, at the back of the gate. */
export const STAIRS: Vec3[][] = [-1, 1].map((k): Vec3[] => [[k * 23.4, Y, NOON[2] - 11.4], [k * 23.4, TOP, NOON[2] - 0.2]])
const RAIL_BACK = [NOON[0], TOP, NOON[2]] as Vec3
const HALL = { w: 34, d: 14, base: 1.5 }, HALL_STEPS: Vec3[] = [[0, Y, HARMONY[2] + 11.6], [0, Y + HALL.base, HARMONY[2] + 8]]
const bridgeSide = (k: number): Block => wall([k * 4.2, Y, (MOAT.z0 + MOAT.z1) / 2], [0.4, 0.9, 17])
const deck = 84
export const BLOCKS: Block[] = [
  ...ROWS.flatMap(rowBlocks), ...skylineBlocks(FAR.filter(({ at }) => Math.hypot(at[0], at[2] + 40) < 330)), ...quay(0, 1), ...quay(0, -1), ...quay(HILL.x, -1),
  solid([BRIDGE_X, DECK - 0.35, 0], [10, 0.4, deck], '#8d9090', { hidden: true }), ...RAMPS.flatMap((ramp) => slopes(ramp, 10)), ...RAMPS.flatMap(([a, b]) => [-1, 1].flatMap((k) => range(8, (i) => { const f = (i + 0.5) / 8, run = Math.abs(a![2] - b![2]); return wall([BRIDGE_X + k * 5.1, Y - 0.1, Math.sign(a![2]) * (42 + run * f)], [0.5, (DECK - Y) * (1 - f) + 0.6, run / 8]) }))), ...[-1, 1].flatMap((k) => [wall([BRIDGE_X + k * 4.95, DECK, 0], [0.2, 1.3, deck]), wall([BRIDGE_X + k * 3.05, DECK, 0], [0.4, 3, deck])]), ...range(7, (i) => wall([BRIDGE_X, -2, ((i - 3) * deck) / 6], [9.6, 6.6, 2])),
  ...[...WALLS, ...INNER].map(({ at, size }) => wall(at, size)), ...TIERS.map(({ w, d, h }, i) => wall([FLAG[0], Y + TIERS.slice(0, i).reduce((sum, tier) => sum + tier.h, 0), FLAG[2]], [w, h, d])), ...GATES.flatMap((x) => [-1, 1].map((k) => wall([x + k * 3.4, Y, WALL_Z], [2.8, 7, 5]))),
  // Ngọ Môn: piers, the top one can stand on, its railing and the stairs behind
  ...PIERS.map(([a, b]) => wall([(a + b) / 2, Y, NOON[2] + GATE.deep / 2], [b - a, GATE.high - 0.4, GATE.deep])), solid([0, TOP - 0.42, NOON[2] + GATE.deep / 2], [GATE.half * 2, 0.4, GATE.deep], BRICK, { hidden: true }), ...[-1, 1].map((k) => solid([k * (GATE.half - GATE.wing / 2), Y, NOON[2] + GATE.deep + GATE.out / 2], [GATE.wing, GATE.high - 0.02, GATE.out], BRICK, { hidden: true })), ...parapet().map(([x, z, w, d]) => wall([x, TOP, NOON[2] + z], [w, 1.1, d])), ...STAIRS.flatMap((stair) => slopes(stair, 3.6)),
  solid([0, Y - 0.28, (MOAT.z0 + MOAT.z1) / 2], [8.8, 0.3, 17.4], STONE, { surface: 'tiles' }), bridgeSide(1), bridgeSide(-1),
  solid([0, Y - 0.3, HARMONY[2]], [HALL.w + 1.6, HALL.base + 0.3, HALL.d + 1.6], STONE, { hidden: true }), ...slopes(HALL_STEPS, 30), wall([0, Y, HARMONY[2] - 1.6], [HALL.w, 6, HALL.d - 3]),
  // Thiên Mụ
  ...slopes(CLIMB, 7), post(TOWER, 10.8, 21), ...gateLegs(10.6, [HILL.x, HILL.y, -88]), solid([HILL.x, HILL.y - 0.3, -108], [19.6, 1.1, 11.6], STONE, { hidden: true }), ...slopes([[HILL.x, HILL.y, -100.4], [HILL.x, HILL.y + 0.8, -102.8]], 16), wall([HILL.x, HILL.y, -109.4], [18, 5, 7]),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), wall([COUNTERS.bo[0], Y, COUNTERS.bo[2]], [1.6, 1, 0.8]), wall([COUNTERS.hen[0], Y, COUNTERS.hen[2]], [1.6, 1, 0.8]), wall(STALL, [2.8, 2.6, 1.1]),
]

const flat = (x: number, z: number, w: number, d: number, color = PAVING, up = 0.03) => box(w, 0.05, d, color, { at: [x, Y + up - 0.025, z], surface: 'tiles' })
const capped = ({ at: [x, y, z], size: [w, h, d] }: Stretch, color: string) => [box(w, h, d, color, { at: [x, y + h / 2, z], surface: 'brick' }), box(w + 0.3, 0.3, d + 0.3, '#b9ab90', { at: [x, y + h + 0.1, z], surface: 'concrete' })]
const bank = (side: 1 | -1, x0: number, x1: number) => [box(x1 - x0, 2, 0.7, '#8f8674', { at: [(x0 + x1) / 2, Y - 2.16, side * (RIVER + 0.75)], surface: 'stone' }), ...stretches(x0, x1, side > 0 ? [0] : [0, HILL.x]).map(([a, b]) => box(b - a, 1.2, 0.7, '#8f8674', { at: [(a + b) / 2, Y - 0.56, side * (RIVER + 0.75)], surface: 'stone' }))]
const kitchen = ([x, , z]: Vec3, color: string) => [box(1.6, 0.86, 0.75, '#8a6a48', { at: [x, Y + 0.45, z], surface: 'planks' }), box(1.7, 0.05, 0.85, '#c4cacb', { at: [x, Y + 0.9, z], surface: 'steel' }), box(0.6, 0.5, 0.6, '#b9c0c2', { at: [x - 0.4, Y + 1.15, z], surface: 'steel' }), box(0.5, 0.02, 0.5, color, { at: [x - 0.4, Y + 1.41, z], surface: 'broth' }), ...range(5, (i) => box(0.16, 0.07, 0.16, '#f3f0e8', { at: [x + 0.4, Y + 0.96 + i * 0.05, z - 0.1] }))]
const LAMP_POSTS: Vec3[] = [...range(17, (i): Vec3 => [-192 + i * 18, Y, 52.6]).filter(([x]) => Math.abs(x - BRIDGE_X) > 9), ...range(11, (i): Vec3 => [-90 + i * 18, Y, -48.4]).filter(([x]) => Math.abs(x) > 4), [-6, Y, -104], [6, Y, -104], [-6, Y, -128], [6, Y, -128], [HILL.x - 5, HILL.y, -65], [HILL.x + 5, HILL.y, -65]]
const DECK_LAMPS: Vec3[] = range(6, (i): Vec3 => [BRIDGE_X + (i % 2 ? 1 : -1) * 3.05, DECK + 1.6, -35 + i * 14])
export const SCENERY: Part[] = [
  part('noon gate', false, 520, () => move(noonGate(), { at: NOON })), part('noon stairs', false, 160, () => [...STAIRS.flatMap((stair) => steps(stair, 3.4, STONE)), ...[-1, 1].map((k) => box(0.3, 0.9, 0.3, '#c2a067', { at: [RAIL_BACK[0] + k * 21.4, TOP + 0.45, RAIL_BACK[2] + 0.2] }))]), part('flag tower', false, 620, () => move(flagTower(), { at: FLAG })), part('steel bridge', false, 620, steelBridge),
  part('ramps', false, 420, () => RAMPS.flatMap(([a, b]) => { const run = Math.abs(a![2] - b![2]), side = Math.sign(a![2]); return [ribbon([a!, b!], 10, '#5a5c5e', 'asphalt', 0.02), ...range(8, (i) => { const f = (i + 0.5) / 8, high = (DECK - Y) * (1 - f); return [-1, 1].map((k) => box(0.5, high + 0.6, run / 8, '#a9a294', { at: [BRIDGE_X + k * 5.1, Y + high / 2 + 0.2, side * (42 + run * f)], surface: 'stone' })) }).flat()] })),
  part('citadel', false, 460, () => [...WALLS.flatMap((stretch) => capped(stretch, BRICK)), ...GATES.flatMap((x) => [...[-1, 1].map((k) => box(2.8, 5.4, 5, BRICK, { at: [x + k * 3.4, Y + 2.7, WALL_Z], surface: 'brick' })), box(9.6, 1.2, 5, BRICK, { at: [x, Y + 5.4, WALL_Z], surface: 'brick' }), ...move(hall(6, 3.4, { base: 0.2, high: 2.1, bays: 3, porch: 0, roof: 1.5, tile: '#8f5a40' }), { at: [x, Y + 6, WALL_Z] })])]),
  part('inner walls', false, 420, () => INNER.flatMap((stretch) => capped(stretch, '#a8805e'))), part('harmony', false, 460, () => [...move(hall(HALL.w, HALL.d, { base: HALL.base, high: 4, bays: 9, porch: 3, roof: 5, tile: '#c9992f', wood: '#8a2a1e' }), { at: HARMONY }), ...[-1, 1].flatMap((k) => urn([k * 12, Y, HARMONY[2] + 15]))]),
  part('pond', false, 320, () => [box(8.8, 0.3, 17.4, STONE, { at: [0, Y - 0.13, (MOAT.z0 + MOAT.z1) / 2], surface: 'stone' }), ...[-1, 1].flatMap((k) => [...railing([k * 4.2, Y, MOAT.z1 + 0.8], [k * 4.2, Y, MOAT.z0 - 0.8], '#b3a893', 1.7), box(1, 2.6, 15, '#8f8674', { at: [k * 3.8, Y - 1.5, (MOAT.z0 + MOAT.z1) / 2], surface: 'stone' })]), ...[MOAT.z0 + 0.15, MOAT.z1 - 0.15].flatMap((z) => [-1, 1].map((k) => box(MOAT.hx - 4, 2.4, 0.5, '#8f8674', { at: [k * (MOAT.hx / 2 + 2), Y - 1.24, z], surface: 'stone' })))]),
  ...[-1, 1].map((k) => part(`lotus ${k}`, false, 200, () => lotuses(230, k * 6, k * 70, MOAT.z0 + 1.5, MOAT.z1 - 1.5, 5 + k * 3))),
  part('courts', false, 460, () => [flat(0, -101, 88, 12), ...GATES.map((x) => flat(x, -78, 7.6, 40, PAVING, 0.028)), flat(0, -133, 10, 24), flat(0, -176, 80, 40, '#a8927a'), flat(0, -153, 60, 9, '#a8927a', 0.028), flat(HILL.x, -92, 18, 0.1)]), part('hill court', false, 240, () => [box(18, 0.05, 56, PAVING, { at: [HILL.x, HILL.y + 0.01, -90], surface: 'tiles' })]),
  part('banks', false, 520, () => [...bank(1, -100, 104.6), ...bank(-1, -100, 104.6), flat(-48, 47.45, 304, 8.1), ...stretches(-200, 104, [0]).map(([a, b]) => flat((a + b) / 2, 41.95, b - a, 2.9)), flat(158, 46, 84, 11), flat(-48, 74, 304, 4), flat(158, 74, 84, 4), flat(4, -47, 200, 4), ribbon(bend(LINE.filter(([, y]) => y < 2.1), 4).filter(([, , z]) => z > 0), 9, '#4c4e50', 'asphalt', 0.0), ribbon([[96, 2.05, NORTH_ROAD], [-104, 2.05, NORTH_ROAD]], 8.4, '#4c4e50', 'asphalt', 0), ribbon([[196, 2.05, STREET], [96, 2.05, STREET - 0.4]], 9, '#4c4e50', 'asphalt', 0.003), box(16, 0.05, 7, '#4c4e50', { at: [104, Y + 0.02, -55], surface: 'asphalt' })]),
  part('tower', false, 620, () => move(sevenStoreys(), { at: TOWER })), part('pagoda', false, 360, () => [...steps(CLIMB, 6.6, STONE), ...move(threeGates(10.6, 5.2, { wall: '#d9c39a' }), { at: [HILL.x, HILL.y, -88] }), ...move(hall(18, 10, { base: 0.8, high: 3.3, bays: 5, porch: 2.2, roof: 3.9 }), { at: [HILL.x, HILL.y, -108] })]),
  ...ROWS.map((houses, i) => part(`street ${i}`, i % 2 === 1, 130, () => drawRow(houses), () => drawRow(houses, true))), part('town', true, 9999, () => drawSkyline(FAR)),
  part('quays', true, 200, () => [[0, 1], [0, -1], [HILL.x, -1]].flatMap(([x, side]) => [box(8, 0.2, 5.2, '#8a7257', { at: [x!, 0.8, side! * 38.1], surface: 'planks' }), ...[-3.6, 3.6].flatMap((dx) => [35.9, 40].map((z) => box(0.24, 2.6, 0.24, '#5d4a38', { at: [x! + dx, 0, side! * z], surface: 'planks' }))), ...steps([[x!, 0.9, side! * 40.4], [x!, UP, side! * 43.4]], 3.8, STONE)])),
  part('kitchens', true, 100, () => [...kitchen(COUNTERS.bo, '#b5481f'), ...kitchen(COUNTERS.hen, '#cdbf94'), ...stall(STALL, '#8a3a6e', 'fruit'), ...range(3, (i) => cyclo([-68 + i * 2.4, Y, 51.6], Math.PI + 0.2, i % 2 ? '#2f5d8a' : '#7a3a8a')).flat()]), part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', false, 170, () => LAMP_POSTS.flatMap(oldLamp)),
]

const spot = (x: number, z: number, i: number, scale: number): PlantSpot => ({ at: [x, height(x, z) - 0.05, z], turn: i * 1.9, scale: scale * (0.85 + chance(i) * 0.35) })
export const TREES: PlantSpot[] = [
  ...range(16, (i) => spot(-190 + i * 18 + 7, 57.4, i, 0.9)).filter(({ at: [x] }) => Math.abs(x - BRIDGE_X) > 12), ...range(10, (i) => spot(-88 + i * 18, -62, i + 20, 0.95)).filter(({ at: [x] }) => GATES.every((gate) => Math.abs(gate - x) > 7) && Math.abs(x) > 6), ...range(8, (i) => spot(-84 + i * 24, -91, i + 40, 0.9)).filter(({ at: [x] }) => Math.abs(Math.abs(x) - 38) > 7),
  ...[[-52, -160], [52, -160], [-58, -180], [58, -180], [-52, -204], [52, -204], [-74, -170], [74, -170], [-72, -200], [72, -200]].map(([x, z], i) => spot(x!, z!, i + 60, 0.95)), ...[[-154, -78], [-126, -80], [-156, -98], [-124, -102], [-152, -114], [-128, -114]].map(([x, z], i) => spot(x!, z!, i + 80, 0.75)),
]
export const FRANGIPANIS: PlantSpot[] = [[-14, -168], [14, -168], [-24, -190], [24, -190], [HILL.x - 7, -96], [HILL.x + 7, -96], [-16, -104], [16, -104]].map(([x, z], i) => spot(x!, z!, i, 0.85))
export const BUSHES: PlantSpot[] = [...range(150, (i) => { const x = -100 + noise2(i * 3.1, 5) * 210, z = -62 - noise2(i * 5.7, 9) * 140; return spot(x, z, i, 0.55) }).filter(({ at: [x, , z] }) => lawn(x, z) && offShore(x, z) < -3 && Math.abs(z - WALL_Z) > 4 && !(Math.abs(x) < 25 && z > -92) && !(Math.abs(z + 146) < 18 && Math.abs(x) < 30) && !(Math.abs(x) < 24 && z < -196)), ...range(70, (i) => { const a = i * 2.4; return spot(HILL.x + Math.cos(a) * (26 + chance(i) * 12), HILL.z + Math.sin(a) * (29 + chance(i + 7) * 11), i, 0.9) }).filter(({ at: [x, , z] }) => Math.abs(x - HILL.x) > 5 && offShore(x, z) < -4 && !onHill(x, z, 0.5) && z < -50)]
export const FLOWERS: PlantSpot[] = range(46, (i) => spot(-180 + i * 7.7, 54.6, i, 0.5)).filter(({ at: [x] }) => Math.abs(x - BRIDGE_X) > 9)
export const grass = (x: number, z: number) => lawn(x, z) && offShore(x, z) < -2.4 && noise2(x * 0.2, z * 0.2) > 0.22 && Math.abs(z - WALL_Z) > 2.4 && !(Math.abs(x) < GATE.half + 1 && z < NOON[2] + 27 && z > NOON[2] - 13)

export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 18 })), ...DECK_LAMPS.map((at): Lamp => ({ at, power: 0.8, reach: 14 })), ...[-18, 0, 18].map((x): Lamp => ({ at: [x, TOP + 2.8, NOON[2] + 6], power: 1.2, reach: 14, color: '#ffc27a' })), ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.4, 0.6), power: 0.5, reach: 9, color: '#ffc27a' })))]
export const POOLS: Pool[] = [{ at: [0, 9, -126], power: 120, reach: 46, color: '#ffc27a' }, { at: [HILL.x, 14, -64], power: 80, reach: 30, color: '#ffd08a' }, { at: [BRIDGE_X, DECK + 3, 20], power: 90, reach: 40, color: '#c58aff' }, { at: [BRIDGE_X, DECK + 3, -20], power: 90, reach: 40, color: '#7ab8ff' }, { at: [0, 4.4, 46], power: 34, reach: 26, color: '#ffc27a' }]
/** The bridge changes its colours at night. */
export const GLINTS = [...LAMP_POSTS.filter(([, , z]) => Math.abs(z) < 56).map(([x, y, z]) => ({ at: [x, y + 3.6, z] as Vec3 })), ...range(6, (i) => ({ at: [BRIDGE_X, DECK + 3, -35 + i * 14] as Vec3, paint: ([[30, 8, 30], [8, 18, 36], [34, 22, 6]] as Vec3[])[i % 3]! }))]
export const PARKED: Parked[] = [...parkedAlong([-88, Y + 0.05, 73.4], [-78, Y + 0.05, 73.4], Math.PI, 1), ...parkedAlong([30, Y + 0.05, 73.4], [42, Y + 0.05, 73.4], Math.PI, 2)]

const DAY = [6, 22] as [number, number], VISIT = [7, 18] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 1900), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [6, 22], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'swift', at: [0, 26, -110], radius: 40, count: 12 }, { kind: 'egret', at: [0, 7, 16], radius: 20, count: 6 }]
export const KITES: KiteSpot[] = [{ at: [0.3, 2, 55.2], wind: 0 }, { at: [-6, 2, 55.2], wind: 0.25 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([10, 2.03, 47.3], 2380),
  ...daily([-1.7, 2.03, -95.2], 2415),
  ...flyers(KITES, 3336),
  ...group([-18, UP, 50], 3, 1), ...group([48, UP, 49.6], 2, 2), ...group([-46, UP, 45], 3, 3), ...group([6, UP, -98], 3, 5, VISIT), ...group([-12, UP, -170], 3, 6, VISIT), ...group([16, UP, -186], 2, 7, VISIT), ...group([HILL.x - 4.6, HILL.y + 0.04, -82], 2, 8, VISIT),
  onBench(1, -0.4, 1960, 'look'), onBench(1, 0.4, 1964, 'sit'), onBench(3, 0.1, 1968, 'sit'), { at: [-2.6, UP, -124.6], yaw: 0, look: someone(1971, 'woman'), act: 'picture', hours: VISIT }, { at: [76, UP, 43.6], yaw: -0.9, look: someone(1974, 'man'), act: 'picture', hours: DAY }, { at: [HILL.x + 3, HILL.y + 0.04, -61.6], yaw: 0.25, look: someone(1977, 'woman'), act: 'picture', hours: VISIT }, { at: [-9, TOP, NOON[2] + 11.6], yaw: Math.PI, look: someone(1980, 'man'), act: 'look', hours: VISIT },
  guest(1, 1, 1985, 'eat', 'bun-bo'), guest(1, -1, 1988, 'eat', 'bun-bo'), guest(2, 1, 1991, 'table', 'bun-bo'), guest(4, 1, 1994, 'eat', 'com-hen'), guest(4, -1, 1997, 'eat', 'com-hen'), guest(5, -1, 2000, 'table', 'com-hen'),
]
export const WALKS: Walk[] = [
  { points: [[-180, UP, 51], [94, UP, 51]], count: 26, seed: 2010, hours: DAY, wide: 0.5 }, { points: [[-180, UP, 73.8], [94, UP, 73.8]], count: 14, seed: 2050, hours: DAY, wide: 0.4 }, { points: [[BRIDGE_X + 4, DECK + 0.05, 40], [BRIDGE_X + 4, DECK + 0.05, -40]], count: 6, seed: 2080, hours: DAY, wide: 0.2 }, { points: [[BRIDGE_X - 4, DECK + 0.05, -40], [BRIDGE_X - 4, DECK + 0.05, 40]], count: 6, seed: 2090, hours: DAY, wide: 0.2 },
  { points: [[-38, UP, -58], [-38, UP, -99], [0, UP, -101], [0, UP, -134], [0, UP, -168], [-24, UP, -176]], count: 12, seed: 2100, hours: VISIT, wide: 0.8 }, { points: [[-90, UP, -47], [90, UP, -47]], count: 10, seed: 2130, hours: DAY, wide: 0.5 }, { points: [[HILL.x + 6, HILL.y + 0.04, -66], [HILL.x + 6.6, HILL.y + 0.04, -84]], count: 3, seed: 2150, hours: VISIT, wide: 0.3 },
]
export const canDrive = (x: number, z: number) => paved(x, z) && (z > 42 || (z > -59 && z < -46)) && !onHill(x, z, 4)

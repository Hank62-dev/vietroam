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
import { scatter } from '@/shared/nature/lib/scatter'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { basketBoat, bench, lampPosts, parasols, stall } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { before, drawRow, drawSkyline, parkedAlong, row, rowBlocks, skyline, skylineBlocks, type Placed, type Tower } from '@/shared/nature/models/street'
import { hall, threeGates } from '@/shared/nature/models/temple'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import { bend, type Road } from '../kit/roads'
import { gateLegs, post, ribbon, slopes, solid, steps, stretches, wall } from '../kit/ways'
import { BEACH_ROAD, BRIDGE, CITY, CLIMB, DECK, EAST_ROAD, land, lawn, RAMP, RIVER, shoreZ, SIDE_STREET, SKYLIGHT, TERRACE, WEST_ROAD } from './land'
import { basin, deck, dragon, ladyOfMercy, lion, PIERS, SMALL_PIERS, stoneLantern, TOUR_HALF, vase, watchtower, workshop } from './models'

const Y = CITY, UP = Y + 0.05, STONE = '#a39a88', PAVING = '#b3a893', { height, offShore } = land, WEST = RIVER.z + RIVER.half, EAST = RIVER.z - RIVER.half
/** A place on the sand. */
export const onBeach = (x: number, z: number, up = 0): Vec3 => [x, height(x, z) + up, z]

// ——— Streets ———
const AXIS: Vec3[] = [[-6, Y, -108.5], [0, Y, -98], [0, Y, BRIDGE.z0 - RAMP], [0, DECK, BRIDGE.z0], [0, DECK, BRIDGE.z1], [0, Y, BRIDGE.z1 + RAMP], [0, Y, 200]], up = ([x, y, z]: Vec3): Vec3 => [x, y + 0.04, z]
const COAST_LINE: Vec3[] = [[-200, Y, BEACH_ROAD], [-60, Y, BEACH_ROAD], [-18, Y, BEACH_ROAD]], SOUTH_LINE: Vec3[] = [[200, Y, BEACH_ROAD], [80, Y, BEACH_ROAD], [64, Y, -111], [57.5, Y, -104], [SIDE_STREET, Y, -94], [SIDE_STREET, Y, -56], [54, Y, -45], [44, Y, -38.8], [30, Y, EAST_ROAD], [-200, Y, EAST_ROAD]]
/** The bend is only rounded at the beach, so that ramps keep their straight slopes. */
const MAIN = [...bend([...COAST_LINE, ...AXIS.slice(0, 3)], 3).slice(0, -1), ...AXIS.slice(2)].map(up)
export const ROADS: Road[] = [
  { points: MAIN, bikes: 28, cars: 9, lanes: { bike: 6, car: 3.9 }, pace: 0.8 }, { points: bend(SOUTH_LINE, 3).map(up), bikes: 20, cars: 4, buses: 1, pace: 0.75 }, { points: [[-200, UP, WEST_ROAD], [200, UP, WEST_ROAD]], bikes: 24, cars: 6, pace: 0.8 },
]
const RAMPS: Vec3[][] = [[[0, Y, BRIDGE.z1 + RAMP], [0, DECK, BRIDGE.z1]], [[0, Y, BRIDGE.z0 - RAMP], [0, DECK, BRIDGE.z0]]]
/** From both banks up to the pavement of the bridge. */
export const STAIRS: Vec3[][] = [[[11, Y, 75], [11, DECK, 64.6]], [[11, Y, -33], [11, DECK, -22.6]]]
const LANDINGS: Vec3[] = [[11, DECK, 62.8], [11, DECK, -20.8]]

const COLOURS = { styles: ['modern', 'modern', 'french'] as const, walls: ['#e6e2d6', '#d8c49a', '#b9cad0', '#e0b98c', '#cfd8c8', '#d9d4c6'], shutters: ['#3f5a6a', '#5a3a2a', '#2f5d4a'], awnings: ['#1f6f94', '#c8412f', null, '#e0a02c', null] }
const facingSea = (x1: number, x0: number, z: number, seed: number, more = {}) => row({ from: [x1, z], to: [x0, z], y: Y, depth: 12, floors: [2, 5], goods: ['cafe', 'fruit', 'hats', 'silk', null], width: [5, 8], seed, ...COLOURS, ...more })
const facingCity = (x0: number, x1: number, z: number, seed: number) => row({ from: [x0, z], to: [x1, z], y: Y, depth: 12, floors: [2, 5], goods: ['cafe', 'baskets', 'fruit', null, 'books'], width: [5, 8], seed, ...COLOURS })
export const ROWS: Placed[][] = [facingSea(-14, -106, 94, 41), facingSea(-106, -198, 94, 42), facingSea(104, 14, 94, 43), facingSea(198, 104, 94, 44), facingCity(-198, -106, -46, 45), facingCity(-106, -14, -46, 46), facingCity(14, 49, -46, 47), facingSea(-14, -112, -100.5, 48, { floors: [2, 4] }), facingSea(49, 14, -100.5, 49, { floors: [2, 4] })]
const block = (x: number, z: number, w: number, high: number, d: number, wall_: string): Tower => ({ at: [x, Y, z], size: [w, high, d], turn: 0, wall: wall_, tiled: false }), GLASS = ['#a9c4cc', '#dfe3e0', '#8fb0bd', '#e2d7c2', '#c9d3d6', '#b7a88f']
/** Hotels along the beach, and the centre across the river. */
const HOTELS: Tower[] = [...range(12, (i) => block(-190 + i * 14.6 + chance(i) * 3, -74 + chance(i + 5) * 3, 10 + chance(i + 9) * 3, 26 + chance(i * 3 + 2) * 50, 12, GLASS[i % 6]!)), block(27, -73, 13, 58, 13, GLASS[2]!), block(42, -74, 9, 40, 11, GLASS[3]!), ...range(18, (i) => block(-200 + i * 23.5, 124 + chance(i + 30) * 26, 12 + chance(i + 31) * 6, 26 + chance(i * 5 + 33) ** 2 * 96, 13, GLASS[(i * 5 + 1) % 6]!)).filter(({ at: [x] }) => Math.abs(x) > 20)]
const FAR = skyline({ from: 110, to: 760, y: Y, count: 620, seed: 14, floors: [2, 11], walls: ['#e6e2d6', '#d8c49a', '#c2ccd0', '#e0c8a4', '#d5dccf', '#d9d4c6'], keep: (x, z) => (z > 108 && Math.abs(x) > 20 && HOTELS.every(({ at }) => Math.hypot(at[0] - x, at[2] - z) > 22)) || (x > 214 && z > -98 && z < -52 && x < 246) || (x > 380 && z > -98 && z < -52) || (x < -210 && z > -98 && z < -52 && x > -300) })

// ——— Quays and boats ———
const LANDS: { x: number; shore: number; side: 1 | -1 }[] = [{ x: -36, shore: WEST, side: 1 }, { x: 118, shore: EAST, side: -1 }, { x: -36, shore: EAST, side: -1 }]
const quay = ({ x, shore, side }: (typeof LANDS)[number]): Block[] => [solid([x, 0.7, shore - side * 1.9], [8, 0.2, 5.2], '#8a7257'), ...slopes([[x, 0.9, shore + side * 0.2], [x, UP, shore + side * 3.6]], 4)]
const stop = (name: string, { x, shore, side }: (typeof LANDS)[number]): Stop => ({ name, berth: [x, shore - side * 7.6], ashore: { position: [x, 0.92, shore - side * 2.4], yaw: side > 0 ? 0 : Math.PI } })
export const STOPS: Stop[] = [stop(t('Bến Bạch Đằng'), LANDS[0]!), stop(t('Bến Ngũ Hành Sơn'), LANDS[1]!), stop(t('Bến Hà Thân'), LANDS[2]!)]
export const WAY: [number, number][] = [[-36, 54.4], [-20, 47], [0, 33], [40, 32], [90, 28], [132, 20], [152, 8], [148, -7], [134, -13.4], [118, -14.4], [96, -9], [50, 3], [0, 8], [-20, -4], [-36, -14.4], [-60, -12], [-82, 2], [-88, 22], [-78, 42], [-58, 52]]
const CORACLE = [1, 1] as const, GHE = [4.4, 1.3] as const, TRAWLER = [8.4, 2.3] as const
export const FLEET: Vessel[] = [
  { kind: 'tour', x: -70, z: 56, yaw: 0, half: TOUR_HALF }, { kind: 'tour', x: -92, z: 56.4, yaw: 0.02, half: TOUR_HALF }, { kind: 'tour', x: 60, z: 54, yaw: Math.PI, half: TOUR_HALF }, { kind: 'tour', x: -140, z: 24, yaw: 0, half: TOUR_HALF, round: { rx: 34, rz: 13, speed: 1.4, start: 1 } }, { kind: 'ghe', x: 64, z: -16.6, yaw: 0.1, half: GHE }, { kind: 'ghe', x: 74, z: -16.2, yaw: 0, half: GHE }, { kind: 'ghe', x: -110, z: -15.4, yaw: Math.PI, half: GHE },
  // The sea: baskets near the sand, a line of fishing boats farther out
  { kind: 'coracle', x: -66, z: -168, yaw: 0.4, half: CORACLE, round: { rx: 9, rz: 4, speed: 0.6, start: 0 }, crew: 1 }, { kind: 'coracle', x: -44, z: -176, yaw: 1.4, half: CORACLE, round: { rx: 7, rz: 5, speed: -0.5, start: 2 }, crew: 2 }, { kind: 'coracle', x: -84, z: -162, yaw: 2, half: CORACLE }, { kind: 'coracle', x: -88, z: -164.4, yaw: 0.6, half: CORACLE },
  { kind: 'ghe', x: -20, z: -184, yaw: 0.5, half: GHE, crew: 3 }, { kind: 'trawler', x: -70, z: -214, yaw: 0.2, half: TRAWLER }, { kind: 'trawler', x: -40, z: -228, yaw: -0.3, half: TRAWLER }, { kind: 'blue', x: 30, z: -232, yaw: 0.1, half: TRAWLER, round: { rx: 70, rz: 14, speed: 2.2, start: 1 } }, { kind: 'blue', x: 96, z: -216, yaw: 2.9, half: TRAWLER }, { kind: 'trawler', x: 150, z: -226, yaw: 0.3, half: TRAWLER },
]

// ——— Things to use ———
export const COUNTERS = { quang: [-60, UP, 66.4] as Vec3, cuon: [30, UP, -29.4] as Vec3 }, STALL: Vec3 = [-14, Y, 66.6], BEACH_STALL: Vec3 = [-30, Y, -122.4]
export const TABLES: Table[] = [
  { at: [-54, UP, 65], foodId: 'mi-quang', view: Math.PI * 0.9, chairs: '#1f6f94' }, { at: [-54, UP, 68.2], chairs: '#c8412f' }, { at: [-66, UP, 66.6], chairs: '#1f6f94' }, { at: [36, UP, -27.6], foodId: 'banh-trang-cuon', view: Math.PI * 0.12, chairs: '#e0a02c' }, { at: [36, UP, -30.8], chairs: '#2f7d55' }, { at: [24, UP, -29], chairs: '#e0a02c' },
]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = { 'cau-rong': { at: [-22, UP, 64.4], turn: 0 }, 'ngu-hanh-son': { at: [106, UP, -50], turn: Math.PI }, 'non-nuoc': { at: [98, UP, -42.6], turn: Math.PI }, 'my-khe': { at: [-14, UP, -121], turn: 0 }, 'son-tra': { at: [-58, UP, -121], turn: 0.5 } }
export const BENCHES = [{ at: [-44, UP, 64] as Vec3, yaw: 0 }, { at: [-8, UP, 64] as Vec3, yaw: 0, taken: true }, { at: [44, UP, 64] as Vec3, yaw: 0 }, { at: [8, UP, -121.4] as Vec3, yaw: 0 }, { at: [-44, UP, -121.4] as Vec3, yaw: 0, taken: true }, { at: [TERRACE.x + 7, TERRACE.y + 0.05, -71.5] as Vec3, yaw: Math.PI * 0.85 }]
const PARASOLS: Vec3[] = [...range(9, (i) => onBeach(-2 + i * 8, -133.5 - (i % 2) * 1.6, -0.03)), ...range(4, (i) => onBeach(100 + i * 9, -134, -0.03))], TOWERS_: Vec3[] = [onBeach(-22, -134), onBeach(172, -134)]
const BASKETS: Vec3[] = range(15, (i) => onBeach(-100 + i * 3.7 + chance(i) * 1.4, -131.5 - chance(i + 7) * 8, 0.02))
const LIONS: Vec3[] = [[108.6, UP, -41.4], [115.4, UP, -41.4]], PAGODA: Vec3 = [TERRACE.x + 1, TERRACE.y, -83.2], GATE_AT: Vec3 = [112, Y, -44.2]
/** What the masons have made, in rows in front of their sheds. */
const WARES = range(26, (i) => ({ at: [80 + (i % 13) * 1.9 + (i > 12 ? 0.7 : 0), UP, -44.4 - Math.floor(i / 13) * 1.9] as Vec3, kind: i % 4 })), SHEDS: [Vec3, number][] = [[[81, Y, -50.8], 8], [[95.4, Y, -50.8], 7]]
const ALTAR: Vec3 = [79.4, Y, -78]

const side = (k: number, z0: number, z1: number) => wall([k * BRIDGE.half, DECK, (z0 + z1) / 2], [0.3, 1.3, Math.abs(z1 - z0)])
const HALL = { w: 12, d: 6.4, base: 0.6 }
const LAMP_POSTS: Vec3[] = [...range(19, (i): Vec3 => [-180 + i * 20, Y, 75.6]).filter(([x]) => Math.abs(x) > 13), ...range(19, (i): Vec3 => [-180 + i * 20, Y, -33]).filter(([x]) => Math.abs(x) > 13 && x !== 40), ...range(19, (i): Vec3 => [-180 + i * 20, Y, -119.6])]
const DECK_LAMPS: Vec3[] = range(7, (i) => [-8.6, 8.6].map((x): Vec3 => [x, DECK, -40 + i * 20])).flat()
export const BLOCKS: Block[] = [
  ...[...LAMP_POSTS, ...DECK_LAMPS].map((at) => post(at, 0.24, 4)),
  ...ROWS.flatMap(rowBlocks), ...skylineBlocks(HOTELS), ...skylineBlocks(FAR.filter(({ at }) => Math.hypot(at[0], at[2] + 40) < 350)), ...LANDS.flatMap(quay),
  // The bridge: deck, the dragon in the middle, railings with a gap at the stairs, piers
  solid([0, DECK - 0.44, (BRIDGE.z0 + BRIDGE.z1) / 2], [BRIDGE.half * 2, 0.45, BRIDGE.z1 - BRIDGE.z0], '#b7b5ad', { hidden: true }), ...RAMPS.flatMap((ramp) => slopes(ramp, BRIDGE.half * 2)), wall([0, DECK, (BRIDGE.z0 + BRIDGE.z1) / 2], [4.6, 3.4, BRIDGE.z1 - BRIDGE.z0]), side(-1, BRIDGE.z0, BRIDGE.z1), side(1, BRIDGE.z0, -23), side(1, -19, 61), side(1, 65, BRIDGE.z1),
  ...RAMPS.flatMap(([low, high]) => range(6, (i) => { const f = (i + 0.5) / 6, z = low![2] + (high![2] - low![2]) * f; return [-1, 1].map((k) => wall([k * BRIDGE.half, Y, z], [0.4, (DECK - Y) * (i + 1) / 6 + 1.1, RAMP / 6])) }).flat()), ...PIERS.map((z) => wall([0, -4, z], [9, 11, 6])), ...SMALL_PIERS.flatMap((z) => [-5, 5].map((x) => post([x, Y, z], 1.6, 5))), wall([0, Y, BRIDGE.z1 + 0.5], [18, 5.2, 1]), wall([0, Y, BRIDGE.z0 - 0.5], [18, 5.2, 1]),
  ...STAIRS.flatMap((stair) => slopes(stair, 3)), ...LANDINGS.map(([x, y, z]) => solid([x, y - 0.4, z], [4.2, 0.42, 3.8], STONE, { hidden: true })), ...LANDINGS.map(([x, y, z]) => wall([x + 2, y, z], [0.2, 1.2, 3.8])), ...LANDINGS.map(([x, y, z]) => wall([x, y, z - Math.sign(z) * 1.8], [4, 1.2, 0.2])), ...LANDINGS.map(([x, , z]) => post([x + 1, Y - 2, z], 0.8, DECK - Y + 1.5)),
  // The mountain
  ...slopes(CLIMB, 4.6), ...gateLegs(9.8, GATE_AT), wall(ALTAR, [1.3, 1.1, 3.3]), solid([PAGODA[0], PAGODA[1] - 0.3, PAGODA[2]], [HALL.w + 1.6, HALL.base + 0.3, HALL.d + 1.6], STONE, { hidden: true }), ...slopes([[PAGODA[0], PAGODA[1], PAGODA[2] + 5.4], [PAGODA[0], PAGODA[1] + HALL.base, PAGODA[2] + 4]], 9), wall([PAGODA[0], PAGODA[1], PAGODA[2] - 1], [HALL.w, 5, HALL.d - 2]), wall([ALTAR[0], Y, ALTAR[2]], [1.2, 1.2, 3.2]),
  ...LIONS.map((at) => wall(at, [0.9, 1.7, 1.2])), ...SHEDS.map(([[x, y, z], w]) => wall([x, y, z - 1.2], [w, 2.4, 2.8])), ...[0, 1].map((k) => wall([92, Y, -44.4 - k * 1.9], [25.4, 1, 0.8])),
  ...PARASOLS.map((at) => post(at, 0.4, 2.4)), ...TOWERS_.map((at) => wall(at, [2.2, 4, 2.2])), ...BASKETS.map((at) => post(at, 1.8, 0.5)),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), ...Object.values(COUNTERS).map(([x, , z]) => wall([x, Y, z], [1.6, 1, 0.8])), wall(STALL, [2.8, 2.6, 1.1]), wall(BEACH_STALL, [2.8, 2.6, 1.1]),
]

const flat = (x: number, z: number, w: number, d: number, color = PAVING, lift = 0.03) => box(w, 0.05, d, color, { at: [x, Y + lift - 0.025, z], surface: 'tiles' })
const asphalt = (points: Vec3[], wide: number, lift: number) => ribbon(points, wide, '#4c4e50', 'asphalt', lift)
const dashes = (points: readonly Vec3[], every = 7) => { const all = bend(points, every); return all.slice(1).map((to, i) => { const [x, y, z] = all[i]!; return box(2.4, 0.02, 0.12, '#e6e4dc', { at: [(x + to[0]) / 2, y + 0.052, (z + to[2]) / 2], turn: [0, Math.atan2(z - to[2], to[0] - x), 0] }) }) }
const bank = (sideOf: 1 | -1, z: number, stops: number[]) => [box(306, 3, 0.7, '#a39d90', { at: [0, Y - 3.06, z + sideOf * 0.55], surface: 'stone' }), ...stretches(-153, 153, stops).flatMap(([a, b]) => [box(b - a, 1.6, 0.7, '#a39d90', { at: [(a + b) / 2, Y - 0.78, z + sideOf * 0.55], surface: 'stone' }), box(b - a, 0.16, 1.2, '#c4bcab', { at: [(a + b) / 2, Y + 0.02, z + sideOf * 0.7], surface: 'concrete' })])]
/** Railing of the promenade, open where one gets to a boat. */
const guard = (z: number, gaps: number[]) => { const cuts = [-152, ...gaps.flatMap((x) => [x - 4.2, x + 4.2]), 152]; return range(cuts.length / 2, (i) => railing([cuts[i * 2]!, Y, z], [cuts[i * 2 + 1]!, Y, z], '#dfe2e0', 2.6)).flat() }
const kitchen = ([x, , z]: Vec3, color: string) => [box(1.6, 0.86, 0.75, '#3f7f94', { at: [x, Y + 0.45, z], surface: 'planks' }), box(1.7, 0.05, 0.85, '#c4cacb', { at: [x, Y + 0.9, z], surface: 'steel' }), box(0.6, 0.5, 0.6, '#b9c0c2', { at: [x - 0.4, Y + 1.15, z], surface: 'steel' }), box(0.5, 0.02, 0.5, color, { at: [x - 0.4, Y + 1.41, z], surface: 'broth' }), ...range(5, (i) => box(0.16, 0.07, 0.16, '#f3f0e8', { at: [x + 0.4, Y + 0.96 + i * 0.05, z - 0.1] }))]
const STATUE_AT: Vec3 = [-300, height(-300, -285) - 5, -285]
export const SCENERY: Part[] = [
  part('dragon', true, 9999, dragon), part('bridge', true, 9999, () => [...deck(), ...[[-1, BRIDGE.z0, BRIDGE.z1], [1, BRIDGE.z0, -23], [1, -19, 61], [1, 65, BRIDGE.z1]].flatMap(([k, a, b]) => railing([k! * 8.85, DECK, a!], [k! * 8.85, DECK, b!], '#e4e6e4', 2.4))]),
  part('ramps', true, 460, () => RAMPS.flatMap(([low, high]) => [ribbon([low!, high!], BRIDGE.half * 2, '#4c4e50', 'asphalt', 0.02), ...range(12, (i) => { const f = (i + 0.5) / 12, tall = (DECK - Y) * f; return [-1, 1].map((k) => box(0.4, tall + 1.1, RAMP / 12, '#b7b5ad', { at: [k * BRIDGE.half, Y + (tall + 1.1) / 2, low![2] + (high![2] - low![2]) * f], surface: 'concrete' })) }).flat(), box(18, DECK - Y - 0.5, 0.6, '#a9a7a0', { at: [0, Y + (DECK - Y) / 2 - 0.3, high![2]], surface: 'stone' })])),
  part('bridge stairs', true, 220, () => [...STAIRS.flatMap((stair) => steps(stair, 2.8, STONE, { rail: '#dfe2e0' })), ...LANDINGS.flatMap(([x, y, z]) => [box(4.2, 0.3, 3.8, '#b7b5ad', { at: [x, y - 0.13, z], surface: 'concrete' }), box(0.8, y - Y + 2, 0.8, '#a9a7a0', { at: [x + 1, (y + Y) / 2 - 1, z], surface: 'concrete' }), ...railing([x + 2, y, z - 1.8], [x + 2, y, z + 1.8], '#dfe2e0'), ...railing([x - 1.8, y, z - Math.sign(z) * 1.8], [x + 2, y, z - Math.sign(z) * 1.8], '#dfe2e0')])]),
  part('lady of mercy', true, 9999, () => move(ladyOfMercy(), { at: STATUE_AT, turn: [0, 1.6, 0] })), part('hill temple', true, 9999, () => [...move(hall(26, 13, { base: 2, high: 6, bays: 5, porch: 3, roof: 7 }), { at: [-336, height(-336, -262) - 1, -262], turn: [0, 1.4, 0], scale: 1.2 })]),
  // The mountain of water: gate, steps, pagoda, stone
  part('mountain gate', false, 260, () => move(threeGates(9.8, 5, { wall: '#dcc69a' }), { at: GATE_AT })), part('mountain steps', false, 240, () => steps(CLIMB, 4.2, STONE, { rail: '#b9b2a2', surface: 'stone' })), part('pagoda', false, 300, () => [...move(hall(HALL.w, HALL.d, { base: HALL.base, high: 3.1, bays: 5, porch: 1.8, roof: 3, wall: '#e2cf9e' }), { at: PAGODA }), box(23, 0.05, 20, PAVING, { at: [TERRACE.x, TERRACE.y + 0.0, TERRACE.z + 1], surface: 'tiles' }), ...[-6, 6].flatMap((x) => stoneLantern([PAGODA[0] + x, TERRACE.y, PAGODA[2] + 6.4])), ...railing([128.4, TERRACE.y, -70], [130.4, TERRACE.y, -67], '#b9b2a2'), ...railing([141.6, TERRACE.y, -66], [150.6, TERRACE.y, -70], '#b9b2a2')]),
  part('cave altar', false, 90, () => [box(1.1, 1, 3, STONE, { at: [ALTAR[0], Y + 0.5, ALTAR[2]], surface: 'stone' }), box(1.3, 0.12, 3.3, '#b9b2a2', { at: [ALTAR[0], Y + 1.05, ALTAR[2]], surface: 'concrete' }), ...vase([ALTAR[0], Y + 1.1, ALTAR[2] - 1.2], 0.5), ...vase([ALTAR[0], Y + 1.1, ALTAR[2] + 1.2], 0.5), ...basin([SKYLIGHT.x, Y, SKYLIGHT.z]), ...stoneLantern([81, Y, -71]), ...stoneLantern([81.4, Y, -86])]),
  part('stone village', false, 170, () => [...SHEDS.flatMap(([at, w], i) => workshop(at, w, i * 20 + 3)), ...LIONS.flatMap((at) => lion(at)), ...WARES.flatMap(({ at, kind }, i) => (kind === 0 ? lion(at, 0, i % 3 ? '#e8e5dd' : '#cdb9a0') : kind === 1 ? vase(at, 0.8 + chance(i) * 0.6, i % 3 ? '#e8e5dd' : '#8fa394') : kind === 2 ? basin(at, i % 3 ? '#e8e5dd' : '#c9a99a') : stoneLantern(at)))]),
  part('beach things', false, 260, () => [...BASKETS.flatMap(basketBoat), ...range(4, (i) => move([box(0.05, 1.5, 0.05, '#8a6a48', { at: [0, 0.75, 0] }), box(0.05, 1.5, 0.05, '#8a6a48', { at: [4, 0.75, 0] }), box(4, 0.9, 0.05, '#3f7f56', { at: [2, 0.95, 0], turn: [0.1, 0, 0], surface: 'stripes' })], { at: onBeach(-98 + i * 11, -128.5) })).flat()]),
  part('parasols', true, 260, () => [...parasols(PARASOLS), ...TOWERS_.flatMap(watchtower)]),
  part('banks', false, 620, () => [...bank(1, WEST, [-36]), ...bank(-1, EAST, [-36, 118]), flat(0, (WEST + 3.6 + 75.1) / 2, 400, 71.5 - WEST), ...stretches(-200, 200, [-36]).map(([a, b]) => flat((a + b) / 2, WEST + 2.05, b - a, 3.1)), flat(0, 90, 400, 6.4), flat(0, (EAST - 3.6 - 33.3) / 2, 400, EAST + 29.7), ...stretches(-200, 200, [-36, 118]).map(([a, b]) => flat((a + b) / 2, EAST - 2.05, b - a, 3.1)), flat(-6, -44.6, 388, 3), flat(0, -122.4, 400, 6), flat(-73, -103, 266, 4.4), flat(98, -51, 41, 20, '#bdb7aa', 0.02), flat(87, -101, 13, 6, PAVING, 0.022), ...LANDS.slice(1, 2).map(({ x }) => flat(x, -32, 5, 4, PAVING, 0.026))]),
  part('roads', false, 620, () => [asphalt(bend(COAST_LINE, 5), 14.4, 0.02), asphalt([[-22, Y, BEACH_ROAD], [80, Y, BEACH_ROAD]], 14.4, 0.02), asphalt(bend(SOUTH_LINE.slice(0, -1), 3), 9, 0.024), asphalt([[34, Y, EAST_ROAD], [-200, Y, EAST_ROAD]], 9, 0.022), asphalt([[-200, Y, WEST_ROAD], [200, Y, WEST_ROAD]], 10, 0.022), asphalt([[0, Y, -106], [0, Y, BRIDGE.z0 - RAMP]], 15, 0.026), asphalt([[0, Y, BRIDGE.z1 + RAMP], [0, Y, 200]], 15, 0.026), ...dashes([[-198, Y, WEST_ROAD], [198, Y, WEST_ROAD]]), ...dashes([[-198, Y, EAST_ROAD], [30, Y, EAST_ROAD]]), ...dashes([[-198, Y, BEACH_ROAD], [198, Y, BEACH_ROAD]])]),
  part('guards', true, 260, () => [...guard(WEST + 0.9, [-36]), ...guard(EAST - 0.9, [-36, 118])]),
  ...ROWS.map((houses, i) => part(`street ${i}`, true, 130, () => drawRow(houses), () => drawRow(houses, true))), part('hotels', true, 9999, () => drawSkyline(HOTELS)), part('town', true, 9999, () => drawSkyline(FAR)),
  part('quays', true, 200, () => LANDS.flatMap(({ x, shore, side: k }) => [box(8, 0.2, 5.2, '#8a7257', { at: [x, 0.8, shore - k * 1.9], surface: 'planks' }), ...[-3.6, 3.6].flatMap((dx) => [-4.1, 0].map((dz) => box(0.24, 2.6, 0.24, '#5d4a38', { at: [x + dx, 0, shore + k * dz], surface: 'planks' }))), ...steps([[x, 0.9, shore + k * 0.4], [x, UP, shore + k * 3.6]], 3.8, STONE)])),
  part('kitchens', true, 100, () => [...kitchen(COUNTERS.quang, '#d0902c'), ...kitchen(COUNTERS.cuon, '#a8704a'), ...stall(STALL, '#1f6f94', 'fruit'), ...stall(BEACH_STALL, '#c8412f', 'fruit')]), part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 190, () => lampPosts([...LAMP_POSTS, ...DECK_LAMPS])),
]

const spot = (x: number, z: number, i: number, scale: number): PlantSpot => ({ at: [x, height(x, z) - 0.05, z], turn: i * 1.9, scale: scale * (0.85 + chance(i) * 0.35) }), clear = (x: number) => Math.abs(x) > 15
export const PALMS: PlantSpot[] = [...range(38, (i) => spot(-184 + i * 10 + chance(i) * 2, -125.2 - chance(i + 3) * 1.4, i, 0.95)).filter(({ at: [x] }) => LANDS.every(() => Math.abs(x + 14) > 3 && Math.abs(x + 58) > 3 && Math.abs(x + 30) > 4)), ...range(18, (i) => spot(-176 + i * 20 + 5, 71.6, i + 60, 0.9)).filter(({ at: [x] }) => clear(x) && Math.abs(x + 60) > 11)]
export const TREES: PlantSpot[] = [...range(18, (i) => spot(-186 + i * 20 + 9, -26, i, 0.8)).filter(({ at: [x] }) => clear(x) && Math.abs(x - 30) > 11 && Math.abs(x + 36) > 5 && Math.abs(x - 118) > 5), ...[[66, -62], [68, -84], [104, -56], [64, -98], [104, -98], [146, -48], [182, -50], [150, -104], [182, -98]].map(([x, z], i) => spot(x!, z!, i + 30, 0.9))]
export const FRANGIPANIS: PlantSpot[] = [[130.6, -78], [149.6, -76.4], [131.4, -84], [103.4, -47.4], [120.6, -44.6]].map(([x, z], i) => ({ ...spot(x!, z!, i, 0.7) }))
export const BUSHES: PlantSpot[] = range(230, (i) => { const x = -200 + noise2(i * 3.1, 5) * 420, z = -128 + noise2(i * 5.7, 9) * 90; return spot(x, z, i, x < -126 ? 1 : 0.6) }).filter(({ at: [x, , z] }) => lawn(x, z) && offShore(x, z) < -4 && (x > 62 || x < -128) && Math.hypot(x - TERRACE.x, z - TERRACE.z) > 15 && !(x > 108 && x < 140 && z > -70))
export const FLOWERS: PlantSpot[] = [...range(40, (i) => spot(-190 + i * 9.8, -105.6, i, 0.45)), ...range(20, (i) => spot(-184 + i * 19, 76.4, i + 50, 0.45))].filter(({ at: [x] }) => clear(x))
/** The forest of Sơn Trà, where the beach ends. */
export const WOOD = scatter(620, 5, [-198, -118], [-232, -128], height, (y, x, z) => y > 3 && offShore(x, z) < -8).map((tree) => ({ ...tree, size: tree.size * 0.75 }))
export const grass = (x: number, z: number) => lawn(x, z) && z > -126 && offShore(x, z) < -2.4 && noise2(x * 0.2, z * 0.2) > 0.2 && Math.hypot(x - TERRACE.x, z - TERRACE.z) > 26 && !(Math.abs(x - 86) < 12 && z < -56)

export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 4.6, z], reach: 19 })), ...DECK_LAMPS.map(([x, y, z]): Lamp => ({ at: [x, y + 4.6, z], power: 0.8, reach: 14 })), { at: [SKYLIGHT.x, Y + 8, SKYLIGHT.z], color: '#fff2d6', power: 5, reach: 15 }, { at: [86, Y + 5, -63], color: '#ffc27a', power: 1.4, reach: 11 }, { at: [86, Y + 5, -94], color: '#ffc27a', power: 1.4, reach: 11 }, ...[-6, 6].map((x): Lamp => ({ at: [PAGODA[0] + x, TERRACE.y + 1.4, PAGODA[2] + 6.4], power: 0.6, reach: 9, color: '#ffc27a' })), ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.4, 0.6), power: 0.5, reach: 9, color: '#ffc27a' })))]
export const POOLS: Pool[] = [{ at: [0, DECK + 9, -30], power: 170, reach: 52, color: '#ffb23a' }, { at: [0, DECK + 8, 30], power: 150, reach: 52, color: '#ffc85a' }, { at: [PAGODA[0], TERRACE.y + 4, PAGODA[2] + 6], power: 50, reach: 26, color: '#ffc27a' }, { at: [-60, 5, 66], power: 34, reach: 24, color: '#ffc27a' }, { at: [30, 5, -28], power: 34, reach: 24, color: '#ffc27a' }]
export const GLINTS = [...LAMP_POSTS.filter(([, , z]) => z > -40).map(([x, y, z]) => ({ at: [x, y + 4.6, z] as Vec3 })), ...range(8, (i) => ({ at: [0, DECK + 4 + (i % 3) * 2, -34 + i * 14] as Vec3, paint: ([[36, 22, 4], [30, 8, 26], [6, 24, 36], [10, 34, 12]] as Vec3[])[i % 4]! })), ...HOTELS.slice(16).map(({ at: [x, y, z], size: [, high] }) => ({ at: [x, y + high * 0.7, z - 7] as Vec3, paint: [14, 12, 9] as Vec3 }))]
export const PARKED: Parked[] = [...parkedAlong([-92, UP, 90.6], [-78, UP, 90.6], Math.PI, 1), ...parkedAlong([30, UP, 90.6], [46, UP, 90.6], Math.PI, 2), ...parkedAlong([-40, UP, -103.4], [-26, UP, -103.4], 0, 3), ...parkedAlong([101, UP, -58], [106, UP, -58], 0, 4)]

const DAY = [6, 22] as [number, number], VISIT = [7, 17.5] as [number, number], EVENING = [17, 23] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 2300), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, sideOf: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, sideOf); return { at: [x - sideOf * 0.06, y, z], yaw: sideOf * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [6, 22], meal } }
const onBench = (index: number, aside: number, seed: number, act: Stander['act']): Stander => { const { at: [x, y, z], yaw } = BENCHES[index]!; return { at: [x + Math.cos(yaw) * aside, y, z - Math.sin(yaw) * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: DAY } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'swift', at: [10, 24, 10], radius: 45, count: 10 }]
export const KITES: KiteSpot[] = [{ at: [-34.5, 2.23, -124.1], wind: 0 }, { at: [-27, 2.2, -126.1], wind: -0.2 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-42.8, 2.23, 69.2], 2450),
  ...flyers(KITES, 3345),
  ...group([-28, UP, 70], 3, 1), ...group([52, UP, 67], 3, 2), ...group([-80, UP, 67], 2, 3), ...group([-50, UP, -27.6], 3, 4), ...group([22, UP, -122], 3, 5), ...group([TERRACE.x - 4, TERRACE.y + 0.05, -74], 2, 6, VISIT), ...group([88.6, UP, -66], 2, 7, VISIT),
  // The crowd that waits for the dragon to breathe
  ...range(12, (i): Stander => ({ at: [-24 + i * 1.5 + (i > 5 ? 9 : 0), UP, -25 - (i % 3) * 1.1], yaw: facing([-24 + i * 1.5 + (i > 5 ? 9 : 0), 0, -25], [0, 0, -44]), look: someone(2400 + i * 3), act: i % 3 === 0 ? 'picture' : 'look', hours: EVENING })).filter(({ at: [x] }) => Math.abs(x) > 9.6),
  onBench(1, -0.4, 2460, 'look'), onBench(1, 0.4, 2464, 'sit'), onBench(4, -0.3, 2468, 'look'), onBench(4, 0.45, 2470, 'sit'), { at: [-32, UP, 63.6], yaw: -0.6, look: someone(2474, 'woman'), act: 'picture', hours: DAY }, { at: [110, UP, -40.6], yaw: 0.2, look: someone(2477, 'woman'), act: 'picture', hours: VISIT },
  // At work on the marble
  { at: [79, UP, -49.6], yaw: 0, look: { ...someone(2480, 'man'), hat: true }, act: 'work', hours: VISIT }, { at: [83.4, UP, -49.4], yaw: 0.4, look: { ...someone(2483, 'man'), hat: false }, act: 'work', hours: VISIT }, { at: [94.2, UP, -49.6], yaw: 0, look: { ...someone(2486, 'man'), hat: true }, act: 'work', hours: VISIT },
  // Fishermen with their baskets early in the day
  ...range(6, (i): Stander => { const [x, y, z] = onBeach(-98 + i * 8.5, -129.8); return { at: [x, y, z], yaw: i * 1.3, look: { ...someone(2500 + i * 3, 'man'), hat: i % 2 === 0 }, act: i % 2 ? 'work' : 'breathe', hours: [4.5, 9.5] } }), ...range(5, (i): Stander => { const at = onBeach(2 + i * 16, -144 - (i % 2)); return { at, yaw: 0, look: someone(2530 + i * 3), act: i % 2 ? 'picture' : 'look', hours: DAY } }),
  guest(1, 1, 2550, 'eat', 'mi-quang'), guest(1, -1, 2553, 'eat', 'mi-quang'), guest(2, 1, 2556, 'table', 'mi-quang'), guest(4, 1, 2559, 'eat', 'banh-trang-cuon'), guest(4, -1, 2562, 'eat', 'banh-trang-cuon'), guest(5, -1, 2565, 'table', 'banh-trang-cuon'),
]
export const WALKS: Walk[] = [
  { points: [[-190, UP, 73.6], [-13, UP, 73.6]], count: 16, seed: 2600, hours: DAY, wide: 0.6 }, { points: [[16, UP, 73.6], [190, UP, 73.6]], count: 10, seed: 2620, hours: DAY, wide: 0.6 }, { points: [[-190, UP, 89.6], [-12, UP, 89.6]], count: 8, seed: 2640, hours: DAY, wide: 0.4 }, { points: [[-190, UP, -31], [-10, UP, -31]], count: 14, seed: 2660, hours: DAY, wide: 0.5 }, { points: [[-120, UP, -120.8], [190, UP, -120.8]], count: 26, seed: 2680, hours: DAY, wide: 0.5 },
  { points: [[-8.1, DECK + 0.08, 84], [-8.1, DECK + 0.08, -44]], count: 6, seed: 2720, hours: DAY, wide: 0.2 }, { points: [[112, UP, -40], [112, UP, -45], ...CLIMB.slice(1).map(([x, y, z]): Vec3 => [x, y + 0.05, z]), [139, TERRACE.y + 0.05, -73]], count: 7, seed: 2740, hours: VISIT, wide: 0.7 }, { points: [[87, UP, -54], [85.6, UP, -66], [83.4, UP, -81.4], [86.4, UP, -96], [87, UP, -103]], count: 5, seed: 2760, hours: VISIT, wide: 0.5 },
  { points: range(12, (i) => { const x = -86 + i * 24; return onBeach(x, shoreZ(x) + 5.5, 0.02) }), count: 10, seed: 2780, hours: DAY, wide: 0.9 },
]
export const canDrive = (x: number, z: number) => (z > 61 && z < 96 && (z > 76 || Math.abs(x) > 14)) || (z > -46 && z < -30 && x < 62) || (z > -120 && z < -103) || (Math.abs(x) < 8.6 && (z > 90 || z < -40)) || (x > 50 && x < 61 && z > -106 && z < -40) || (Math.abs(x) < 7.4 && Math.abs(x) > 1.9 && z > -48 && z < 90)

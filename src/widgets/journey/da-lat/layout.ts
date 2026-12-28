import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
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
import { table } from '@/shared/nature/models/meal'
import { before, drawRow, flowerBike, oldLamp, parkedAlong, row, rowBlocks, type Placed } from '@/shared/nature/models/street'
import type { Vessel } from '../kit/fleet'
import type { Guest, Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { dense, post, ribbon, slopes, solid, steps, wall } from '../kit/ways'
import { around, CHURCH, GARDEN, inLevel, LAKESIDE, land, LOOKOUT, MARKET, onRail, onWay, PATHS, RAIL, STAIR, STATION, TO_CHURCH, TO_GARDEN, TO_LOOKOUT, TO_MARKET, TO_STATION, TRAI_MAT, UPTOWN, VILLAS } from './land'
import { cathedral, greenhouse, HALL, lakeHouse, market, NAVE, soyStand, station, STATION_SIZE, track, villa, WAGON_HALF, woolStand } from './models'

const { height, offShore } = land, S = Math.PI
/** Beside the lake: 0 is the eastern shore, a quarter further on the southern one. */
const bySide = (turn: number, out: number): Vec3 => around(out, 360)[((Math.round(turn * 360) % 360) + 360) % 360]!

// ——— Market and upper town ———
const M = MARKET.y, U = UPTOWN.y, FRONT = { x: -128, z: -66 }, ROOF = M + HALL.h
const town = (from: [number, number], to: [number, number], y: number, seed: number, floors: [number, number] = [2, 4]) => row({ from, to, y, styles: ['french', 'modern', 'french', 'wood'], floors, walls: ['#e6d3a8', '#d9c0a0', '#cfd4c4', '#e9e0cc', '#d8b48a', '#c9d2d4'], shutters: ['#3a5a4a', '#5a4030', '#2f4d5d'], goods: ['cafe', 'flowers', 'fruit', 'hats', 'sacks', 'cafe'], awnings: [null, '#7a3a2a', '#2f5d4a', '#a8763a'], width: [5, 8], depth: 9, seed })
export const ROWS: Placed[][] = [town([-166, -118], [-92, -118], U, 71), town([-160, -44], [-160, -80], M, 72, [2, 3])]
/** Two lines of stalls face each other in the evening. */
const line = (i: number) => -151 + i * 5
export const COUNTERS = { sua: [line(2), M, -50] as Vec3, can: [line(4), M, -50] as Vec3, trang: [line(6), M, -50] as Vec3 }, STALL: Vec3 = [line(3), M, -60.5], WOOL: Vec3 = [line(6), M, -60.5]
const turned = (pieces: ReturnType<typeof stall>, [x, y, z]: Vec3) => move(pieces, { at: [x, y, z], turn: [0, S, 0] })
export const TABLES: Table[] = [
  { at: [line(2) + 2.5, M + 0.02, -53.8], foodId: 'sua-dau-nanh', view: S * 0.8, chairs: '#2d63a8' }, { at: [line(4) + 2.5, M + 0.02, -53.8], foodId: 'banh-can-xiu-mai', view: S * 0.8, chairs: '#c23a2c' }, { at: [line(6) + 2.5, M + 0.02, -53.8], foodId: 'banh-trang-nuong', view: S * 0.8, chairs: '#2f7d55' },
  { at: [line(1) + 2.5, M + 0.02, -53.8], chairs: '#2d63a8' }, { at: [line(5) + 2.5, M + 0.02, -53.8], chairs: '#c23a2c' }, { at: [-73, LAKESIDE + 0.02, -8.4], chairs: '#f0ece2' }, { at: [-67, LAKESIDE + 0.02, -8], chairs: '#f0ece2' },
]

// ——— Station and train ———
const GA = { x: 132, z: STATION.z }, ga = (x: number, y: number, z: number): Vec3 => [GA.x - z, STATION.y + y, GA.z + x]
export const STOPS: Stop[] = [{ name: t('Đà Lạt'), berth: [150, 14], ashore: { position: [147.4, STATION.y + 0.03, 14], yaw: -S / 2 } }, { name: t('Trại Mát'), berth: [4, -129.2], ashore: { position: [4, TRAI_MAT.y + 0.03, -125.6], yaw: 0 } }]
const benches = (seats: readonly (readonly [x: number, side: 1 | -1])[]): Guest[] => seats.map(([x, side]) => ({ at: [x, 1.05, side * 0.84], turn: (side * S) / 2 }))
export const GUESTS = benches([[2.8, 1], [3.6, 1], [-2.4, 1], [3.2, -1]]), CARS = [{ ahead: 11.2, kind: 'engine' }, { ahead: -12.6, kind: 'wagon', guests: benches([[2.6, 1], [-1.4, 1], [1.2, -1], [-3, -1]]) }]
export { WAGON_HALF }

// ——— Lake ———
const HOUSE: Vec3 = [-70, LAKESIDE, -9.4]
export const FLEET: Vessel[] = [
  { kind: 'swan', x: -40, z: 6, yaw: 0, half: [1.9, 0.95], round: { rx: 38, rz: 12, speed: 0.9, start: 1 }, guests: [[-0.5, 0.2, -0.32], [-0.5, 0.2, 0.32]] }, { kind: 'swan', x: 44, z: -15, yaw: 0, half: [1.9, 0.95], round: { rx: 24, rz: 11, speed: -0.8, start: 2.4 }, guests: [[-0.5, 0.2, -0.32], [-0.5, 0.2, 0.32]] },
  ...range(5, (i): Vessel => ({ kind: 'swan', x: -58 + i * 3, z: -16.6 + i * 0.12, yaw: -S / 2, half: [1.9, 0.95] })),
]

export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'ho-xuan-huong': { at: bySide(0.22, 5), turn: S }, 'ga-da-lat': { at: [120, STATION.y, 13], turn: S / 2 }, 'nha-tho-con-ga': { at: [-52, CHURCH.y, 79], turn: 0 }, 'cho-da-lat': { at: [-112, M, -56], turn: S }, 'lang-biang': { at: [LOOKOUT.x + 4, LOOKOUT.y, LOOKOUT.z - 3.4], turn: S }, 'xu-hoa': { at: [45, GARDEN.y, -67.4], turn: S },
}
const shoreBench = (turn: number) => { const at = bySide(turn, 4.4), inner = bySide(turn, -3); return { at, yaw: Math.atan2(at[0] - inner[0], at[2] - inner[2]) } }
export const BENCHES = [{ ...shoreBench(0.2) }, { ...shoreBench(0.27), taken: true }, { ...shoreBench(0.35) }, { ...shoreBench(0.8) }, { at: [LOOKOUT.x - 2, LOOKOUT.y, LOOKOUT.z - 2.6] as Vec3, yaw: 0 }, { at: [144.4, STATION.y, 30] as Vec3, yaw: -S / 2 }, { at: [-128, ROOF + 0.02, -67.6] as Vec3, yaw: S }]

const railRing: [Vec3, Vec3][] = range(14, (i) => { const a = -S / 2 + 0.26 + (i / 14) * (S * 2 - 0.52), b = a + (S * 2 - 0.52) / 14, at = (t: number): Vec3 => [HOUSE[0] + Math.cos(t) * 6.2, HOUSE[1], HOUSE[2] + Math.sin(t) * 6.2]; return [at(a), at(b)] })
const LOOKOUT_RAIL: [Vec3, Vec3][] = [[[LOOKOUT.x - 5.4, LOOKOUT.y, LOOKOUT.z - 4.6], [LOOKOUT.x + 5.4, LOOKOUT.y, LOOKOUT.z - 4.6]]], UPTOWN_RAIL: [Vec3, Vec3][] = [[[-167, U, -94.6], [-130, U, -94.6]], [[-126, U, -94.6], [-100.6, U, -94.6]], [[-97.4, U, -94.6], [-89, U, -94.6]]]
const fence = ([a, b]: [Vec3, Vec3]) => wall([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], [Math.hypot(b[0] - a[0], b[2] - a[2]), 1.1, 0.15], Math.atan2(-(b[2] - a[2]), b[0] - a[0]))
const HOUSES_OF_GLASS: [number, number, number, number][] = [[23, -84, 7, 24], [54, -84, 7, 24], [64, -84, 7, 24]]
const CHURCH_AT: Vec3 = [CHURCH.x, CHURCH.y, 86]

export const BLOCKS: Block[] = [
  ...ROWS.flatMap(rowBlocks),
  // The market with its stalls, its terrace, the bridge and the stair to the upper town
  ...range(10, (i) => wall([FRONT.x - HALL.w / 2 + 2.4 + i * 3.92, M, FRONT.z - 1.6], [3, 0.8, 1])),
  wall([FRONT.x, M, FRONT.z - 8.6], [HALL.w, HALL.h - 0.3, 11.2]), solid([FRONT.x, ROOF - 0.4, FRONT.z - 6.8], [HALL.w + 1, 0.4, HALL.d + 1.4], '#e2d8c2', { hidden: true }), ...range(11, (i) => wall([FRONT.x - HALL.w / 2 + 0.5 + (i * (HALL.w - 1)) / 10, M, FRONT.z + 0.1], [0.45, HALL.h - 0.4, 0.45])),
  wall([FRONT.x, ROOF, FRONT.z + 0.75], [HALL.w + 0.6, 1.1, 0.25]), ...[-1, 1].flatMap((k) => [wall([FRONT.x + k * (HALL.w / 2 + 0.3), ROOF, FRONT.z - 6.8], [0.25, 1.1, 15.4]), wall([FRONT.x + k * 11.2, ROOF, FRONT.z - 14.35], [18.6, 1.1, 0.25]), wall([FRONT.x + k * 1.75, ROOF, -87.6], [0.16, 1.1, 14.4])]),
  ...slopes([[FRONT.x, ROOF, FRONT.z - 14], [FRONT.x, U + 0.02, -95]], 3.4), ...slopes(STAIR, 5), ...[-1, 1].map((k) => wall([STAIR[0]![0] + k * 2.6, M, -88], [0.2, 8.4, 13])),
  // Station
  ...[-1, 1].map((k) => wall(ga((k * (STATION_SIZE.w / 2 + STATION_SIZE.hall)) / 2, 0, -STATION_SIZE.d / 2), [STATION_SIZE.d, 6, STATION_SIZE.w / 2 - STATION_SIZE.hall])), ...[-6.4, -2.9, 2.9, 6.4].map((x) => wall(ga(x, 0, 3.9), [0.4, 3.4, 0.4])), ...range(12, (i) => post(ga(-20.5 + (i * 41) / 11, 0, -STATION_SIZE.d - 3), 0.24, 3.6)),
  // Cathedral
  wall([CHURCH.x, CHURCH.y, CHURCH_AT[2] + 0.4], [7.2, 20, 7]), wall([CHURCH.x, CHURCH.y, CHURCH_AT[2] + 3 + NAVE.d / 2], [NAVE.w + 2, 9, NAVE.d]),
  // House in the lake
  { shape: 'cylinder', position: [HOUSE[0], HOUSE[1] - 0.24, HOUSE[2]], size: [12.8, 0.24, 12.8], color: '#d9d2c2', hidden: true }, solid([HOUSE[0], HOUSE[1] - 0.2, HOUSE[2] - 10], [3, 0.2, 9.4], '#d9d2c2', { hidden: true }), ...[-1.45, 1.45].map((x) => wall([HOUSE[0] + x, HOUSE[1], HOUSE[2] - 9.9], [0.12, 1, 8.6])), ...railRing.map(fence), ...range(8, (i) => post([HOUSE[0] + Math.cos(i * 0.785 + 0.39) * 4.6, HOUSE[1], HOUSE[2] + Math.sin(i * 0.785 + 0.39) * 4.6], 0.3, 3)),
  ...VILLAS.map(({ x, y, z, turn }) => wall([x - Math.sin(turn) * 2.8, y, z - Math.cos(turn) * 2.8], [10.6, 8, 10], turn)), ...HOUSES_OF_GLASS.flatMap(([x, z, w, long]) => [-1, 1].map((k) => wall([x + (k * w) / 2, GARDEN.y, z], [0.2, 2.4, long]))),
  ...range(8, (i) => [wall([line(i), M, -50], [2.7, 2.3, 1]), wall([line(i), M, -60.5], [2.7, 2.3, 1])]).flat(), ...[-84.5, -90].map((z) => wall([FRONT.x, M, z], [3, ROOF - M - 0.2, 0.6])), ...LOOKOUT_RAIL.map(fence), ...UPTOWN_RAIL.map(fence), ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)), wall([-10, TRAI_MAT.y, -122], [5.4, 3, 2.8]),
]

// ——— Roads ———
const RING = around(11, 100).map(([x, , z]): Vec3 => [x, LAKESIDE + 0.08, z])
export const ROADS: Road[] = [{ points: RING, closed: true, round: true, bikes: 16, cars: 4, buses: 1, lanes: { bike: 2.3, car: 1.6, bus: 1.7 }, pace: 0.7 }]
const closed = [...RING, RING[0]!]
const LAMP_POSTS: Vec3[] = [...around(7, 26), ...range(5, (i): Vec3 => [-160 + i * 16, U, -100]), [118, STATION.y, 8], [118, STATION.y, 36], [-70, CHURCH.y, 78], [-54, CHURCH.y, 78.4], [-104, M, -45]]
const shelter = (at: Vec3) => move([box(5, 0.2, 2.6, '#a59c8c', { at: [0, 0.1, 0], surface: 'tiles' }), box(5, 2.4, 0.14, '#dcb765', { at: [0, 1.3, 1.2], surface: 'plaster' }), ...[-1, 1].map((k) => box(0.14, 2.4, 2.4, '#dcb765', { at: [k * 2.4, 1.3, 0.05], surface: 'plaster' })), ...[-1, 1].map((k) => box(6, 0.12, 2.2, '#8e4a34', { at: [0, 3.05, k * 0.9], turn: [k * 0.55, 0, 0], surface: 'roof' })), box(4, 0.08, 0.5, '#8a6240', { at: [0, 0.62, 0.85], surface: 'planks' })], { at })

export const SCENERY: Part[] = [
  part('station', false, 300, () => move(station(), { at: [GA.x, STATION.y, GA.z], turn: [0, -S / 2, 0] })), part('cathedral', false, 420, () => move(cathedral(), { at: CHURCH_AT, turn: [0, S, 0] })), part('market', false, 260, () => move(market(), { at: [FRONT.x, M, FRONT.z] })),
  part('market bridge', false, 200, () => [box(3.4, 0.3, 15.4, '#d9d2c2', { at: [FRONT.x, ROOF - 0.14, -87.4], surface: 'tiles' }), ...[-1, 1].map((k) => box(0.2, 1, 14.4, '#efe6d2', { at: [FRONT.x + k * 1.75, ROOF + 0.5, -87.6], surface: 'plaster' })), ...[-84.5, -90].map((z) => box(3, 6.4, 0.6, '#d9d2c2', { at: [FRONT.x, ROOF - 3.4, z], surface: 'plaster' }))]),
  part('big stair', false, 200, () => [...steps(STAIR, 5, '#b0a696', { surface: 'stone' }), ...[-1, 1].flatMap((k) => STAIR.slice(1).map((to, i) => { const a = STAIR[i]!, long = Math.hypot(to[2] - a[2], to[1] - a[1]); return box(0.3, 1, long + 0.1, '#e2d8c2', { at: [a[0] + k * 2.6, (a[1] + to[1]) / 2 + 0.4, (a[2] + to[2]) / 2], turn: [Math.atan2(to[1] - a[1], a[2] - to[2]), 0, 0], surface: 'plaster' }) }))]),
  part('track', true, 420, () => track(dense(RAIL, 4).map(([x, y, z]): Vec3 => [x, y, z]))), part('track bed', false, 420, () => [ribbon(dense(RAIL, 4), 3.2, '#8b8276', 'concrete', 0.02)]), part('shelter', false, 140, () => shelter([-10, TRAI_MAT.y, -122])),
  part('lake house', false, 260, () => move(lakeHouse(), { at: HOUSE })), ...VILLAS.map(({ x, y, z, turn }, i) => part(`villa ${i}`, false, 260, () => move(villa(i), { at: [x, y, z], turn: [0, turn, 0] }))), ...HOUSES_OF_GLASS.map(([x, z, w, long], i) => part(`greenhouse ${i}`, true, 180, () => move(greenhouse(w, long, i), { at: [x, GARDEN.y, z] }))),
  part('ring road', false, 400, () => [ribbon(closed, 6.6, '#55534f', 'asphalt', -0.01), ribbon([...around(5, 100), around(5, 100)[0]!], 3, '#b3a48c', 'tiles', 0.05)]),
  part('ways', false, 300, () => [...[TO_STATION, TO_GARDEN, TO_LOOKOUT, TO_MARKET, PATHS[3]!].map((points) => ribbon(dense(points, 2), 2.6, '#a3937a', 'tiles', 0.07, height)), ribbon(dense([[40, GARDEN.y, -68], [40, GARDEN.y, -76.4]], 2), 2.6, '#a3937a', 'tiles', 0.07, height), ...steps(TO_CHURCH, 3.4, '#a59c8c', { rail: '#6b5a48', surface: 'stone' })]),
  part('squares', false, 300, () => [box(58, 0.1, 21, '#a89f90', { at: [-128, M, -54], surface: 'tiles' }), box(78, 0.1, 22, '#a89f90', { at: [-128, U, -106], surface: 'tiles' }), box(18, 0.1, 44, '#b3a48c', { at: [123, STATION.y, STATION.z], surface: 'tiles' }), box(6.4, 0.1, 50, '#a59c8c', { at: [145.8, STATION.y, STATION.z], surface: 'tiles' }), box(30, 0.1, 10, '#a89f90', { at: [CHURCH.x, CHURCH.y, 79], surface: 'tiles' }), box(20, 0.1, 5, '#a59c8c', { at: [0, TRAI_MAT.y, -125], surface: 'tiles' }), box(11, 0.1, 9, '#a3937a', { at: [LOOKOUT.x, LOOKOUT.y, LOOKOUT.z], surface: 'tiles' })]),
  ...ROWS.map((houses, i) => part(`street ${i}`, true, 120, () => drawRow(houses), () => drawRow(houses, true))),
  part('night market', true, 130, () => [
    ...soyStand(COUNTERS.sua), ...stall(COUNTERS.can, '#a8763a', 'clay'), ...stall(COUNTERS.trang, '#7a3a2a', 'grill'), ...woolStand([line(0), M, -50], 1), ...woolStand([line(1), M, -50], 2), ...stall([line(3), M, -50], '#2f5d4a', 'fruit'), ...woolStand([line(5), M, -50], 4), ...stall([line(7), M, -50], '#2f5d4a', 'fruit'),
    ...range(8, (i) => turned(i === 3 ? stall([0, 0, 0], '#2f5d4a', 'pot') : i % 3 === 1 ? stall([0, 0, 0], '#a8763a', 'fruit') : woolStand([0, 0, 0], i + 6), [line(i), M, -60.5])).flat(), ...flowerBike([-108, M, -52], 1.2, 3), ...flowerBike([-106, M, -57], 2.2, 8),
  ]),
  part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))), part('benches', true, 100, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 180, () => LAMP_POSTS.flatMap(oldLamp)), part('rails of iron', false, 130, () => [...LOOKOUT_RAIL.flatMap(([a, b]) => railing(a, b, '#8a7a5c')), ...UPTOWN_RAIL.flatMap(([a, b]) => railing(a, b, '#5a6266'))]),
  part('name of the halt', true, 120, () => [...[-1, 1].map((k) => rod(0.05, 0.05, 2.2, '#5a6266', { at: [12 + k * 1.4, TRAI_MAT.y + 1.1, -124.6] }, 7))]),
]

// ——— Plants ———
const LEVELS = [MARKET, UPTOWN, CHURCH, STATION, GARDEN, TRAI_MAT, LOOKOUT, ...VILLAS]
const on = (x: number, z: number, sunk = 0.1): Vec3 => [x, height(x, z) - sunk, z]
const free = (x: number, z: number, margin: number) => onWay(x, z) > margin + 0.8 && onRail(x, z) > margin + 3 && !LEVELS.some((level) => inLevel(level, x, z, margin)) && !(Math.abs(x - STAIR[0]![0]) < 5 && z > -96 && z < -80) && !(Math.abs(x - FRONT.x) < 5 && z > -96 && z < -80) && !(Math.abs(x - HOUSE[0]) < 3 && z < -10 && z > -32)
const strew = (count: number, seed: number, scale: number, margin: number, out: number): PlantSpot[] => range(count, (i) => { const x = -172 + noise2(i * 12.98 + seed, seed * 7.1) * 344, z = -172 + noise2(i * 7.77 + seed * 3, i * 0.37 + 9) * 344; return { at: on(x, z), turn: i * 2.3, scale: scale * (0.75 + chance(i + seed) * 0.5) } }).filter(({ at: [x, , z] }) => offShore(x, z) < -out && free(x, z, margin))
/** The view from the lookout, to the station and up to the cathedral stays open. */
const seen = (x: number, z: number) => !(z > 28 && z < 62 && x > 6 && x < 52) && !(x > 100 && x < 132 && z > -10 && z < 56) && !(x > -76 && x < -28 && z > 30 && z < 76)
const pines = strew(1500, 3, 1, 2.6, 19).filter(({ at: [x, , z] }) => seen(x, z) && noise2(x * 0.05 + 4, z * 0.05) > 0.22)
export const PINES: PlantSpot[] = [...pines.filter((_, i) => i % 2 === 0), ...[[-46, 30, 0.92], [52, 47, 1.05], [55, 60, 1], [22, 70, 0.95], [28, 74, 1.1], [48, 75, 1]].map(([x, z, scale], i) => ({ at: on(x!, z!), turn: i, scale: scale! })).filter(({ at: [x, , z] }) => offShore(x, z) < -16)], PINES_TOO: PlantSpot[] = pines.filter((_, i) => i % 2 === 1)
const clear = ({ at: [x, , z] }: PlantSpot) => free(x, z, 1.4) && !BENCHES.some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < 3) && !Object.values(BOARD_SPOTS).some(({ at }) => Math.hypot(at[0] - x, at[2] - z) < 4)
export const CHERRIES: PlantSpot[] = [...around(3.2, 46).filter((_, i) => i % 23 !== 11).map(([x, , z], i): PlantSpot => ({ at: on(x, z), turn: i * 1.9, scale: 0.85 + chance(i) * 0.35 })), ...around(17.4, 40).map(([x, , z], i): PlantSpot => ({ at: on(x, z), turn: i * 2.7, scale: 1 + chance(i + 50) * 0.35 })).filter(({ at: [x, , z] }) => seen(x, z))].filter(clear).concat([[118, 0], [116, 46], [-76, 80], [-46, 80], [-14, -112], [24, -114]].map(([x, z], i) => ({ at: on(x!, z!, 0.05), turn: i, scale: 1.1 })))
const ringOf = ({ x, y, z, turn }: (typeof VILLAS)[number], i: number): PlantSpot[] => [-4.6, -3.2, 3.6, 4.8].map((aside, k) => ({ at: [x + Math.cos(turn) * aside + Math.sin(turn) * 2.9, y - 0.05, z - Math.sin(turn) * aside + Math.cos(turn) * 2.9], turn: i + k, scale: 0.55 + chance(i * 5 + k) * 0.25 }))
export const HYDRANGEAS: PlantSpot[] = [...VILLAS.flatMap(ringOf), ...range(7, (r) => range(12, (i): PlantSpot => ({ at: [30.5 + r * 2.4, GARDEN.y - 0.1, -72 - i * 2.05], turn: r + i * 2, scale: 0.62 + chance(r * 12 + i) * 0.16 }))).flat().filter(({ at: [x, , z] }) => Math.abs(x - 40) > 1.6 || z < -76), ...range(14, (i): PlantSpot => ({ at: [130.4, STATION.y - 0.05, STATION.z + (i < 7 ? -9.4 - i * 1.8 : 9.4 + (i - 7) * 1.8)], turn: i, scale: 0.55 })), ...range(8, (i): PlantSpot => ({ at: [CHURCH.x + (i < 4 ? -13 + i * 2 : 7 + (i - 4) * 2), CHURCH.y - 0.05, 84.4], turn: i, scale: 0.6 })), ...around(4, 60).filter((_, i) => i % 5 === 2).map(([x, , z], i): PlantSpot => ({ at: on(x, z), turn: i, scale: 0.6 })).filter(clear)]
export const BUSHES = strew(500, 5, 0.75, 1.6, 19), FERNS = strew(420, 8, 0.8, 1.4, 19)
const far = (_: number, x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) > 178
export const WOODS = [scatter(700, 3, [-430, 430], [-430, -178], height, far), scatter(420, 7, [178, 430], [-180, 300], height, far), scatter(420, 9, [-430, -178], [-180, 300], height, far), scatter(420, 11, [-300, 300], [178, 400], height, far)].map((trees) => trees.map((tree) => ({ ...tree, at: [tree.at[0], tree.at[1] - 1.4, tree.at[2]] as Vec3, size: tree.size * 1.5 + 1 })))
export const grass = (x: number, z: number) => { const off = offShore(x, z); return off < -2.6 && !(off < -3.3 && off > -6.9) && !(off < -7.2 && off > -15) && free(x, z, 0.2) && height(x, z) < 30 && (off > -34 || noise2(x * 0.045, z * 0.045) < 0.55) }

// ——— Light and life ———
export const LAMPS: Lamp[] = [
  ...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 17 })), ...range(8, (i) => [-50.4, -60].map((z): Lamp => ({ at: [line(i), M + 2.1, z], color: '#ffe0a8', power: 0.55, reach: 8 }))).flat(), { at: [FRONT.x, M + 2.7, FRONT.z - 1.4], color: '#ffe0a8', power: 0.8, reach: 20 },
  { at: [HOUSE[0], HOUSE[1] + 2.8, HOUSE[2]], color: '#ffd9a0', reach: 13 }, { at: ga(0, 3, -4), color: '#ffd08a', reach: 13 }, { at: ga(0, 3, -13), color: '#ffd08a', reach: 14 }, { at: [-10, TRAI_MAT.y + 2.6, -123], color: '#ffd08a', reach: 10 }, ...VILLAS.map(({ x, y, z, turn }): Lamp => ({ at: [x + Math.sin(turn) * 2, y + 2.4, z + Math.cos(turn) * 2], color: '#ffc27a', power: 0.7, reach: 10 })), ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.6, 0.6), power: 0.5, reach: 9, color: '#ffc27a' }))),
]
export const POOLS: Pool[] = [{ at: [-138, M + 3.4, -55.4], power: 30, reach: 20, color: '#ffd9a0' }, { at: [-120, M + 3.4, -55.4], power: 30, reach: 20, color: '#ffd9a0' }, { at: ga(0, 3.2, -4), power: 20, reach: 14, color: '#ffcf8a' }, { at: [HOUSE[0], HOUSE[1] + 2.8, HOUSE[2]], power: 22, reach: 14, color: '#ffd9a0' }]
export const GLINTS = around(7, 26).filter((_, i) => i % 2 === 0).map(([x, y, z]) => ({ at: [x, y + 3.8, z] as Vec3 }))
export const PARKED: Parked[] = [...parkedAlong([-104, M + 0.06, -64], [-104, M + 0.06, -76], S / 2, 6), ...parkedAlong([-150, U + 0.06, -116], [-140, U + 0.06, -116], 0, 5), ...parkedAlong([121, STATION.y + 0.06, 42], [128, STATION.y + 0.06, 42], S, 4)]
export const canDrive = (x: number, z: number) => { const off = offShore(x, z); return (off < -7.2 && off > -15.4) || inLevel(UPTOWN, x, z, -1) }

const DAY = [6, 21] as [number, number], NIGHT = [16.5, 23] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2]), Y = M + 0.06
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.7, y, z + Math.cos(angle) * 0.7]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 2600), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [6.5, 22], meal } }
const taken = BENCHES[1]!
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'swift', at: [-60, 34, -40], radius: 40, count: 10 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-111, 3.25, -46.9], 2730),
  ...group([-141, Y, -56.6], 3, 1, NIGHT), ...group([-128, Y, -57], 2, 2, NIGHT), ...group([-114, Y, -58.6], 3, 3, NIGHT), ...group([-150, U + 0.06, -104], 3, 4), ...group([122, STATION.y + 0.06, 30], 3, 5), ...group([145.6, STATION.y + 0.06, 24], 2, 6), ...group([-68, CHURCH.y + 0.06, 79], 3, 7), ...group([12, TRAI_MAT.y + 0.06, -118], 2, 8),
  ...range(5, (i): Stander => ({ at: [line(i + (i > 1 ? 2 : 0)), Y, -58.9], yaw: 0, look: someone(2700 + i), act: i % 2 ? 'breathe' : 'talk', hours: NIGHT })), { at: [LOOKOUT.x + 1.4, LOOKOUT.y + 0.05, LOOKOUT.z - 3.4], yaw: 0.3, look: someone(2720, 'woman'), act: 'picture', hours: DAY }, { at: [116, STATION.y + 0.06, 18], yaw: -S / 2, look: someone(2724, 'man'), act: 'picture', hours: DAY },
  { at: taken.at, yaw: taken.yaw, look: someone(2727, 'woman'), act: 'sit', hours: DAY }, { at: [34, GARDEN.y + 0.02, -70.6], yaw: 0, look: { ...someone(2730, 'woman'), hat: true }, act: 'work', hours: [6, 17.5] }, { at: [58.9, GARDEN.y + 0.02, -74], yaw: 0, look: { ...someone(2733, 'man'), hat: true }, act: 'work', hours: [6, 17.5] },
  guest(3, 1, 2740, 'eat', 'sua-dau-nanh'), guest(3, -1, 2743, 'table', 'sua-dau-nanh'), guest(4, 1, 2746, 'eat', 'banh-can-xiu-mai'), guest(4, -1, 2749, 'table', 'banh-can-xiu-mai'), guest(5, 1, 2752, 'table', 'ca-phe-phin'), guest(6, -1, 2755, 'table', 'ca-phe-phin'), guest(6, 1, 2758, 'eat', 'ca-phe-phin'),
]
const walk = around(5, 60).map(([x, y, z]): Vec3 => [x, y + 0.06, z])
export const WALKS: Walk[] = [
  { points: walk.slice(8, 34), count: 10, seed: 2800, hours: [5, 21.5], wide: 0.6 }, { points: walk.slice(36, 58), count: 7, seed: 2830, hours: [5, 21.5], wide: 0.6 }, { points: [[-152, Y, -56.6], [-108, Y, -56.6]], count: 12, seed: 2860, hours: NIGHT, wide: 1.3 }, { points: [[-152, Y, -56.6], [-108, Y, -56.6]], count: 5, seed: 2880, hours: [6, 16], wide: 1.3 },
  { points: [[-164, U + 0.06, -108], [-94, U + 0.06, -108]], count: 9, seed: 2900, hours: DAY, wide: 1.2 }, { points: [[123, STATION.y + 0.06, 2], [123, STATION.y + 0.06, 40]], count: 4, seed: 2920, hours: DAY, wide: 0.6 },
]

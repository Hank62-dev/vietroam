import type { BufferGeometry } from 'three'
import { hammockBetween } from '@/entities/item'
import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { ball, box, move, rod, soft, turned } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import { t } from '@/shared/i18n'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { PlantSpot } from '@/shared/nature/Copies'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { scatter } from '@/shared/nature/lib/scatter'
import { bench, stall } from '@/shared/nature/models/beach'
import { sampan } from '@/shared/nature/models/boats'
import { beam, chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { curvedRoof, hall, LIME, threeGates, twoRoofs } from '@/shared/nature/models/temple'
import { coursesOf } from '@/shared/nature/models/tunnel'
import type { Vessel } from '../kit/fleet'
import type { Walk } from '../kit/plan'
import { dense, post, ribbon, slopes, solid, steps, wall } from '../kit/ways'
import { CLIMB, climbAt, inField, ISLET, land, onPath, PATHS, PEAK, TEMPLE, TUNNELS, WAY } from './land'

const { height, offShore } = land, STONE = '#a59c8a', WOOD = '#6f4f36', DECK = '#8a7257', FLAT = 1.9

/** The stone quay where the boats wait. */
export const QUAY = { x: -8, z: 109.6, y: 1.2, wide: 46, deep: 5 }
const floats = [-22, -8, 6]
/** The eating house on the west side of the square. */
export const HOUSE: Vec3 = [-34, FLAT, 133]
export const TICKETS: Vec3 = [12, FLAT, 136], STALL: Vec3 = [34, FLAT, 131.5]
const JETTY: Vec3 = [TEMPLE[0] + 1, 1, -128.4]
/** Drawn steps with the slope one walks on: to the temple, up its hall, onto the islet and into its pavilion. */
const FLIGHTS: { points: Vec3[]; wide: number }[] = [
  { points: [[JETTY[0], JETTY[1], JETTY[2] - 1.6], [JETTY[0], TEMPLE[1] + 0.06, TEMPLE[2] + 15.4]], wide: 3.4 }, { points: [[ISLET[0], ISLET[1], ISLET[2] + 5.4], [ISLET[0], ISLET[1] + 0.6, ISLET[2] + 3.7]], wide: 3 }, { points: [[ISLET[0] + 1, 0.7, ISLET[2] + 9.6], [ISLET[0] + 1, ISLET[1], ISLET[2] + 7.6]], wide: 2.6 },
]

export const STOPS: Stop[] = [
  { name: t('Bến thuyền'), berth: [-6, 97], ashore: { position: [-8, 0.92, 102.6], yaw: 0 } }, { name: t('Phủ Khống'), berth: [-64, -123.6], ashore: { position: [JETTY[0], JETTY[1] + 0.02, JETTY[2]], yaw: 0 } }, { name: t('Đình giữa hồ'), berth: [101, -11.4], ashore: { position: [ISLET[0] + 1, 0.72, ISLET[2] + 8.8], yaw: 0 } },
]

export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'trang-an': { at: [3, FLAT, 117.4], turn: 0 }, 'phu-khong': { at: [TEMPLE[0] + 9, TEMPLE[1], TEMPLE[2] + 13], turn: -0.5 }, 'hang-thuy': { at: [ISLET[0] + 3.6, ISLET[1], ISLET[2] + 5.4], turn: 0.5 }, 'hang-mua': { at: [85.4, 2, 129.6], turn: -0.9 },
}
export const BENCHES = [{ at: [-26, FLAT, 117.6] as Vec3, yaw: 0 }, { at: [20, FLAT, 118] as Vec3, yaw: 0, taken: true }, { at: [PEAK[0] - 2.6, PEAK[1], PEAK[2] - 1.4] as Vec3, yaw: 0.9 }]

const seated = (x: number, z: number): Vec3 => [HOUSE[0] + x, HOUSE[1] + 0.4, HOUSE[2] + z]
export const TABLES: Table[] = [
  { at: seated(-3.4, 1.8), foodId: 'com-chay', view: Math.PI + 0.5, chairs: '#2d63a8' }, { at: seated(3.6, 1.8), foodId: 'de-nui', view: Math.PI + 0.5, chairs: '#c23a2c' }, { at: seated(0, 1.6), chairs: '#2f7d55' }, { at: seated(-3.4, -1.4), chairs: '#c23a2c' }, { at: seated(3.6, -1.4), chairs: '#2f7d55' },
]

const flat = (x: number, z: number, w: number, d: number, y: number): Block => solid([x, y - 0.3, z], [w, 0.3, d], '#b0a795', { surface: 'tiles' })
export const BLOCKS: Block[] = [
  flat(QUAY.x, 118.8, 58, 13.4, FLAT + 0.06), flat(-12, 130, 66, 10, FLAT + 0.05), solid([QUAY.x, -1.6, QUAY.z], [QUAY.wide, 2.8, QUAY.deep], STONE, { surface: 'stone' }), ...[0, 1].map((i) => solid([QUAY.x, 1.16 + i * 0.26, 111.2 + i * 0.5], [QUAY.wide, 0.3, 1.1], STONE, { surface: 'concrete' })),
  ...floats.map((x) => solid([x, 0.7, 103.6], [2.6, 0.2, 8.4], DECK)),
  // The eating house
  solid([HOUSE[0], HOUSE[1] - 0.2, HOUSE[2]], [13, 0.6, 9], '#b3a68e', { surface: 'tiles' }), wall([HOUSE[0], HOUSE[1], HOUSE[2] - 5.6 + 11], [13, 3, 1.8]), solid([HOUSE[0], HOUSE[1] - 0.1, HOUSE[2] - 4.9], [5, 0.3, 0.9], STONE, { surface: 'concrete' }),
  wall([TICKETS[0], TICKETS[1], TICKETS[2]], [10.6, 4, 6]), wall(STALL, [2.8, 2.6, 1.1]),
  // The temple: yard, gate, hall
  solid([TEMPLE[0], TEMPLE[1] - 0.24, TEMPLE[2] + 5], [27, 0.3, 21], '#a4684c', { surface: 'tiles' }), solid([TEMPLE[0], TEMPLE[1], TEMPLE[2] - 4], [13.6, 0.72, 8.6], STONE, { surface: 'stone', hidden: true }),
  ...slopes([[TEMPLE[0], TEMPLE[1], TEMPLE[2] + 1.9], [TEMPLE[0], TEMPLE[1] + 0.72, TEMPLE[2] + 0.1]], 11), wall([TEMPLE[0], TEMPLE[1], TEMPLE[2] - 5], [12, 4, 5]), ...FLIGHTS.flatMap(({ points, wide }) => slopes(points, wide)),
  wall([TEMPLE[0] - 3.05, TEMPLE[1], TEMPLE[2] + 15], [2.2, 4, 1.8]), wall([TEMPLE[0] + 3.05, TEMPLE[1], TEMPLE[2] + 15], [2.2, 4, 1.8]), wall([TEMPLE[0] - 9.5, TEMPLE[1], TEMPLE[2] + 15], [8, 1.5, 0.5]), wall([TEMPLE[0] + 9.5, TEMPLE[1], TEMPLE[2] + 15], [8, 1.5, 0.5]),
  solid([JETTY[0], JETTY[1] - 0.2, JETTY[2] + 0.2], [4.4, 0.2, 5], DECK),
  // The islet with its pavilion
  { shape: 'cylinder', position: [ISLET[0], -2.6, ISLET[2]], size: [17, 2.6 + ISLET[1] - 0.05, 17], color: STONE, surface: 'stone' }, { shape: 'cylinder', position: [ISLET[0], ISLET[1] - 0.05, ISLET[2]], size: [16.4, 0.06, 16.4], color: '#6d8443', surface: 'leaves' }, solid([ISLET[0], ISLET[1] - 0.1, ISLET[2]], [7.4, 0.7, 7.4], STONE, { hidden: true }),
  solid([ISLET[0] + 1, 0.5, ISLET[2] + 11.4], [3, 0.2, 7], DECK),
  // Hang Múa
  ...slopes(CLIMB, 2.6), post([PEAK[0] + 3.4, PEAK[1], PEAK[2] + 0.5], 1.6, 3),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at }) => wall(at, [1.8, 0.46, 0.5])),
  // Something to hold on to on the summit
  ...range(7, (i) => { const angle = -0.5 + i * 0.42; return wall([PEAK[0] - Math.cos(angle) * 5.2, PEAK[1], PEAK[2] - Math.sin(angle) * 5.2], [0.2, 1, 2.3], -angle) }),
]

/** Flat boats of the river, 6.9 m long, with boards to sit on. */
export const rowingBoat = (): BufferGeometry[] => [...move(sampan(), { scale: [1.5, 1.35, 1.45] }), ...[1.9, 0.5, -0.9].map((x) => box(0.42, 0.05, 1.5, '#a98a5c', { at: [x, 0.42, 0], surface: 'planks' })), ...[1.9, 0.5].flatMap((x) => [-0.4, 0.4].map((z) => soft(0.34, 0.3, 0.12, '#e7772c', { at: [x - 0.3, 0.52, z] })))]
export const BOAT_HALF = [3.45, 0.98] as const

/** A dragon of stone along the ridge: a body in waves, a head with horns and a beard. */
function dragon(): BufferGeometry[] {
  const SCALE = '#8f8a7d', JOINTS = 72, spine = range(JOINTS + 1, (i): Vec3 => { const t = i / JOINTS; return [Math.sin(t * 9) * 0.9 - t * 1.5, 0.35 + (0.5 - 0.5 * Math.cos(t * 13 + 2.4)) * 1.3 * (1 - t * 0.5), t * 9 - 4.5] })
  const thick = (i: number) => 0.36 * (1 - (i / JOINTS) ** 2.2 * 0.85) * (i < 6 ? 0.86 + i * 0.023 : 1)
  return [
    // Rings of scales, each a little wider at its end, laid one over the other
    ...spine.slice(1).map((to, i) => { const from = spine[i]!, long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]); return rod(thick(i) * 1.05, thick(i) * 0.93, long * 1.25, SCALE, { at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], turn: [Math.atan2(to[2] - from[2], to[1] - from[1]), 0, -Math.asin((to[0] - from[0]) / long)], surface: 'concrete' }, 14) }),
    ...spine.filter((_, i) => i % 2 === 1 && i < JOINTS - 4).map(([x, y, z], i) => rod(0.012, 0.09, 0.3, '#7c776b', { at: [x, y + thick(i * 2 + 1) + 0.08, z], turn: [0.5, 0, 0] }, 5)),
    ...[0.16, 0.4, 0.66, 0.86].flatMap((t) => { const [x, y, z] = spine[Math.round(t * JOINTS)]!; return [-1, 1].map((side) => beam([x + side * 0.2, y, z], [x + side * 0.62, 0.05, z - 0.35], 0.13, SCALE)) }),
    ...move([ball(0.46, SCALE, { scale: [0.9, 0.85, 1.15], surface: 'concrete' }, 12), box(0.5, 0.22, 0.7, SCALE, { at: [0, 0.02, -0.55] }), box(0.42, 0.1, 0.6, '#6f6a5e', { at: [0, -0.18, -0.5], turn: [0.25, 0, 0] }), ...[-1, 1].flatMap((side) => [ball(0.1, '#e4ddc8', { at: [side * 0.26, 0.2, -0.32] }, 8), beam([side * 0.2, 0.32, 0], [side * 0.5, 0.85, 0.55], 0.09, '#7c776b'), beam([side * 0.24, -0.02, -0.8], [side * 0.7, 0.25, -1.15], 0.04, '#7c776b')]), ...range(5, (i) => beam([(i - 2) * 0.09, -0.25, -0.4], [(i - 2) * 0.13, -0.62, -0.5], 0.04, '#7c776b'))], { at: [spine[0]![0], spine[0]![1] + 0.42, spine[0]![2] - 0.2] }),
  ]
}

function eatingHouse(): BufferGeometry[] {
  const w = 12, d = 8, high = 3.1
  return move([
    ...[-6, -2, 2, 6].flatMap((x) => [-4, 4].map((z) => rod(0.11, 0.12, high, '#a98a4a', { at: [x, high / 2, z], surface: 'trunk' }, 9))), ...[-4, 4].map((z) => rod(0.09, 0.09, 13, '#a98a4a', { at: [0, high, z], turn: [0, 0, Math.PI / 2], surface: 'trunk' }, 9)),
    ...curvedRoof(w + 2.6, d + 2.6, 3, { tile: '#b59a5e', curl: 0, ornament: null, under: '#8a6a3c' }).map((piece) => piece.translate(0, high, 0)),
    // Kitchen behind the counter: goat over charcoal, crusts of rice in a basket
    box(12, 2.8, 0.14, '#b08a55', { at: [0, 1.4, 5.8], surface: 'planks' }), box(11, 0.95, 0.7, '#a58c6c', { at: [0, 0.47, 4.1], surface: 'planks' }), box(11.2, 0.06, 0.86, '#8a7257', { at: [0, 0.97, 4.1], surface: 'planks' }),
    box(1.5, 0.2, 0.5, '#30363a', { at: [3.6, 1.1, 4.1] }), box(1.4, 0.02, 0.42, '#ff6a2a', { at: [3.6, 1.21, 4.1], surface: 'lamp' }), ...range(10, (i) => box(0.09, 0.05, 0.3, i % 2 ? '#8f4a28' : '#a85c33', { at: [3 + i * 0.13, 1.25, 4.1] })), rod(0.4, 0.3, 0.24, '#b98a4a', { at: [-3.4, 1.12, 4.1], surface: 'planks' }, 16), ...range(9, (i) => rod(0.16, 0.16, 0.035, '#e6b65a', { at: [-3.4 + Math.cos(i * 2.4) * 0.17, 1.26 + (i % 3) * 0.03, 4.1 + Math.sin(i * 2.4) * 0.17], turn: [0.2 * Math.sin(i), 0, 0.2 * Math.cos(i)] }, 11)),
    ...[-3.6, 0, 3.6].map((x) => ball(0.17, '#ffd39a', { at: [x, 2.5, 0], surface: 'lamp' }, 10)),
  ], { at: [HOUSE[0], HOUSE[1] + 0.4, HOUSE[2]] })
}
const lampPost = ([x, y, z]: Vec3): BufferGeometry[] => [rod(0.07, 0.1, 2.9, WOOD, { at: [x, y + 1.45, z] }, 8), box(0.5, 0.06, 0.5, '#8f4a35', { at: [x, y + 3.3, z] }), box(0.32, 0.42, 0.32, '#ffdfa8', { at: [x, y + 3.05, z], surface: 'lamp' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.02, 0.02, 0.46, WOOD, { at: [x + a * 0.17, y + 3.05, z + b * 0.17] }, 5)))]
const POSTS: Vec3[] = [[-32, FLAT, 113.5], [-15, FLAT, 113.5], [-1, FLAT, 113.5], [15, FLAT, 113.5], [44, FLAT, 126], [66, 2, 130], [TEMPLE[0] - 7, TEMPLE[1], TEMPLE[2] + 12], [TEMPLE[0] + 7, TEMPLE[1], TEMPLE[2] + 12], [ISLET[0] - 4.4, ISLET[1], ISLET[2] + 5]]

const draw = ({ shape, position: [x, y, z], size: [w, h, d], color, rotation, surface }: Block) => (shape === 'box' ? box(w, h, d, color, { at: [x, y + h / 2, z], turn: rotation, surface }) : rod(w / 2, w / 2, h, color, { at: [x, y + h / 2, z], turn: rotation, surface }, 40))
const plain = (test: (at: Vec3) => boolean) => BLOCKS.filter(({ hidden, position }) => !hidden && test(position)).map(draw)
const temple = () => move([
  ...move(hall(11, 6.6, { base: 0.72, high: 3, bays: 5, porch: 1.8, roof: 3.1, doors: '#6b2a1e' }), { at: [0, 0, -4] }), ...move(threeGates(8.6, 4, { wall: LIME }), { at: [0, 0, 15] }),
  ...[-1, 1].flatMap((side) => [box(8, 1.4, 0.4, LIME, { at: [side * 8.4, 0.7, 15], surface: 'plaster' }), box(8.2, 0.16, 0.7, '#8f4a35', { at: [side * 8.4, 1.46, 15], surface: 'roof' })]),
  // Incense burner, jars with lotus
  rod(0.5, 0.36, 0.5, '#6b6356', { at: [0, 0.75, 3.4], surface: 'concrete' }, 18), rod(0.62, 0.62, 0.1, '#6b6356', { at: [0, 1.02, 3.4] }, 18), rod(0.3, 0.4, 0.5, '#8f8778', { at: [0, 0.25, 3.4] }, 14), ...range(7, (i) => rod(0.012, 0.012, 0.42, '#b3402c', { at: [Math.cos(i * 2.4) * 0.2, 1.26, 3.4 + Math.sin(i * 2.4) * 0.2] }, 5)),
  ...[-6, 6].flatMap((x) => [rod(0.55, 0.4, 0.75, '#7a4a33', { at: [x, 0.38, 6] }, 18), rod(0.48, 0.48, 0.02, '#3b4a3a', { at: [x, 0.72, 6] }, 18), ...range(9, (i) => { const a = i * 2.4, out = 0.16 + (i % 3) * 0.16, high = 0.95 + chance(i) * 0.45, at: Vec3 = [x + Math.cos(a) * out, high, 6 + Math.sin(a) * out]; return [rod(0.012, 0.014, high - 0.7, '#5f7d3f', { at: [at[0], (high + 0.7) / 2, at[2]] }, 5), i % 3 ? turned([[0, 0.02], [0.12, 0.045], [0.21, 0.09]], '#4d8a4a', { at: [at[0], high - 0.03, at[2]], turn: [0.25 * Math.sin(a), 0, 0.25 * Math.cos(a)], surface: 'leaves' }, 14) : ball(0.075, '#e79ab0', { at: [at[0], high + 0.05, at[2]], scale: [1, 1.35, 1] }, 9)] }).flat()]),
], { at: TEMPLE })

export const SCENERY: Part[] = [
  part('landing', true, 300, () => [...plain(([x, , z]) => z > 98 && z < 160 && x < 60), ...bench(BENCHES[0]!.at), ...bench(BENCHES[1]!.at), ...floats.flatMap((x) => [-1, 1].flatMap((side) => [rod(0.1, 0.12, 3.4, '#5d4a38', { at: [x + side * 1.35, -0.4, 100], surface: 'bark' }, 8), rod(0.1, 0.12, 3.4, '#5d4a38', { at: [x + side * 1.35, -0.4, 106], surface: 'bark' }, 8)])), ...railing([-31, FLAT + 0.05, 111], [-26, FLAT + 0.05, 111], STONE), ...railing([10, FLAT + 0.05, 111], [15, FLAT + 0.05, 111], STONE)]),
  part('eating house', true, 220, eatingHouse), part('tickets', true, 280, () => move(hall(10, 5.6, { base: 0.35, bays: 3, porch: 1.4, high: 3, roof: 2.6, tile: '#a5553f' }), { at: TICKETS, turn: [0, Math.PI, 0] })),
  part('stall', true, 200, () => stall(STALL, '#2e7d6b', 'fruit')), part('lamps', true, 220, () => POSTS.flatMap(lampPost)), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))),
  part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))),
  part('temple', false, 320, () => [...temple(), ...plain(([, , z]) => z < -120), ...steps(FLIGHTS[0]!.points, FLIGHTS[0]!.wide, STONE)]),
  part('pavilion', false, 320, () => [...move(twoRoofs(5.8), { at: ISLET }), ...FLIGHTS.slice(1).flatMap(({ points, wide }) => steps(points, wide, STONE)), ...plain(([x, , z]) => x > 80 && z > -60 && z < 0), ...railing([ISLET[0] - 0.4, 0.7, ISLET[2] + 9], [ISLET[0] - 0.4, 0.7, ISLET[2] + 14.6], WOOD)]),
  part('path', true, 260, () => PATHS.map((points) => ribbon(dense(points, 3), 3, '#a08f70', 'paving', 0.06, height))),
  part('climb', true, 210, () => steps(CLIMB, 2.5, STONE, { rail: '#8d8576' })), part('summit', true, 420, () => [...move(dragon(), { at: [PEAK[0] + 2.2, PEAK[1], PEAK[2] + 0.4], turn: [0, 0.5, 0] }), ...move(bench([0, 0, 0]), { at: BENCHES[2]!.at, turn: [0, BENCHES[2]!.yaw, 0] }), ...range(7, (i) => { const a = -0.72 + i * 0.42, at = (angle: number): Vec3 => [PEAK[0] - Math.cos(angle) * 5.2, PEAK[1], PEAK[2] - Math.sin(angle) * 5.2]; return railing(at(a), at(a + 0.42), '#8d8576', 2) }).flat()]),
  part('caves', true, 60, () => TUNNELS.flatMap((tunnel) => coursesOf(tunnel).courses.filter((_, i) => i % 9 === 4).map(({ at: [x, z], side: [sx, sz], half, high }, i) => { const way = i % 2 ? 1 : -1; return ball(0.13, '#ffd9a0', { at: [x + sx * half * 0.8 * way, high * 0.42, z + sz * half * 0.8 * way], surface: 'lamp' }, 8) }))),
]

/** Boats at the floats, and others on their way. None of them crosses the way of the ferry. */
export const FLEET: Vessel[] = [
  ...range(9, (i): Vessel => ({ kind: 'boat', x: -36.5 + i * 7.3 + (i > 3 ? 1 : 0), z: 105.4, yaw: Math.PI / 2 + (chance(i) - 0.5) * 0.12, half: BOAT_HALF })).filter(({ x }) => floats.every((f) => Math.abs(f - x) > 2.6)),
  { kind: 'boat', x: -72, z: -98, yaw: 0, half: BOAT_HALF, crew: 1, round: { rx: 12, rz: 4.5, speed: 0.6, start: 0 } }, { kind: 'boat', x: 114, z: -40, yaw: 0, half: BOAT_HALF, crew: 2, round: { rx: 4.5, rz: 10, speed: -0.5, start: 2 } }, { kind: 'boat', x: 16, z: 104.6, yaw: 0.3, half: BOAT_HALF },
]

const free = (x: number, z: number, margin: number) => offShore(x, z) < -margin && onPath(x, z) > 2.4 && climbAt(x, z).away > 2.4 && !(Math.abs(x + 8) < 34 && z > 106 && z < 141) && !(Math.abs(x - TEMPLE[0]) < 14.5 && Math.abs(z - TEMPLE[2] - 6) < 18) && Math.hypot(x - PEAK[0], z - PEAK[2]) > 6.6 && !inField(x, z) && Math.hypot(x - TICKETS[0], z - TICKETS[2]) > 9 && Math.hypot(x - STALL[0], z - STALL[2]) > 4
const on = (x: number, z: number): Vec3 => [x, height(x, z) - 0.08, z]
const strew = (count: number, seed: number, scale: number, margin: number): PlantSpot[] => range(count, (i) => { const x = -180 + noise2(i * 12.98 + seed, seed * 7.1) * 360, z = -180 + noise2(i * 7.77 + seed * 3, i * 0.37 + 9) * 360; return { at: on(x, z), turn: i * 2.3, scale: scale * (0.7 + chance(i + seed) * 0.7) } }).filter(({ at: [x, , z] }) => free(x, z, margin))
export const TREES: PlantSpot[] = [[-44, 116], [-46, 134], [24, 124], [44, 121], [26, 142], [-14, 142], [58, 139], [80, 140], [TEMPLE[0] - 18, -144], [TEMPLE[0] + 18, -146], [TEMPLE[0] - 19, -157], [-30, 114.6]].map(([x, z], i) => ({ at: on(x!, z!), turn: i * 1.9, scale: 0.85 + chance(i) * 0.35 }))
export const FRANGIPANIS: PlantSpot[] = [[TEMPLE[0] - 9, TEMPLE[2] + 9], [TEMPLE[0] + 9.6, TEMPLE[2] + 7.4], [ISLET[0] - 5.4, ISLET[2] - 5], [ISLET[0] + 6, ISLET[2] - 3.4]].map(([x, z], i) => ({ at: [x!, i < 2 ? TEMPLE[1] : ISLET[1] - 0.1, z!], turn: i * 2.1, scale: 1.05 }))
export const BUSHES = strew(420, 1, 0.95, 2), FERNS = strew(520, 2, 0.9, 0.8)
export const WOOD_ON_HILL = scatter(520, 3, [76, 188], [40, 150], height, (y, x, z) => y > 4 && climbAt(x, z).away > 3.6 && Math.hypot(x - PEAK[0], z - PEAK[2]) > 11 && !(y > 44 && x < PEAK[0] && z < PEAK[2] + 8)).map((tree) => ({ ...tree, size: tree.size * 0.62 }))
export const FLATWOOD = scatter(420, 8, [-186, 186], [-186, 186], height, (y, x, z) => y < 8 && free(x, z, 7) && z < 110).map((tree) => ({ ...tree, size: tree.size * 0.8 }))
export const grass = (x: number, z: number) => offShore(x, z) < -1.4 && onPath(x, z) > 1.7 && climbAt(x, z).away > 1.5 && !(Math.abs(x + 8) < 30 && z > 106 && z < 126) && !(Math.abs(x + 12) < 33 && z >= 125 && z < 135) && !(Math.abs(x - TEMPLE[0]) < 13.5 && Math.abs(z - TEMPLE[2] - 5) < 10.5)
export const hammockAt = (x: number, z: number) => hammockBetween(TREES.map(({ at }) => at), x, z, height)

export const LAMPS: Lamp[] = [
  ...POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.05, z], power: 0.8, reach: 15 })), { at: [HOUSE[0], HOUSE[1] + 2.9, HOUSE[2]], power: 1.5, reach: 14 },
  ...TUNNELS.flatMap((tunnel) => coursesOf(tunnel).courses.filter((_, i) => i % 9 === 4).map(({ at: [x, z], side: [sx, sz], half }, i): Lamp => { const way = i % 2 ? 1 : -1; return { at: [x + sx * half * 0.75 * way, 1.6, z + sz * half * 0.75 * way], color: ['#ffb96a', '#ffd08a', '#ffab5c', '#c9dcff'][i % 4], power: 0.16, reach: 9 } })),
]
export const POOLS: Pool[] = [{ at: [HOUSE[0], HOUSE[1] + 2.8, HOUSE[2]], power: 34, reach: 20, color: '#ffb765' }, { at: [TEMPLE[0], TEMPLE[1] + 3.2, TEMPLE[2] + 2.6], power: 26, reach: 20, color: '#ffb765' }, { at: [ISLET[0], ISLET[1] + 3, ISLET[2]], power: 26, reach: 18, color: '#ffb765' }, { at: [QUAY.x, 4.6, 112], power: 24, reach: 24, color: '#ffd9a0' }]
export const GLINTS = POSTS.slice(0, 4).map(([x, y, z]) => ({ at: [x, y + 3, z] as Vec3 })).concat([{ at: [ISLET[0], 4.6, ISLET[2]] }, { at: [TEMPLE[0], 5, TEMPLE[2] + 12] }, { at: [TEMPLE[0] + 7, 5, TEMPLE[2] + 12] }])

const DAY = [6, 18.4] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 700), act: i % 2 ? 'breathe' : 'talk', hours: DAY } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [9, 20], meal } }
export const STANDERS: Stander[] = [
  ...group([-20, FLAT + 0.06, 121], 3, 3), ...group([8, FLAT + 0.06, 121.4], 2, 7), ...group([40, FLAT, 127.4], 3, 11), ...group([TEMPLE[0] + 6, TEMPLE[1] + 0.06, TEMPLE[2] + 9], 2, 14),
  { at: [19.6, FLAT, 117.94], yaw: 0, look: someone(702, 'woman'), act: 'look', hours: DAY }, { at: [20.4, FLAT, 117.94], yaw: 0, look: someone(707, 'man'), act: 'sit', hours: DAY },
  { at: [TEMPLE[0] - 1.2, TEMPLE[1] + 0.06, TEMPLE[2] + 4.9], yaw: 0, look: { ...someone(731, 'woman'), hat: false }, act: 'breathe', hours: DAY }, { at: [ISLET[0] - 2, ISLET[1] + 0.6, ISLET[2] + 2], yaw: 2.4, look: someone(735, 'man'), act: 'picture', hours: DAY },
  { at: [PEAK[0] - 4.2, PEAK[1], PEAK[2] + 1.8], yaw: 1.2, look: someone(741, 'man'), act: 'picture', hours: DAY }, { at: [PEAK[0] - 0.6, PEAK[1], PEAK[2] + 3.2], yaw: 0.6, look: someone(745, 'woman'), act: 'phone', hours: DAY },
  // Rowers who wait for guests
  { at: [-22.6, 0.7, 104], yaw: 0.3, look: { ...someone(781, 'woman'), hat: true }, act: 'crouch', hours: DAY }, { at: [6.4, 0.7, 105], yaw: -0.4, look: { ...someone(784, 'woman'), hat: true }, act: 'breathe', hours: DAY }, { at: [5.6, 0.7, 102], yaw: 2.6, look: { ...someone(788, 'woman'), hat: true }, act: 'talk', hours: DAY },
  guest(2, 1, 761, 'eat', 'com-chay'), guest(2, -1, 764, 'table', 'de-nui'), guest(3, 1, 768, 'eat', 'de-nui'), guest(4, -1, 771, 'eat', 'com-chay'),
]
export const WALKS: Walk[] = [
  { points: [[-30, FLAT + 0.06, 120], [12, FLAT + 0.06, 120], [44, FLAT, 128], [70, 2, 133], [87, 2.05, 134]], count: 9, seed: 820, hours: DAY, wide: 0.7 }, { points: CLIMB.slice(0, 9).map(([x, y, z]) => [x, y + 0.03, z]), count: 6, seed: 860, hours: [6, 17.6], wide: 0.4 },
  { points: [[-40, FLAT + 0.05, 128], [18, FLAT + 0.05, 128.4]], count: 4, seed: 890, hours: DAY },
]
export { WAY }

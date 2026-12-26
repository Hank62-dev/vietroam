import type { BufferGeometry } from 'three'
import { ball, box, capsule, cone, copies, frustum, loft, move, ring, rod, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { BAR, CAFE, CAFE_BAGS, CAFE_TABLES, COUNTER, ROOF_POSTS, SOFAS, STOOLS } from '../lib/venues'

const WOOD = '#7a4e33', PALE = '#b98a5a', DECK = '#a9794f', CANE = '#c79a5f', THATCH = '#b8935a', DARK = '#2c3238', STEEL = '#b9c1c5', CREAM = '#f1e8d4', BULB = '#ffd08a', PINK = '#ff4fb0', CYAN = '#38c8ff', GREEN = '#3f7a45'

/** Planks between two boards, laid across. */
const deck = (wide: number, deep: number, thick: number) => [box(wide, thick, deep, DECK, { at: [0, -thick / 2, 0], surface: 'planks' }), ...[-1, 1].flatMap((side) => [box(wide + 0.12, 0.2, 0.1, WOOD, { at: [0, -0.12, (side * deep) / 2] }), box(0.1, 0.2, deep, WOOD, { at: [(side * wide) / 2, -0.12, 0] })])]

/** Small bulbs on a wire that sags between two hooks. */
function bulbs([ax, ay, az]: Vec3, [bx, by, bz]: Vec3, color = BULB): BufferGeometry[] {
  const count = Math.max(Math.round(Math.hypot(bx - ax, bz - az) / 0.62), 2), at = (i: number): Vec3 => { const share = i / count; return [ax + (bx - ax) * share, ay + (by - ay) * share - Math.sin(share * Math.PI) * 0.42, az + (bz - az) * share] }
  const wire = (y: number, z: number) => Array.from({ length: count + 1 }, (_, i): Vec3[] => { const [x, h, d] = at(i); return [[x, h + y, d - z], [x, h - y, d + z]] })
  return [loft(wire(0.012, 0), DARK), loft(wire(-0.012, 0), DARK), ...Array.from({ length: count - 1 }, (_, i) => { const [x, y, z] = at(i + 1); return ball(0.055, color, { at: [x, y - 0.06, z], scale: [1, 1.25, 1], surface: 'lamp' }, 6) })]
}

const cup = (x: number, y: number, z: number, drink: string) => [rod(0.042, 0.034, 0.13, drink, { at: [x, y + 0.065, z] }, 8), rod(0.006, 0.006, 0.18, CREAM, { at: [x + 0.012, y + 0.12, z], turn: [0, 0, -0.18] }, 4)]
const candle = (x: number, y: number, z: number) => [rod(0.05, 0.045, 0.07, '#ffb45e', { at: [x, y + 0.035, z], surface: 'lamp' }, 8)]

/** Chair of woven cane with a round back. It looks towards -z. */
const chair = () => [
  turned([[0.02, 0.4], [0.25, 0.41], [0.27, 0.45], [0.02, 0.46]], CANE, { surface: 'planks' }, 12), soft(0.42, 0.06, 0.4, CREAM, { at: [0, 0.47, 0] }),
  loft([0.44, 0.62, 0.84].map((y, i) => Array.from({ length: 9 }, (_, k): Vec3 => { const angle = (k / 8) * Math.PI, r = 0.27 + i * 0.02; return [Math.cos(angle) * r, y - (i === 2 ? Math.abs(Math.cos(angle)) * 0.16 : 0), Math.sin(angle) * r] }).reverse()), CANE, { surface: 'planks' }),
  loft([0.44, 0.62, 0.84].map((y, i) => Array.from({ length: 9 }, (_, k): Vec3 => { const angle = (k / 8) * Math.PI, r = 0.25 + i * 0.02; return [Math.cos(angle) * r, y - (i === 2 ? Math.abs(Math.cos(angle)) * 0.16 : 0), Math.sin(angle) * r] })), CANE, { surface: 'planks' }),
  ...[-1, 1].flatMap((side) => [-0.17, 0.17].map((z) => rod(0.018, 0.014, 0.42, WOOD, { at: [side * 0.19, 0.21, z], turn: [0, 0, side * 0.08] }, 6))),
]
const roundTable = () => [rod(0.34, 0.34, 0.035, PALE, { at: [0, 0.73, 0], surface: 'planks' }, 18), rod(0.025, 0.025, 0.7, DARK, { at: [0, 0.36, 0] }, 6), rod(0.22, 0.24, 0.02, DARK, { at: [0, 0.01, 0] }, 14), ...cup(-0.13, 0.75, 0.05, '#6b4128'), ...cup(0.14, 0.75, -0.06, '#c98f5a'), ...candle(0.02, 0.75, 0.16)]
const sunshade = () => [rod(0.028, 0.028, 2.5, PALE, { at: [0, 1.25, 0] }, 6), cone(1.35, 0.5, CREAM, { at: [0, 2.55, 0], fade: '#fffaf0' }, 10), rod(1.35, 1.35, 0.12, CREAM, { at: [0, 2.25, 0] }, 10)]
const beanBag = (color: string) => [ball(0.46, color, { at: [0, 0.24, 0.04], scale: [1, 0.55, 1.05] }, 14), ball(0.38, color, { at: [0, 0.48, 0.32], scale: [1, 0.85, 0.5], turn: [-0.35, 0, 0] }, 12)]
const pot = (x: number, y: number, z: number, size = 1): BufferGeometry[] => [rod(0.2 * size, 0.15 * size, 0.36 * size, '#d8d1c2', { at: [x, y + 0.18 * size, z] }, 12), ...Array.from({ length: 11 }, (_, i) => { const angle = i * 2.4, out = 0.3 + (i % 3) * 0.12; return ball(0.2 * size, i % 2 ? GREEN : '#5c8f4a', { at: [x + Math.cos(angle) * out * size, y + (0.62 + (i % 4) * 0.17) * size, z + Math.sin(angle) * out * size], scale: [1.5, 0.12, 0.5], turn: [0, -angle, 0.6 - (i % 3) * 0.2] }, 7) })]
const pendant = (x: number, y: number, z: number, color = BULB) => [rod(0.008, 0.008, 0.7, DARK, { at: [x, y + 0.5, z] }, 4), cone(0.24, 0.2, CANE, { at: [x, y + 0.14, z], surface: 'planks' }, 12), ball(0.085, color, { at: [x, y, z], surface: 'lamp' }, 8)]

/** Roof of palm leaves in two layers, with a frayed edge. */
function thatch(wide: number, deep: number, y: number, high: number): BufferGeometry[] {
  const fringe = (w: number, d: number, at: number) => [-1, 1].flatMap((side) => [...Array.from({ length: Math.round(w / 0.42) }, (_, i) => box(0.4, 0.34 + 0.12 * Math.sin(i * 7.3), 0.05, i % 3 ? THATCH : '#9c7a47', { at: [-w / 2 + 0.21 + i * 0.42, at - 0.1, (side * d) / 2], turn: [side * 0.25, 0, 0.05 * Math.sin(i * 5)] })), ...Array.from({ length: Math.round(d / 0.42) }, (_, i) => box(0.05, 0.34 + 0.12 * Math.sin(i * 5.1), 0.4, i % 3 ? THATCH : '#9c7a47', { at: [(side * w) / 2, at - 0.1, -d / 2 + 0.21 + i * 0.42], turn: [0, 0, -side * 0.25] }))])
  return [
    frustum(wide, deep, wide * 0.5, deep * 0.36, high * 0.62, THATCH, { at: [0, y, 0], surface: 'planks' }), frustum(wide * 0.62, deep * 0.5, wide * 0.3, 0.2, high * 0.5, '#c6a166', { at: [0, y + high * 0.52, 0], surface: 'planks' }),
    ...fringe(wide, deep, y + 0.05), ...fringe(wide * 0.62, deep * 0.5, y + high * 0.55), box(wide - 0.2, 0.06, deep - 0.2, WOOD, { at: [0, y + 0.02, 0], surface: 'planks' }),
  ]
}
const BOTTLES = ['#2f7a4a', '#c98a2b', '#e9e3cf', '#7a2f2a', '#3a6f9a', '#d8c27a']
/** Shelves of bottles in front of a lit wall. */
const shelf = (wide: number, glow: string, rows = 3): BufferGeometry[] => [
  box(wide, rows * 0.46 + 0.1, 0.06, glow, { at: [0, 1.05 + (rows * 0.46) / 2, 0.12], surface: 'lamp' }),
  ...Array.from({ length: rows }, (_, row) => [box(wide, 0.035, 0.3, WOOD, { at: [0, 1.05 + row * 0.46, 0] }), ...Array.from({ length: Math.round(wide / 0.17) }, (_, i) => { const x = -wide / 2 + 0.1 + i * 0.17, high = 0.2 + 0.07 * Math.abs(Math.sin(i * 3.1 + row)), color = BOTTLES[(i * 5 + row * 2) % BOTTLES.length]!; return [rod(0.036, 0.038, high, color, { at: [x, 1.07 + row * 0.46 + high / 2, -0.03] }, 6), rod(0.012, 0.018, 0.1, color, { at: [x, 1.07 + row * 0.46 + high + 0.05, -0.03] }, 5)] }).flat()]).flat(),
]

/** A café on a wooden deck above the sand. */
export function cafe(): BufferGeometry[] {
  const poles: Vec3[] = [[-8.8, 3.5, -5.8], [-3, 3.5, -5.8], [3, 3.5, -5.8], [8.8, 3.5, -5.8], [-8.8, 3.5, 5.8], [-3, 3.5, 5.8]], [a, b, c, d, e, f] = poles as [Vec3, Vec3, Vec3, Vec3, Vec3, Vec3], roof: Vec3 = [0.9, 3.3, 5], seaward: Vec3 = [0.9, 3.2, -0.6]
  return move([
    ...deck(CAFE.wide, CAFE.deep, 1.1), ...[0, 1, 2].map((i) => box(3.4, 0.1, 0.42, DECK, { at: [0.4, -0.25 - i * 0.22, -CAFE.deep / 2 - 0.2 - i * 0.4], surface: 'planks' })),
    // The hut: posts, roof, counter with the machine, and shelves
    ...[[1.4, -0.2], [8.6, -0.2], [1.4, 5], [8.6, 5]].map(([x, z]) => rod(0.1, 0.12, 3, PALE, { at: [x!, 1.5, z!] }, 8)), ...move(thatch(9.2, 7.4, 0, 1.9), { at: [5, 3, 2.4] }),
    box(6, 1.06, 0.7, CANE, { at: [5, 0.53, 1.1], surface: 'planks' }), box(6.2, 0.07, 0.86, WOOD, { at: [5, 1.1, 1.1] }), box(0.66, 1.06, 1.5, CANE, { at: [2.4, 0.53, 2.2], surface: 'planks' }), box(0.8, 0.07, 1.6, WOOD, { at: [2.4, 1.1, 2.2] }),
    // The back wall towards the promenade: dark boards, two windows with a warm light behind them, benches of flowers
    box(6.6, 2.3, 0.12, WOOD, { at: [5, 1.15, 4.75], surface: 'planks' }), ...[3.2, 6.8].flatMap((x) => [box(1.9, 1, 0.04, '#ffcf8a', { at: [x, 1.5, 4.84], surface: 'lamp' }), ...[-0.95, 0, 0.95].map((side) => box(0.07, 1.1, 0.06, CREAM, { at: [x + side, 1.5, 4.87] })), ...[-0.52, 0.02, 0.52].map((up) => box(1.96, 0.06, 0.06, CREAM, { at: [x, 1.5 + up, 4.87] })), box(2, 0.3, 0.32, CANE, { at: [x, 0.78, 5], surface: 'planks' }), ...Array.from({ length: 12 }, (_, i) => ball(0.13, i % 3 ? GREEN : '#e0559a', { at: [x - 0.88 + i * 0.16, 0.98 + (i % 2) * 0.05, 5 + (i % 3) * 0.04] }, 6))]),
    ...[2.1, 5, 7.9].flatMap((x) => pendant(x, 2.45, 5.55)), ...move(shelf(5.6, '#ffcf8a', 3), { at: [5, 0, 4.45] }),
    box(0.85, 0.42, 0.5, STEEL, { at: [6.4, 1.35, 1.15] }), box(0.8, 0.05, 0.44, DARK, { at: [6.4, 1.58, 1.15] }), ...[-0.2, 0.2].map((x) => rod(0.035, 0.035, 0.1, DARK, { at: [6.4 + x, 1.22, 0.86] }, 8)), ...[0, 1, 2].map((i) => rod(0.05, 0.04, 0.07, CREAM, { at: [6.15 + i * 0.13, 1.64, 1.15] }, 8)), turned([[0.02, 0], [0.1, 0], [0.11, 0.2], [0.17, 0.24], [0.13, 0.42], [0.02, 0.42]], '#5b3a26', { at: [7.35, 1.13, 1.2] }, 12),
    ...[3, 3.3, 3.6].flatMap((x, i) => cup(x, 1.13, 0.95, ['#6b4128', '#c98f5a', '#d9a05e'][i]!)), ball(0.3, '#7fae4e', { at: [4.4, 1.28, 1.25], scale: [1, 0.55, 0.7] }, 10), ...[0, 1, 2].map((i) => ball(0.12, '#6d9c4a', { at: [4.2 + i * 0.2, 1.24, 1.1] }, 8)),
    // Menu on a board of slate
    box(0.9, 1.25, 0.05, WOOD, { at: [0.4, 0.75, 2.4] }), box(0.78, 1.1, 0.08, DARK, { at: [0.4, 0.77, 2.4] }), ...[-0.38, 0.38].map((x) => box(0.05, 1.4, 0.05, WOOD, { at: [0.4 + x, 0.66, 2.16], turn: [0.3, 0, 0] })),
    ...[3.2, 5, 6.8].flatMap((x) => pendant(x, 2.3, 0.7)),
    ...CAFE_TABLES.flatMap(({ x, z, turn }, i) => move([...roundTable(), ...[-1, 1].flatMap((side) => move(chair(), { at: [side * 0.62, 0, 0], turn: [0, side * -Math.PI / 2 + Math.PI, 0] })), ...(i < 4 ? move(sunshade(), { at: [0, 0, 0] }) : [])], { at: [x, 0, z], turn: [0, turn, 0] })),
    ...CAFE_BAGS.flatMap((x, i) => move(beanBag(['#e07a4f', '#2f8f95', '#e0b04a', '#d8d3c4'][i]!), { at: [x, 0, -4.7] })), ...[-7, -2.4].flatMap((x) => [rod(0.27, 0.27, 0.05, PALE, { at: [x, 0.38, -4.9], surface: 'planks' }, 14), rod(0.14, 0.2, 0.36, CANE, { at: [x, 0.18, -4.9] }, 10), ...candle(x + 0.08, 0.41, -4.8), ...cup(x - 0.1, 0.41, -4.95, '#c98f5a')]),
    ...poles.flatMap(([x, y, z]) => [rod(0.04, 0.05, y, PALE, { at: [x, y / 2, z] }, 6)]),
    ...bulbs(a, b), ...bulbs(b, c), ...bulbs(c, d), ...bulbs(a, e), ...bulbs(e, f), ...bulbs(f, roof), ...bulbs(b, f), ...bulbs(a, f), ...bulbs(b, e), ...bulbs(b, seaward), ...bulbs(c, seaward), ...bulbs(d, [8.9, 3.2, -0.6]),
    ...pot(-8.4, 0, 5.3, 1.3), ...pot(-0.4, 0, 5.4, 1.15), ...pot(8.4, 0, -5.4, 1.2), ...pot(3.4, 0, -5.5), ...pot(-2.4, 0, 5.4, 0.9), box(3.6, 0.72, 0.12, WOOD, { at: [5, 3.55, 6.35] }),
  ], { at: CAFE.at })
}

const stool = (glow: string) => [rod(0.19, 0.17, 0.09, '#d9604a', { at: [0, 0.76, 0] }, 14), rod(0.025, 0.025, 0.72, STEEL, { at: [0, 0.37, 0] }, 6), ring(0.15, 0.012, STEEL, { at: [0, 0.3, 0], turn: [Math.PI / 2, 0, 0] }, 14), rod(0.2, 0.21, 0.025, glow, { at: [0, 0.015, 0], surface: 'lamp' }, 14)]
/** Low sofa of cane with thick cushions. It looks towards -z. */
const sofa = (cushion: string) => [box(2, 0.28, 0.8, WOOD, { at: [0, 0.16, 0.05], surface: 'planks' }), ...[-0.5, 0.5].flatMap((x) => [soft(0.96, 0.18, 0.74, CREAM, { at: [x, 0.37, 0.02] }), soft(0.92, 0.42, 0.18, CREAM, { at: [x, 0.62, 0.4], turn: [0.2, 0, 0] })]), box(2, 0.5, 0.08, WOOD, { at: [0, 0.5, 0.5], turn: [0.15, 0, 0], surface: 'planks' }), soft(0.4, 0.38, 0.14, cushion, { at: [-0.72, 0.6, 0.25], turn: [0.3, 0.3, 0] }), box(1.96, 0.03, 0.03, PINK, { at: [0, 0.03, -0.35], surface: 'lamp' })]
const lowTable = (drink: string) => [rod(0.32, 0.32, 0.04, PALE, { at: [0, 0.4, 0], surface: 'planks' }, 16), rod(0.2, 0.28, 0.38, CANE, { at: [0, 0.19, 0], surface: 'planks' }, 12), ...candle(0, 0.42, 0.05), ...cup(-0.14, 0.42, -0.08, drink), ...cup(0.15, 0.42, -0.04, '#e8d36a')]

/** Posts under the water, a floor, and rails with light along them. */
function walkway(wide: number, long: number, glow: string, open = false): BufferGeometry[] {
  const count = Math.round(long / 3.4)
  return [
    ...deck(wide, long, 0.16), ...[-1, 1].map((side) => box(0.16, 0.28, long, WOOD, { at: [side * wide * 0.36, -0.28, 0] })),
    ...[-1, 1].flatMap((side) => [...Array.from({ length: count + 1 }, (_, i) => { const z = -long / 2 + (i * long) / count; return [rod(0.13, 0.15, 7, '#6b4a35', { at: [side * (wide / 2 - 0.1), -3.45, z] }, 7), ...(open && i === count ? [] : [box(0.09, 1.02, 0.09, WOOD, { at: [side * (wide / 2 - 0.02), 0.5, z] })])] }).flat(),
      box(0.12, 0.06, open ? long - 3 : long, PALE, { at: [side * (wide / 2 - 0.02), 1.02, open ? -1.5 : 0] }), ...[0.42, 0.72].map((y) => rod(0.012, 0.012, open ? long - 3 : long, STEEL, { at: [side * (wide / 2 - 0.02), y, open ? -1.5 : 0], turn: [Math.PI / 2, 0, 0] }, 4)), box(0.03, 0.03, open ? long - 3 : long, glow, { at: [side * (wide / 2 - 0.09), 0.03, open ? -1.5 : 0], surface: 'lamp' })]),
  ]
}

/** The bar over the water, and the pier that leads there. */
export function bar(): BufferGeometry[] {
  const { pier } = BAR, end = BAR.deep / 2, long = pier.from - BAR.at[2] - end, W = BAR.wide / 2, middle = end + long / 2, high = 3.1
  const corners: Vec3[] = [[-W + 0.2, high, -end + 0.2], [W - 0.2, high, -end + 0.2], [-W + 0.2, high, end - 0.2], [W - 0.2, high, end - 0.2]], eaves: Vec3[] = [[-4.8, 3.2, -3.6], [4.8, 3.2, -3.6], [-4.8, 3.2, 3.6], [4.8, 3.2, 3.6]]
  const lights = Array.from({ length: 6 }, (_, i): Vec3 => [i % 2 ? -1.5 : 1.5, 2.6, end + 2 + (i * (long - 6)) / 5])
  const rail = (x: number, z: number, length: number, along: boolean) => { const turn: Vec3 = [0, along ? 0 : Math.PI / 2, 0], posts = Math.max(Math.round(length / 1.9), 1); return move([box(length, 0.06, 0.12, PALE, { at: [0, 1.02, 0] }), ...[0.42, 0.72].map((y) => rod(0.012, 0.012, length, STEEL, { at: [0, y, 0], turn: [0, 0, Math.PI / 2] }, 4)), ...Array.from({ length: posts + 1 }, (_, i) => box(0.09, 1.02, 0.09, WOOD, { at: [-length / 2 + (i * length) / posts, 0.5, 0] })), box(length, 0.03, 0.03, along ? CYAN : PINK, { at: [0, 0.03, 0.07], surface: 'lamp' })], { at: [x, 0, z], turn }) }
  return move([
    ...move(walkway(pier.wide, long, BULB, true), { at: [0, 0, middle] }), ...lights.flatMap(([x, y, z]) => [rod(0.035, 0.05, y, WOOD, { at: [x, y / 2, z] }, 6)]), ...lights.slice(1).flatMap((to, i) => bulbs(lights[i]!, to)),
    ...deck(BAR.wide, BAR.deep, 0.18), ...[-W + 0.5, -W / 3, W / 3, W - 0.5].flatMap((x) => [-end + 0.5, 0, end - 0.5].map((z) => rod(0.18, 0.2, 7.4, '#6b4a35', { at: [x, -3.8, z] }, 8))), ...[-5, 0, 5].map((z) => box(BAR.wide - 0.4, 0.3, 0.2, WOOD, { at: [0, -0.32, z] })),
    ...[-1, 1].flatMap((side) => [...rail(side * W, 0, BAR.deep, false), ...rail(side * (W / 2 + pier.wide / 4), end, W - pier.wide / 2, true), ...rail(side * (W / 2 + 0.6), -end, W - 1.2, true)]),
    // Steps into the sea
    ...Array.from({ length: 11 }, (_, i) => box(1.8, 0.06, 0.36, DECK, { at: [0, -0.45 - i * 0.29, -end - 0.2 - i * 0.33], surface: 'planks' })), ...[-1, 1].map((side) => box(0.08, 0.2, 4.7, WOOD, { at: [side * 0.92, -1.95, -end - 1.75], turn: [-0.72, 0, 0] })),
    // The counter, lit from below, with bottles in the middle and a roof over all of it
    ...[-1, 1].flatMap((side) => [box(COUNTER.wide, COUNTER.high - 0.08, 0.55, CANE, { at: [0, COUNTER.high / 2, side * (COUNTER.deep / 2 - 0.3)], surface: 'planks' }), box(0.55, COUNTER.high - 0.08, COUNTER.deep - 0.6, CANE, { at: [side * (COUNTER.wide / 2 - 0.3), COUNTER.high / 2, 0], surface: 'planks' }), box(COUNTER.wide + 0.3, 0.07, 0.85, WOOD, { at: [0, COUNTER.high, side * (COUNTER.deep / 2 - 0.22)] }), box(0.85, 0.07, COUNTER.deep - 0.4, WOOD, { at: [side * (COUNTER.wide / 2 - 0.22), COUNTER.high, 0] }),
      box(COUNTER.wide, 0.05, 0.05, side > 0 ? CYAN : PINK, { at: [0, COUNTER.high - 0.12, side * (COUNTER.deep / 2 + 0.02)], surface: 'lamp' }), box(0.05, 0.05, COUNTER.deep, side > 0 ? PINK : CYAN, { at: [side * (COUNTER.wide / 2 + 0.02), COUNTER.high - 0.12, 0], surface: 'lamp' }), box(COUNTER.wide, 0.05, 0.05, side > 0 ? CYAN : PINK, { at: [0, 0.04, side * (COUNTER.deep / 2 + 0.02)], surface: 'lamp' })]),
    ...move(shelf(3.2, '#ff9d5c', 3), { at: [0, 0, -0.12] }), ...move(shelf(3.2, '#5fb8ff', 3), { at: [0, 0, 0.135], turn: [0, Math.PI, 0] }), box(3.5, 1.05, 0.6, WOOD, { at: [0, 0.52, 0], surface: 'planks' }), box(3.5, 0.08, 0.7, WOOD, { at: [0, 2.48, 0] }),
    ...[-1.9, -0.6, 0.9, 2.1].flatMap((x, i) => cup(x, COUNTER.high + 0.035, -1.85, ['#ff7a5c', '#6bd0a8', '#e8d36a', '#ff9ac0'][i]!)), ...[-1.5, 0.3, 1.8].flatMap((x, i) => cup(x, COUNTER.high + 0.035, 1.8, ['#6bd0a8', '#ff7a5c', '#e8d36a'][i]!)), ...[0, 1, 2].map((i) => ball(0.13, '#6d9c4a', { at: [2.5 + i * 0.05, COUNTER.high + 0.16, 1.6 - i * 0.27] }, 9)),
    ...ROOF_POSTS.map(([x, z]) => rod(0.11, 0.13, 3, PALE, { at: [x, 1.5, z] }, 8)), ...move(thatch(11, 8.6, 0, 2.7), { at: [0, 3, 0] }), ...[-2.6, -0.9, 0.9, 2.6].flatMap((x) => [...pendant(x, 2.35, -1.9), ...pendant(x, 2.35, 1.9, '#ffb0d8')]),
    ...STOOLS.flatMap(([x, z], i) => move(stool(i % 2 ? CYAN : PINK), { at: [x, 0, z] })),
    ...SOFAS.flatMap(({ x, z, yaw }, i) => [...move(sofa(['#e07a4f', '#2f8f95', '#c94f7c', '#e0b04a'][i % 4]!), { at: [x, 0, z], turn: [0, yaw, 0] }), ...move(lowTable(['#ff7a5c', '#6bd0a8', '#ff9ac0'][i % 3]!), { at: [x - Math.sin(yaw) * 1, 0, z - Math.cos(yaw) * 1] })]),
    // The desk of the music, with loudspeakers and a wall of light
    box(1.8, 1.1, 0.7, DARK, { at: [6.6, 0.55, 5] }), box(1.7, 0.7, 0.03, '#8a5cff', { at: [6.6, 0.6, 4.63], surface: 'lamp' }), ...[-0.5, 0.5].map((x) => rod(0.2, 0.2, 0.05, STEEL, { at: [6.6 + x, 1.14, 5] }, 16)), box(0.3, 0.06, 0.4, STEEL, { at: [6.6, 1.13, 5] }), ...[-1.45, 1.45].flatMap((x) => [box(0.5, 1.3, 0.45, DARK, { at: [6.6 + x, 0.65, 5.2] }), ...[0.4, 0.95].map((y) => rod(0.17, 0.17, 0.02, '#4a5157', { at: [6.6 + x, y, 4.96], turn: [Math.PI / 2, 0, 0] }, 14))]),
    ...corners.flatMap(([x, y, z]) => [rod(0.045, 0.055, y, WOOD, { at: [x, y / 2, z] }, 6)]), ...corners.flatMap((from, i) => bulbs(from, eaves[i]!)), ...bulbs(corners[0]!, corners[1]!), ...bulbs(corners[0]!, corners[2]!), ...bulbs(corners[1]!, corners[3]!), ...bulbs(corners[2]!, [-1.5, 2.6, end + 0.1]), ...bulbs(corners[3]!, [1.5, 2.6, end + 0.1]),
    ...pot(-9.2, 0, 6.6, 1.2), ...pot(2.6, 0, 6.7, 1.1), ...pot(-2.6, 0, 6.7, 1.1), ...pot(9.3, 0, -6.7), ...pot(-9.3, 0, -6.7), ...copies([capsule(0.13, 0.12, '#ffb45e', { at: [0, 1.62, 0], surface: 'lamp' }), rod(0.035, 0.05, 1.5, PALE, { at: [0, 0.75, 0] }, 6)], [[-9.4, 3.6], [9.4, 3.2], [-9.4, -2.4], [9.4, -2.4]].map(([x, z]) => ({ at: [x!, 0, z!] as Vec3 }))),
  ], { at: BAR.at })
}

/** From far away: floors, roofs and lights. */
export const cafeFar = () => move([box(CAFE.wide, 1.1, CAFE.deep, DECK, { at: [0, -0.55, 0] }), frustum(9.2, 7.4, 3, 0.4, 2, THATCH, { at: [5, 3, 2.4] }), box(5.6, 1.4, 0.1, '#ffcf8a', { at: [5, 1.8, 4.4], surface: 'lamp' }), ...[-6, -2].flatMap((x) => [cone(1.35, 0.5, CREAM, { at: [x, 2.5, 1.5] }, 6)]), box(17, 0.06, 0.06, BULB, { at: [0, 3.2, -5.8], surface: 'lamp' })], { at: CAFE.at })
export const barFar = () => { const long = BAR.pier.from - BAR.at[2] - BAR.deep / 2; return move([box(BAR.wide, 0.3, BAR.deep, DECK, { at: [0, -0.15, 0] }), box(BAR.pier.wide, 0.25, long, DECK, { at: [0, -0.13, BAR.deep / 2 + long / 2] }), frustum(11, 8.6, 3, 0.4, 2.8, THATCH, { at: [0, 3, 0] }), box(3.2, 1.3, 0.3, '#ff9d5c', { at: [0, 1.7, 0], surface: 'lamp' }), ...[-1, 1].flatMap((side) => [box(BAR.wide, 0.08, 0.08, side > 0 ? CYAN : PINK, { at: [0, 0.6, (side * BAR.deep) / 2], surface: 'lamp' }), box(0.08, 0.06, long, BULB, { at: [side * 1.5, 1.6, BAR.deep / 2 + long / 2], surface: 'lamp' })]), ...[-9, -3, 3, 9].flatMap((x) => [-6, 6].map((z) => rod(0.18, 0.2, 6, '#6b4a35', { at: [x, -3, z] }, 5)))], { at: BAR.at }) }

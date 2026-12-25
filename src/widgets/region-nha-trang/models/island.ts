import type { BufferGeometry } from 'three'
import { ball, box, frustum, loft, move, ring, rod, slab, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { RISE, SILL } from '../lib/gardens'
import { COLONNADE, DOMES, POOL, poolEdge, WINGS, WING_DEEP } from '../lib/park'

import { gardenFrame } from './gardens'

const WHITE = '#f1eee6', STEEL = '#dfe4e6', ORANGE = '#d9532c', CABIN = ['#2f6fa3', '#2c8f7e', '#e0a93a', '#c8402f', '#345b86', '#e8e4d8']
const LAMP_LINE = '#ffe2b0'
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
export const WHEEL = { radius: 36, cabins: 36 }

/** The turning part of the sky wheel, around its axle at the origin. */
export function wheelRim(): BufferGeometry[] {
  const { radius, cabins } = WHEEL, parts = [rod(1.3, 1.3, 5.6, ORANGE, { turn: [Math.PI / 2, 0, 0] }, 16), rod(2.3, 2.3, 0.5, '#b8431f', { turn: [Math.PI / 2, 0, 0], at: [0, 0, 2.6] }, 18)]
  // The inner rim changes its colour every sixth of a turn.
  for (const side of [-1.6, 1.6]) parts.push(ring(radius, 0.24, STEEL, { at: [0, 0, side] }, 72), ...range(6, (i) => ring(radius - 3.4, 0.24, i % 2 ? '#e8b93c' : '#cf3f34', { at: [0, 0, side], turn: [0, 0, (i * Math.PI) / 3] }, 12, Math.PI / 3)), ring(radius * 0.45, 0.14, STEEL, { at: [0, 0, side] }, 40))
  for (let i = 0; i < cabins; i++) {
    const angle = (i / cabins) * Math.PI * 2, next = ((i + 1) / cabins) * Math.PI * 2, at = (r: number, z = 0, a = angle): Vec3 => [Math.cos(a) * r, Math.sin(a) * r, z]
    if (i % 2 === 0) for (const side of [-1.6, 1.6]) parts.push(box(radius - 4, 0.11, 0.11, i % 6 ? STEEL : '#e8b93c', { at: [Math.cos(angle) * (radius / 2 - 0.6), Math.sin(angle) * (radius / 2 - 0.6), side * 0.9], turn: [0, side * 0.012, angle] }))
    for (const side of [-1.6, 1.6]) { const a = at(radius, side), b = at(radius - 3.4, side, next); parts.push(box(3.4, 0.12, 0.12, STEEL, { at: at(radius - 1.7, side), turn: [0, 0, angle] }), box(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.09, 0.09, STEEL, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, side], turn: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])] })) }
    parts.push(box(0.14, 0.14, 3.2, STEEL, { at: at(radius) }), box(0.12, 0.12, 3.2, STEEL, { at: at(radius - 3.4) }), ball(0.26, i % 2 ? '#ffd27a' : '#9fdcff', { at: at(radius, 1.9), surface: 'lamp' }, 6), ball(0.22, '#ff9f7a', { at: at(radius - 3.4, 1.9), surface: 'lamp' }, 6))
  }
  return parts
}
/** Height of the floor of a cabin under the hinge it hangs from. */
export const CABIN_DROP = 3.05
/** One cabin of the wheel, hanging from the origin: a round car with a bench at the back, seen from the town. Its panes are another mesh. */
export const wheelCabin = (): BufferGeometry[] => [
  // Outside: belly, belt and roof; inside the same turned around
  turned([[0, -3.42], [0.7, -3.36], [1.12, -3.1], [1.24, -2.7], [1.22, -2.28]], '#ffffff', {}, 24), turned([[1.17, -2.28], [1.17, -2.7], [1.08, -3.02]], '#d9d4c8', {}, 24), turned([[1.17, -2.28], [1.24, -2.28]], '#e8e4da', {}, 24),
  turned([[1.24, -1.08], [1.25, -0.98], [1.0, -0.62], [0.5, -0.42], [0.05, -0.38]], '#ffffff', {}, 24), turned([[0.05, -0.5], [0.9, -0.72], [1.18, -1.02], [1.24, -1.08]], '#efeade', {}, 24), rod(1.12, 1.12, 0.05, '#7d6a58', { at: [0, -CABIN_DROP - 0.025, 0], surface: 'planks' }, 24),
  ...range(8, (i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return rod(0.028, 0.028, 1.22, '#d7dcde', { at: [Math.sin(a) * 1.2, -1.68, Math.cos(a) * 1.2] }, 6) }),
  soft(1.7, 0.1, 0.5, '#a5432f', { at: [0, -2.58, -0.72] }), soft(1.5, 0.5, 0.09, '#a5432f', { at: [0, -2.25, -0.97], turn: [-0.12, 0, 0] }), box(1.4, 0.4, 0.05, '#c9c2b4', { at: [0, -2.83, -0.52] }), ring(0.24, 0.016, '#c9ced0', { at: [0, -2.2, 0.25], turn: [Math.PI / 2, 0, 0] }, 18), rod(0.025, 0.04, 0.85, '#c9ced0', { at: [0, -2.62, 0.25] }, 8),
  rod(0.07, 0.07, 0.5, '#7c868b', { at: [0, -0.2, 0] }, 8), rod(0.11, 0.11, 0.7, '#7c868b', { at: [0, 0, 0], turn: [Math.PI / 2, 0, 0] }, 10), ball(0.07, '#ffd9a0', { at: [0, -0.62, 0], surface: 'lamp' }, 8),
]
export const wheelPanes = (): BufferGeometry[] => [turned([[1.2, -2.28], [1.21, -1.08]], '#ffffff', {}, 24)]
export const cabinPaint = (i: number) => CABIN[i % CABIN.length]!

/** Orange legs like an A on both sides, with crossbars, over a boarding house. */
export const wheelLegs = ([x, y, z]: Vec3, height: number): BufferGeometry[] => {
  const spread = 13, long = Math.hypot(height, spread), lean = Math.atan2(spread, height), wide = (share: number) => spread * 2 * (1 - share)
  return move([
    ...[-1, 1].flatMap((side) => [...[-1, 1].flatMap((way) => [rod(0.6, 1, long, ORANGE, { at: [(way * spread) / 2, height / 2, side * 3.1], turn: [0, 0, way * lean] }, 12), rod(0.28, 0.34, long * 0.97, ORANGE, { at: [(way * (spread - 3.4)) / 2, height * 0.485, side * 3.1], turn: [0, 0, way * Math.atan2(spread - 3.4, height)] }, 8), rod(1.5, 1.7, 1.4, '#c9c4b8', { at: [way * spread, 0.6, side * 3.1], surface: 'concrete' }, 14)]), ...[0.2, 0.42, 0.62].map((share) => box(wide(share), 0.7, 0.6, ORANGE, { at: [0, height * share, side * 3.1] })), ...[-1, 1].map((way) => rod(0.2, 0.2, Math.hypot(wide(0.42) / 2, height * 0.22), ORANGE, { at: [(way * wide(0.42)) / 4, height * 0.31, side * 3.1], turn: [0, 0, way * -Math.atan2(wide(0.42) / 2, height * 0.22)] }, 8))]),
    ...[0.2, 0.42].flatMap((share) => [-1, 1].map((way) => box(0.5, 0.5, 6.2, ORANGE, { at: [(way * wide(share)) / 2, height * share, 0] }))),
    box(34, 0.5, 11, '#d8c9ad', { at: [0, 0.2, 0], surface: 'paving' }), box(12, 1, 3, '#b98f63', { at: [0, 0.7, 2.9], surface: 'planks' }), box(12, 1, 2.2, '#b98f63', { at: [0, 0.7, -2.6], surface: 'planks' }), box(12, 0.1, 2.9, '#5c6468', { at: [0, 0.52, -0.05], surface: 'concrete' }), ...[1.42, -1.52].map((z) => box(12, 0.06, 0.1, '#e8b93c', { at: [0, 1.21, z] })),
    ...range(3, (i) => box(5, 1 - i * 0.2 + 0.0, 0.42, '#a87f55', { at: [-3, (1 - i * 0.2) / 2, 4.6 + i * 0.4], surface: 'planks' })),
    // Canopy behind the deck, booth, queue rails with lamps
    ...[-5.6, 0, 5.6].map((px) => box(0.16, 4.4, 0.16, WHITE, { at: [px, 3.3, -3.55] })), box(12.6, 0.16, 3, '#f1eee6', { at: [0, 5.4, -3], turn: [0.12, 0, 0] }), box(12.6, 0.12, 0.08, LAMP_LINE, { at: [0, 5.28, -1.5], surface: 'lamp' }), ...range(9, (i) => rod(0.025, 0.025, 1, STEEL, { at: [0.5 + i * 0.68, 1.7, 4.3] }, 6)), ...[1.25, 1.75, 2.2].map((up) => box(5.6, 0.045, 0.045, STEEL, { at: [3.2, up, 4.3] })),
    ...[-1, 1].flatMap((side) => range(9, (i) => rod(0.025, 0.025, 1, STEEL, { at: [side * 5.95, 1.7, 1.5 + i * 0.35] }, 6))), ...[-1, 1].map((side) => box(0.05, 0.05, 2.8, STEEL, { at: [side * 5.95, 2.2, 2.9] })),
    ...move([box(2.4, 2.5, 1.8, '#2f6fa3', { at: [0, 1.25, 0], surface: 'planks' }), box(1.8, 1, 0.1, '#25333b', { at: [0, 1.65, 0.9], surface: 'glass' }), box(2.9, 0.14, 2.3, WHITE, { at: [0, 2.56, 0] }), box(2.6, 0.5, 0.1, '#e8b93c', { at: [0, 2.9, 0.8] })], { at: [3.6, 0.45, 4.9] }),
  ], { at: [x, y, z] })
}

/** The glass gardens: their frames, and from far away only closed domes. */
export const domes = (rough = false): BufferGeometry[] => DOMES.flatMap(([x, z, r]) => move(rough ? [loft(range(4, (k): Vec3[] => { const a = (k / 3) * (Math.PI / 2) * 0.985; return range(13, (i): Vec3 => [Math.sin((i / 12) * Math.PI * 2) * Math.cos(a) * r, Math.sin(a) * r * RISE + SILL, Math.cos((i / 12) * Math.PI * 2) * Math.cos(a) * r]) }), '#9dbfca', { surface: 'dome' })] : gardenFrame(r), { at: [x, 0, z] }))

/** White columns in a half circle under a heavy beam. */
export function colonnade(): BufferGeometry[] {
  const { x, z, radius: r } = COLONNADE, at = (i: number) => (-60 + i * (120 / 7)) * (Math.PI / 180)
  const band = (low: number, high: number, wide: number) => { const line = range(17, (i) => (-64 + i * 8) * (Math.PI / 180)), row = (rad: number, y: number) => line.map((a): Vec3 => [Math.sin(a) * rad, y, Math.cos(a) * rad]); return loft([row(r - wide, low), row(r + wide, low), row(r + wide, high), row(r - wide, high), row(r - wide, low)], WHITE, { surface: 'plaster' }) }
  return move([band(0, 0.35, 1), band(5.4, 6.1, 0.55), band(6.1, 6.35, 0.8), ...range(8, (i) => { const px = Math.sin(at(i)) * r, pz = Math.cos(at(i)) * r; return [rod(0.32, 0.38, 4.8, WHITE, { at: [px, 2.85, pz], surface: 'plaster' }, 14), box(1, 0.3, 1, WHITE, { at: [px, 5.3, pz], turn: [0, at(i), 0] }), box(1, 0.3, 1, WHITE, { at: [px, 0.5, pz], turn: [0, at(i), 0] })] }).flat()], { at: [x, 0, z] })
}

/** Round fountain with three bowls. */
export const fountain = ([x, y, z]: Vec3): BufferGeometry[] => move([
  rod(8, 8, 0.3, '#cdb28f', { at: [0, 0.15, 0], surface: 'paving' }, 40), ring(4.6, 0.34, WHITE, { at: [0, 0.6, 0], turn: [Math.PI / 2, 0, 0] }, 40), rod(4.5, 4.5, 0.35, '#2f9fb4', { at: [0, 0.5, 0], surface: 'pool' }, 36),
  rod(0.4, 0.6, 3, WHITE, { at: [0, 1.8, 0] }, 12), rod(2.1, 0.5, 0.5, WHITE, { at: [0, 1.7, 0] }, 24), rod(1.95, 1.95, 0.06, '#5fc0cc', { at: [0, 1.94, 0], surface: 'pool' }, 24), rod(1.1, 0.3, 0.4, WHITE, { at: [0, 3, 0] }, 20), rod(1, 1, 0.06, '#5fc0cc', { at: [0, 3.2, 0], surface: 'pool' }, 20), ball(0.3, WHITE, { at: [0, 3.5, 0] }, 12),
], { at: [x, y, z] })

/** Wooden deck with telescopes on the side of the sea (+z). */
export const lookout = ([x, y, z]: Vec3): BufferGeometry[] => move([
  box(10, 0.3, 5, '#9a6a45', { at: [0, 0.15, 0], surface: 'planks' }), ...[-3, 3].flatMap((px) => [rod(0.05, 0.06, 1.3, '#46525a', { at: [px, 0.95, 1.7] }, 8), soft(0.3, 0.2, 0.42, '#2c6e91', { at: [px, 1.7, 1.75] })]),
], { at: [x, y, z] })

const TILE = '#a3402f', CREAM = '#efe2c8'
/** Two hotel wings under red roofs: rows of rooms behind balconies. */
export const hotelWings = (rough = false): BufferGeometry[] => WINGS.flatMap(({ x, z, turn, long }) => {
  const d = WING_DEEP, floors = 4, step = 3.3, base = 4, tall = base + floors * step, bays = Math.round(long / 3.7), front = d / 2
  const whole = [box(long, tall, d, CREAM, { at: [0, tall / 2, 0], surface: rough ? 'facade' : 'plaster' }), frustum(long + 2.4, d + 2.6, long - 8, 0.8, 4.6, TILE, { at: [0, tall, 0], surface: 'roof' })]
  if (rough) return move(whole, { at: [x, 0, z], turn: [0, turn, 0] })
  return move([
    ...whole, box(long - 7.6, 0.3, 1, '#7d2e22', { at: [0, tall + 4.6, 0] }), box(long + 2.4, 0.2, d + 2.6, WHITE, { at: [0, tall - 0.05, 0] }),
    ...range(floors, (f) => { const y = base + f * step; return [box(long, 0.22, 1.7, WHITE, { at: [0, y, front + 0.7] }), box(long, 0.07, 0.07, '#8a5a3c', { at: [0, y + 1.05, front + 1.48] }), box(long, 0.75, 0.04, '#c9dcdd', { at: [0, y + 0.55, front + 1.48], surface: 'pane' }), ...range(bays, (i) => box(2.6, 2.4, 0.1, '#47555c', { at: [((i + 0.5) / bays - 0.5) * long, y + 1.35, front + 0.03], surface: 'glass' }))] }).flat(),
    ...range(bays + 1, (i) => box(0.24, floors * step, 1.6, CREAM, { at: [(i / bays - 0.5) * long, base + (floors * step) / 2, front + 0.72] })),
    // Restaurant on the ground floor, under a red eave
    ...range(bays, (i) => box(3, 2.9, 0.1, '#47555c', { at: [((i + 0.5) / bays - 0.5) * long, 1.6, front + 0.04], surface: 'glass' })), box(long + 0.6, 0.2, 4.2, TILE, { at: [0, 3.7, front + 1.7], turn: [0.2, 0, 0], surface: 'roof' }), ...range(9, (i) => rod(0.14, 0.16, 3.2, WHITE, { at: [(i / 8 - 0.5) * (long - 1), 1.6, front + 3.3] }, 8)), box(long, 0.16, 5, '#c9a98a', { at: [0, 0.06, front + 2.2], surface: 'tiles' }),
  ], { at: [x, 0, z], turn: [0, turn, 0] })
})

/** The free-form pool with a rim of white stone, a deck, loungers under white parasols, and a bar with a straw roof. */
export function pool(rough = false): BufferGeometry[] {
  const steps = rough ? 20 : 56, line = (out: number, y: number): Vec3[] => range(steps + 1, (i): Vec3 => { const [px, pz] = poolEdge((-i / steps) * Math.PI * 2, out); return [px, y, pz] })
  const flat = (out: number, y: number, color: string, surface: 'pool' | 'tiles') => slab(line(out, 0).slice(0, -1).map(([px, , pz]): [number, number] => [px, -pz]), 0.05, color, { at: [0, y - 0.025, 0], turn: [-Math.PI / 2, 0, 0], surface })
  const water = flat(0.05, 0.12, '#1f9fc4', 'pool')
  if (rough) return move([water], { at: [POOL.x, 0, POOL.z] })
  return move([
    flat(3.4, 0.05, '#c98f6a', 'tiles'), water, loft([line(0.55, 0.05), line(0.5, 0.2), line(0, 0.2), line(-0.05, 0.05)], WHITE),
    ...range(20, (i) => { const [px, pz] = poolEdge((i / 20) * Math.PI * 2 + 0.05, 2.1); return move([box(0.62, 0.08, 1.8, '#f7f4ec', { at: [-0.6, 0.35, 0] }), box(0.62, 0.08, 0.7, '#f7f4ec', { at: [-0.6, 0.56, 0.95], turn: [-0.7, 0, 0] }), box(0.62, 0.08, 1.8, '#f7f4ec', { at: [0.6, 0.35, 0] }), box(0.62, 0.08, 0.7, '#f7f4ec', { at: [0.6, 0.56, 0.95], turn: [-0.7, 0, 0] }), ...(i % 2 ? [] : [rod(0.035, 0.035, 2.4, STEEL, { at: [0, 1.2, 0.5] }, 6), rod(0.05, 1.35, 0.5, WHITE, { at: [0, 2.45, 0.5] }, 8)])], { at: [px, 0, pz], turn: [0, Math.atan2(px / 25, pz / 10.5), 0] }) }).flat(),
    // Pool bar on an island
    rod(3.6, 3.6, 0.3, '#c98f6a', { at: [6, 0.15, 1.5], surface: 'tiles' }, 20), ...range(6, (i) => rod(0.1, 0.12, 2.8, '#7a5230', { at: [6 + Math.sin(i * 1.047) * 2.6, 1.6, 1.5 + Math.cos(i * 1.047) * 2.6] }, 6)), rod(0.2, 4, 2.3, '#b8935a', { at: [6, 4, 1.5], surface: 'planks' }, 16), rod(1.6, 1.6, 1, '#8a5a3c', { at: [6, 0.8, 1.5], surface: 'planks' }, 14), ball(0.2, '#ffd99a', { at: [6, 2.8, 1.5], surface: 'lamp' }, 8),
  ], { at: [POOL.x, 0, POOL.z] })
}

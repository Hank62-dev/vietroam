import type { BufferGeometry } from 'three'
import { ball, box, cone, move, ring, rod, slab, soft } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const WHITE = '#f1eee6', STEEL = '#d5dcdf', CABIN = ['#c0392b', '#e0a93a', '#2e7d6b', '#2c6e91', '#8f5aa8', '#e08aa0']
export const WHEEL = { radius: 36, cabins: 24 }

/** The turning part of the sky wheel, around its axle at the origin. */
export function wheelRim(): BufferGeometry[] {
  const { radius, cabins } = WHEEL, parts = [rod(1.1, 1.1, 5.4, '#c0392b', { turn: [Math.PI / 2, 0, 0] }, 16)]
  for (const side of [-1.5, 1.5]) parts.push(ring(radius, 0.26, STEEL, { at: [0, 0, side] }, 72), ring(radius - 3, 0.16, STEEL, { at: [0, 0, side] }, 72))
  for (let i = 0; i < cabins; i++) {
    const angle = (i / cabins) * Math.PI * 2, at = (r: number, z = 0): Vec3 => [Math.cos(angle) * r, Math.sin(angle) * r, z]
    parts.push(box(radius - 1, 0.13, 0.13, STEEL, { at: at(radius / 2), turn: [0, 0, angle] }), box(0.12, 0.12, 3, STEEL, { at: at(radius) }), box(3, 0.12, 0.12, STEEL, { at: at(radius - 1.5, i % 2 ? 1.5 : -1.5), turn: [0, 0, angle] }), ball(0.28, i % 2 ? '#ffd27a' : '#9fdcff', { at: at(radius, 1.7), surface: 'lamp' }, 6), ball(0.24, '#ff9f7a', { at: at(radius - 3, 1.7), surface: 'lamp' }, 6))
  }
  return parts
}
/** One gondola of the wheel, hanging from the origin. */
export const wheelCabin = (): BufferGeometry[] => [
  rod(1.25, 1.25, 0.16, '#ffffff', { at: [0, -0.7, 0] }, 14), rod(1.2, 1.2, 0.9, '#ffffff', { at: [0, -2.7, 0] }, 14), ...[0, 1, 2, 3, 4, 5].map((i) => rod(0.05, 0.05, 1.6, '#ffffff', { at: [Math.cos(i * 1.047) * 1.15, -1.5, Math.sin(i * 1.047) * 1.15] }, 5)), rod(0.07, 0.07, 0.8, '#7c868b', { at: [0, -0.35, 0] }, 6),
]
export const cabinPaint = (i: number) => CABIN[i % CABIN.length]!

/** Two pairs of legs that carry the axle at `height`. */
export const wheelLegs = ([x, y, z]: Vec3, height: number): BufferGeometry[] => move([
  ...[-1, 1].flatMap((side) => [-1, 1].map((lean) => { const long = Math.hypot(height, 13); return rod(0.55, 0.85, long, WHITE, { at: [(lean * 13) / 2, height / 2, side * 3], turn: [0, 0, lean * Math.atan2(13, height)] }, 12) })),
  ...[-3, 3].map((side) => box(12, 0.5, 0.5, WHITE, { at: [0, height * 0.52, side] })), box(34, 0.5, 11, '#d8c9ad', { at: [0, 0.2, 0], surface: 'paving' }), box(9, 0.9, 5, '#e4d9c0', { at: [0, 0.7, -0.5] }),
], { at: [x, y, z] })

/** A fairground castle with blue pointed roofs. */
export function castle([x, y, z]: Vec3): BufferGeometry[] {
  const WALL = '#f0dfe0', TRIM = '#fbf6ee', ROOF = '#4a6fa8', parts = [
    box(24, 11, 14, WALL, { at: [0, 5.5, 0], surface: 'plaster' }), box(24.6, 0.5, 14.6, TRIM, { at: [0, 11.1, 0] }),
    ...Array.from({ length: 11 }, (_, i) => box(1.1, 1, 0.5, TRIM, { at: [-11 + i * 2.2, 11.8, -7] })), ...Array.from({ length: 11 }, (_, i) => box(1.1, 1, 0.5, TRIM, { at: [-11 + i * 2.2, 11.8, 7] })),
    slab([[-2.4, 0], [2.4, 0], [2.4, 3.6], [1.7, 5], [0, 6], [-1.7, 5], [-2.4, 3.6]], 0.5, TRIM, { at: [0, 0, -7.1] }), slab([[-1.8, 0], [1.8, 0], [1.8, 3.4], [1.3, 4.5], [0, 5.3], [-1.3, 4.5], [-1.8, 3.4]], 0.6, '#5b3a26', { at: [0, 0, -7.15], surface: 'planks' }),
    box(9, 9, 8, WALL, { at: [0, 15.5, 0.5], surface: 'plaster' }), box(9.6, 0.4, 8.6, TRIM, { at: [0, 20, 0.5] }), cone(6.6, 7, ROOF, { at: [0, 23.6, 0.5], turn: [0, Math.PI / 4, 0], surface: 'roof' }, 4),
    ...[-7.5, 7.5].flatMap((px) => [slab([[-0.9, 0], [0.9, 0], [0.9, 1.9], [0, 2.8], [-0.9, 1.9]], 0.3, '#ffd99a', { at: [px, 5.4, -7.05], surface: 'lamp' })]), ...[-2.4, 0, 2.4].map((px) => slab([[-0.6, 0], [0.6, 0], [0.6, 1.8], [0, 2.6], [-0.6, 1.8]], 0.3, '#ffd99a', { at: [px, 14.4, -3.55], surface: 'lamp' })),
  ]
  for (const px of [-12, 12]) for (const pz of [-7, 7]) parts.push(rod(2.5, 2.6, 19, WALL, { at: [px, 9.5, pz], surface: 'plaster' }, 18), rod(3, 2.5, 1, TRIM, { at: [px, 19.2, pz] }, 18), cone(3.1, 7, ROOF, { at: [px, 23, pz], surface: 'roof' }, 18), rod(0.05, 0.05, 2.4, '#7c868b', { at: [px, 27.4, pz] }, 5), box(1.4, 0.7, 0.05, '#c0392b', { at: [px + 0.75, 28.1, pz] }), ...[6, 12].map((up) => slab([[-0.5, 0], [0.5, 0], [0.5, 1.4], [0, 2.1], [-0.5, 1.4]], 0.3, '#ffd99a', { at: [px, up, pz + Math.sign(pz) * 2.45], surface: 'lamp' })))
  return move(parts, { at: [x, y, z] })
}

/** Round fountain with three bowls. */
export const fountain = ([x, y, z]: Vec3): BufferGeometry[] => move([
  rod(8, 8, 0.3, '#d8b48a', { at: [0, 0.15, 0], surface: 'paving' }, 40), ring(4.6, 0.34, WHITE, { at: [0, 0.6, 0], turn: [Math.PI / 2, 0, 0] }, 40), rod(4.5, 4.5, 0.35, '#4fb0bd', { at: [0, 0.5, 0], surface: 'plaster' }, 36),
  rod(0.4, 0.6, 3, WHITE, { at: [0, 1.8, 0] }, 12), rod(2.1, 0.5, 0.5, WHITE, { at: [0, 1.7, 0] }, 24), rod(1.95, 1.95, 0.06, '#7fd0d6', { at: [0, 1.94, 0] }, 24), rod(1.1, 0.3, 0.4, WHITE, { at: [0, 3, 0] }, 20), rod(1, 1, 0.06, '#7fd0d6', { at: [0, 3.2, 0] }, 20), ball(0.3, WHITE, { at: [0, 3.5, 0] }, 12),
], { at: [x, y, z] })

/** Wooden deck with a railing on the side of the sea (+z). */
export const lookout = ([x, y, z]: Vec3): BufferGeometry[] => move([
  box(10, 0.3, 8, '#9a6a45', { at: [0, 0.15, 0], surface: 'planks' }), box(10, 0.1, 0.14, '#7a5230', { at: [0, 1.28, 3.9] }), box(10, 0.06, 0.08, '#7a5230', { at: [0, 0.8, 3.9] }),
  ...Array.from({ length: 9 }, (_, i) => box(0.09, 1, 0.09, '#7a5230', { at: [-4.9 + i * 1.225, 0.8, 3.9] })), ...[-3, 3].flatMap((px) => [rod(0.05, 0.06, 1.3, '#46525a', { at: [px, 0.95, 3.2] }, 8), soft(0.3, 0.2, 0.42, '#2c6e91', { at: [px, 1.7, 3.25] })]),
], { at: [x, y, z] })

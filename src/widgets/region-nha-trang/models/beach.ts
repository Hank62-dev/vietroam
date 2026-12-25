import type { BufferGeometry } from 'three'
import { ball, box, capsule, cone, copies, loft, move, ring, rod, soft } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const WOOD = '#8a5a3c', PALE_WOOD = '#b98a5a', STEEL = '#aab3b8', WHITE = '#efece2', DARK = '#39434a'

/** A wooden fishing boat of the bay: high prow, painted stripes, and eyes to find the way home. 5.4 m long, bow at +x. */
export function boat(paint: string, place: { at: Vec3; turn: Vec3 }): BufferGeometry[] {
  // Cross-sections from stern to bow: half the width, height of the keel, height of the rim.
  const ribs: [x: number, half: number, keel: number, rim: number][] = [[-2.5, 0.5, 0.15, 0.95], [-2.1, 0.68, 0, 0.86], [-1, 0.82, -0.08, 0.74], [0.2, 0.84, -0.08, 0.74], [1.4, 0.68, 0, 0.88], [2.2, 0.38, 0.2, 1.12], [2.85, 0.05, 0.62, 1.42]]
  const skin = (low: number, high: number, grow: number) => ribs.map(([x, half, keel, rim]): Vec3[] => {
    const y = (share: number) => keel + (rim - keel) * share, wide = (share: number) => (half + grow) * Math.min(1, 0.35 + share * 0.9)
    // Down one side and up the other, open at the top
    return [high, (low + high) / 2, low].map((share): Vec3 => [x, y(share), wide(share)]).concat([low, (low + high) / 2, high].map((share): Vec3 => [x, y(share), -wide(share)]))
  })
  const stern = Array.from({ length: 6 }, (): Vec3 => [-2.5, 0.6, 0])
  return move([
    loft(skin(0, 1, 0), paint), loft([stern, skin(0, 1, 0)[0]!], paint), loft([stern, skin(0, 1, 0)[0]!].map((rib) => [...rib].reverse()), '#9a6a45'), loft(skin(0.55, 1, -0.02).map((rib) => rib.reverse()), '#9a6a45'), loft(skin(0.84, 1.02, 0.035), '#c8412f'), loft(skin(0.72, 0.82, 0.03), WHITE),
    loft(ribs.map(([x, half, , rim]): Vec3[] => [[x, rim - 0.16, -half * 0.94], [x, rim - 0.16, half * 0.94]]), PALE_WOOD, { surface: 'planks' }),
    // A low cabin, thwarts, an engine shaft and a coil of net
    box(1.15, 0.66, 1, paint, { at: [-1.15, 0.98, 0] }), box(1.35, 0.08, 1.2, WHITE, { at: [-1.15, 1.34, 0] }), box(0.5, 0.26, 1.02, DARK, { at: [-1.05, 1.06, 0] }),
    box(0.2, 0.06, 1.3, WOOD, { at: [0.55, 0.8, 0] }), box(0.2, 0.06, 1.05, WOOD, { at: [1.45, 0.92, 0] }), ring(0.26, 0.09, '#3f7f56', { at: [0.05, 0.72, 0.15], turn: [Math.PI / 2, 0, 0] }, 12),
    rod(0.025, 0.025, 2.2, STEEL, { at: [-2.5, 0.85, 0.2], turn: [0, 0, 1.05] }, 6), rod(0.03, 0.04, 1.7, WOOD, { at: [2.05, 1.7, 0] }, 6), box(0.12, 1, 0.13, '#c8412f', { at: [2.86, 1.05, 0], turn: [0, 0, -0.08] }), box(0.8, 0.1, 0.11, paint, { at: [2.5, 0.42, 0], turn: [0, 0, 0.56] }),
    ...[-1, 1].flatMap((side) => [ball(0.13, WHITE, { at: [2.28, 0.93, side * 0.33], scale: [1, 1, 0.3], turn: [0, side * 0.5, 0] }, 10), ball(0.065, '#1a1a1a', { at: [2.3, 0.93, side * 0.365], scale: [1, 1, 0.3], turn: [0, side * 0.5, 0] }, 8)]),
  ], place)
}

/** A round basket boat, turned over to dry. */
export const basketBoat = (at: Vec3): BufferGeometry[] => move([
  ball(1, '#a07a48', { scale: [1, 0.52, 1], surface: 'planks' }, 18), ring(0.98, 0.06, '#7a5a34', { at: [0, 0.06, 0], turn: [Math.PI / 2, 0, 0] }, 20),
  ...[0, 1, 2].map((i) => ring(0.99, 0.018, '#6e5030', { turn: [0, (i * Math.PI) / 3, 0], scale: [1, 0.54, 1] }, 20, Math.PI)),
  box(1.6, 0.05, 0.12, PALE_WOOD, { at: [0.9, 0.12, 0.75], turn: [0, 0.6, 0.06] }),
], { at })

/** The fruit crate on which the journal was left. */
export const crate = ([x, y, z]: Vec3): BufferGeometry[] => move([
  box(0.82, 0.42, 0.62, '#6b442b', { at: [0, 0.22, 0] }),
  ...[0.08, 0.25, 0.42].flatMap((up) => [box(0.92, 0.12, 0.05, PALE_WOOD, { at: [0, up, -0.33], surface: 'planks' }), box(0.92, 0.12, 0.05, PALE_WOOD, { at: [0, up, 0.33], surface: 'planks' }), box(0.05, 0.12, 0.7, PALE_WOOD, { at: [-0.44, up, 0], surface: 'planks' }), box(0.05, 0.12, 0.7, PALE_WOOD, { at: [0.44, up, 0], surface: 'planks' })]),
  ...[-0.24, -0.08, 0.08, 0.24].map((side) => box(0.94, 0.03, 0.14, PALE_WOOD, { at: [0, 0.46, side], surface: 'planks' })),
], { at: [x, y, z], turn: [0, 0.12, 0] })

/** Slatted bench that looks towards -z. */
export const bench = (at: Vec3): BufferGeometry[] => move([
  ...[-0.17, 0, 0.17].map((z) => box(1.8, 0.05, 0.14, PALE_WOOD, { at: [0, 0.45, z] })), ...[0.62, 0.8].map((y) => box(1.8, 0.13, 0.04, PALE_WOOD, { at: [0, y, 0.27 + (y - 0.62) * 0.3], turn: [0.2, 0, 0] })),
  ...[-0.75, 0.75].flatMap((x) => [box(0.07, 0.45, 0.42, DARK, { at: [x, 0.22, 0] }), box(0.07, 0.5, 0.06, DARK, { at: [x, 0.68, 0.3], turn: [0.2, 0, 0] })]),
], { at })

/** Street lamp of the sea front, 5 m high. */
const lampPost = () => [
  rod(0.05, 0.09, 5, DARK, { at: [0, 2.5, 0] }, 8), rod(0.16, 0.2, 0.4, DARK, { at: [0, 0.2, 0] }, 8), box(1.5, 0.06, 0.06, DARK, { at: [0, 4.85, 0] }),
  ...[-0.7, 0.7].flatMap((x) => [ball(0.19, '#fff0cf', { at: [x, 4.62, 0], surface: 'lamp' }, 10), cone(0.24, 0.14, DARK, { at: [x, 4.83, 0] }, 10)]),
]
export const lampPosts = (spots: Vec3[]) => copies(lampPost(), spots.map((at) => ({ at })))

/** Thatched parasol with two loungers. */
const parasol = () => [
  rod(0.05, 0.06, 2.5, WOOD, { at: [0, 1.25, 0] }, 6), cone(1.75, 0.85, '#c9a566', { at: [0, 2.6, 0], fade: '#a7834a', surface: 'planks' }, 14), cone(1.2, 0.6, '#d5b577', { at: [0, 2.95, 0], surface: 'planks' }, 14),
  ...[-1.05, 1.05].flatMap((x) => [box(0.66, 0.1, 1.35, WHITE, { at: [x, 0.36, 0.2] }), box(0.66, 0.1, 0.7, WHITE, { at: [x, 0.62, 1.12], turn: [-0.75, 0, 0] }), soft(0.6, 0.07, 1.3, '#4fa3a5', { at: [x, 0.44, 0.2] }), ...[-0.5, 0.75].map((z) => box(0.6, 0.32, 0.06, WOOD, { at: [x, 0.16, z] }))]),
]
export const parasols = (spots: Vec3[]) => copies(parasol(), spots.map((at, i) => ({ at, turn: [0, Math.sin(i * 5) * 0.25, 0] as Vec3 })))

/** A scooter as seen on every corner. */
export function scooter(paint: string, place: { at: Vec3; turn: Vec3 }): BufferGeometry[] {
  return move([
    ...[-0.62, 0.62].flatMap((x) => [ring(0.24, 0.055, '#1f2326', { at: [x, 0.29, 0] }, 14), rod(0.05, 0.05, 0.12, STEEL, { at: [x, 0.29, 0], turn: [Math.PI / 2, 0, 0] }, 8)]),
    soft(0.62, 0.3, 0.26, paint, { at: [-0.42, 0.62, 0] }), soft(0.72, 0.12, 0.26, '#22282c', { at: [-0.3, 0.82, 0] }), soft(0.5, 0.12, 0.24, DARK, { at: [0.12, 0.38, 0] }),
    soft(0.12, 0.62, 0.32, paint, { at: [0.45, 0.7, 0], turn: [0, 0, 0.3] }), rod(0.03, 0.03, 0.75, STEEL, { at: [0.54, 0.62, 0], turn: [0, 0, 0.3] }, 6), box(0.05, 0.05, 0.6, DARK, { at: [0.36, 1.02, 0] }),
    ball(0.09, '#fff3d6', { at: [0.5, 0.95, 0] }, 8), ...[-0.24, 0.24].flatMap((z) => [rod(0.012, 0.012, 0.26, DARK, { at: [0.32, 1.14, z] }, 5), ball(0.07, DARK, { at: [0.3, 1.28, z], scale: [0.3, 0.8, 1] }, 8)]),
  ], place)
}

/** Trầm Hương tower: a lotus in three rings of petals on a glass hall, 17 m high. */
export function lotusTower([x, y, z]: Vec3): BufferGeometry[] {
  const parts = [
    rod(5.5, 5.7, 0.3, WHITE, { at: [0, 0.15, 0], surface: 'paving' }, 32), rod(4.1, 4.3, 0.3, '#dcd3c2', { at: [0, 0.45, 0] }, 32),
    rod(2.35, 2.35, 2.9, '#9cc3c7', { at: [0, 2, 0], surface: 'glass' }, 24), rod(2.9, 2.6, 0.35, WHITE, { at: [0, 3.55, 0] }, 24),
    rod(1.7, 2.1, 9.5, '#f4e3dd', { at: [0, 8.2, 0], fade: '#f7cdd2' }, 20), ...[5.6, 8, 10.4].map((up) => ring(1.95 - (up - 5.6) * 0.03, 0.08, '#ffd9a0', { at: [0, up, 0], turn: [Math.PI / 2, 0, 0], surface: 'lamp' }, 24)),
  ]
  const petals = (count: number, up: number, out: number, lean: number, size: Vec3, shift: number, from: string, to: string) => {
    for (let i = 0; i < count; i++) parts.push(...move([ball(1, from, { at: [0, size[1] * 0.92, -out], scale: size, turn: [-lean, 0, 0], fade: to }, 12)], { at: [0, up, 0], turn: [0, ((i + shift) / count) * Math.PI * 2, 0] }))
  }
  petals(10, 3.4, 1.9, 0.42, [0.92, 2.1, 0.24], 0, '#e39aa8', '#fbe3df')
  petals(8, 6.2, 1.55, 0.3, [0.95, 2.5, 0.24], 0.5, '#e08c9f', '#f9d8d8')
  petals(8, 9.6, 1.15, 0.2, [0.92, 2.7, 0.26], 0, '#dc7f95', '#f8d0d3')
  petals(6, 11.4, 0.7, 0.08, [0.82, 2.5, 0.28], 0.5, '#d77289', '#f6c6cc')
  parts.push(ball(0.75, '#f3c56b', { at: [0, 15.4, 0], scale: [1, 1.7, 1], surface: 'lamp' }, 14), rod(0.02, 0.05, 1.1, '#d9a441', { at: [0, 16.9, 0] }, 6))
  return move(parts, { at: [x, y, z] })
}

/** Food stall with a striped awning. The cook stands on the +z side, guests come from -z. */
export function stall([x, y, z]: Vec3, awning: string, goods: 'pot' | 'grill' | 'clay' | 'shells' | 'fruit'): BufferGeometry[] {
  const parts = [
    box(2.6, 0.86, 0.95, '#a86f45', { at: [0, 0.43, 0], surface: 'planks' }), box(2.75, 0.07, 1.1, STEEL, { at: [0, 0.91, 0] }),
    ...[-1.4, 1.4].flatMap((side) => [rod(0.04, 0.05, 2.5, STEEL, { at: [side, 1.25, 0.7] }, 8), rod(0.035, 0.035, 2.2, STEEL, { at: [side, 1.1, -0.9] }, 8)]),
    // The awning slopes to the guests, with a hanging edge
    box(3.4, 0.05, 2.5, awning, { at: [0, 2.42, 0.15], turn: [-0.13, 0, 0], surface: 'stripes' }), box(3.4, 0.28, 0.03, awning, { at: [0, 2.12, -1.1], surface: 'stripes' }),
    ball(0.1, '#fff1c9', { at: [0, 2.12, 0.1], surface: 'lamp' }, 8),
  ]
  const bowl = (px: number, pz: number, color = '#f4efe4') => rod(0.13, 0.07, 0.08, color, { at: [px, 0.99, pz] }, 10)
  if (goods === 'pot') parts.push(rod(0.34, 0.32, 0.46, '#9aa3a8', { at: [-0.7, 1.17, 0.1] }, 16), rod(0.3, 0.3, 0.03, '#d9873a', { at: [-0.7, 1.39, 0.1] }, 16), rod(0.26, 0.25, 0.3, '#8a9297', { at: [0.05, 1.09, 0.15] }, 14), ...[0.55, 0.85, 1.12].flatMap((px) => [bowl(px, -0.25), bowl(px, 0.1, '#3f7f9a')]), ball(0.2, '#6d9c4a', { at: [0.95, 1.05, 0.4], scale: [1, 0.6, 1] }, 8))
  if (goods === 'grill') parts.push(box(1.2, 0.18, 0.42, '#30363a', { at: [-0.5, 1.03, 0] }), box(1.1, 0.02, 0.34, '#ff6a2a', { at: [-0.5, 1.13, 0], surface: 'lamp' }), ...Array.from({ length: 9 }, (_, i) => capsule(0.035, 0.24, '#8f4a28', { at: [-1 + i * 0.125, 1.18, 0], turn: [Math.PI / 2, 0, 0] })), ...[0.5, 0.85, 1.15].map((px) => bowl(px, -0.2, '#d8c27a')), ball(0.24, '#6d9c4a', { at: [0.8, 1.05, 0.25], scale: [1.4, 0.5, 1] }, 8))
  if (goods === 'clay') parts.push(...[-0.75, 0.25].flatMap((px) => [rod(0.42, 0.36, 0.24, '#a6583a', { at: [px, 1.06, 0] }, 16), ...Array.from({ length: 7 }, (_, i) => rod(0.085, 0.07, 0.05, i % 3 ? '#f3e3b5' : '#f0b24a', { at: [px + (i ? Math.cos(i) * 0.24 : 0), 1.2, i ? Math.sin(i) * 0.24 : 0] }, 10))]), ...[0.85, 1.12].map((px) => bowl(px, -0.15)))
  if (goods === 'shells') parts.push(...Array.from({ length: 5 }, (_, i) => box(0.44, 0.1, 0.7, i % 2 ? '#2f7f9d' : '#c8412f', { at: [-1.03 + i * 0.51, 0.99, 0] })), ...Array.from({ length: 25 }, (_, i) => ball(0.07, ['#c9a184', '#8a6a55', '#e2d3bb', '#b56a4b'][i % 4]!, { at: [-1.03 + (i % 5) * 0.51 + Math.sin(i * 9) * 0.1, 1.07, Math.cos(i * 5) * 0.24], scale: [1, 0.7, 1.2] }, 6)))
  if (goods === 'fruit') parts.push(...Array.from({ length: 22 }, (_, i) => ball(0.11, ['#f0a030', '#d8412f', '#8fb443', '#f3d34a'][i % 4]!, { at: [-1.05 + (i % 11) * 0.21, 1.03 + (i > 10 ? 0.12 : 0), i > 10 ? 0.12 : -0.1] }, 8)), ...[-0.6, 0.5].map((px) => ball(0.2, '#5d8c3b', { at: [px, 1.06, 0.34] }, 10)))
  return move(parts, { at: [x, y, z] })
}

/** Low plastic table with four stools: the best seat in town. */
export const seating = ([x, y, z]: Vec3, color: string): BufferGeometry[] => move([
  soft(0.72, 0.05, 0.72, color, { at: [0, 0.5, 0] }), ...[-0.28, 0.28].flatMap((a) => [-0.28, 0.28].map((b) => rod(0.025, 0.03, 0.48, color, { at: [a, 0.24, b] }, 5))),
  ...[[0.62, 0], [-0.62, 0.05], [0.04, 0.62], [-0.02, -0.62]].flatMap(([a, b]) => [rod(0.15, 0.19, 0.3, '#2f6fb0', { at: [a!, 0.15, b!] }, 8)]),
  rod(0.07, 0.05, 0.07, '#f4efe4', { at: [0.12, 0.56, 0.08] }, 8), rod(0.03, 0.03, 0.18, '#7a3b22', { at: [-0.16, 0.61, -0.1] }, 6),
], { at: [x, y, z] })

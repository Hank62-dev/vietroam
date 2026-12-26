import type { BufferGeometry } from 'three'
import { ball, blob, box, copies, ring, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boulder } from '@/shared/nature/models/boulder'
import { beam, chance, range } from '@/shared/nature/models/build'
import { hall } from '@/shared/nature/models/temple'

const WOOD = '#6f4c32', OLD = '#8a6444', ROPE = '#b08a52', ROCK = '#8d8478'

/** A vat of thick staves held together by plaited rope, in which anchovies and salt lie for a year. Its tap faces -z. */
export const VAT = { r: 1.4, h: 2.9 }
export function vat(): BufferGeometry[] {
  const { r, h } = VAT, at = (share: number) => r * (0.94 + 0.06 * share)
  return [
    turned([[r * 0.94, 0.28], [r, h], [r - 0.09, h], [r - 0.1, h - 0.16], [0, h - 0.16]], OLD, { surface: 'planks' }, 30), ...range(30, (i) => { const a = (i / 30) * Math.PI * 2; return box(0.018, h - 0.34, 0.02, '#4f3524', { at: [Math.cos(a) * at(0.5), 0.3 + (h - 0.34) / 2, Math.sin(a) * at(0.5)], turn: [0, -a, 0] }) }),
    ...[0.62, 0.74, 1.46, 1.58, 2.3, 2.42].map((y) => ring(at((y - 0.28) / h) + 0.02, 0.05, ROPE, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0], surface: 'bark' }, 30)),
    ...[-0.7, 0, 0.7].map((x) => box(0.24, 0.28, 2.3, '#8f8a80', { at: [x, 0.14, 0], surface: 'concrete' })), ...[-0.6, 0.1, 0.7].map((x) => box(0.5, 0.05, 2.1 - Math.abs(x), WOOD, { at: [x, h - 0.12, 0], surface: 'planks' })), ...range(4, (i) => blob(0.17, ROCK, { at: [(chance(i) - 0.5) * 1.4, h, (chance(i + 7) - 0.5) * 1.2], scale: [1.2, 0.7, 1], surface: 'stone' }, 1)),
    // The tap, and what runs out of it into a jar
    rod(0.035, 0.045, 0.34, WOOD, { at: [0, 0.52, -r - 0.08], turn: [Math.PI / 2, 0, 0] }, 9), rod(0.02, 0.02, 0.16, WOOD, { at: [0, 0.62, -r - 0.14] }, 7), rod(0.006, 0.006, 0.22, '#a8551c', { at: [0, 0.4, -r - 0.24], surface: 'broth' }, 6),
    turned([[0, 0], [0.13, 0], [0.2, 0.14], [0.19, 0.27], [0.21, 0.3], [0.18, 0.3], [0, 0.24]], '#8f5a3a', { at: [0, 0.01, -r - 0.25] }, 18),
  ]
}
/** A long roof over the vats, `w` along x. Open at both ends, walls with windows along the sides. */
export function vatHouse(w: number, d: number): BufferGeometry[] {
  const high = 4.4, top = high + 3.4, bays = Math.round(w / 5.6), at = (i: number) => (i / bays - 0.5) * w
  const slope = Math.atan2(top - high, d / 2), long = Math.hypot(top - high, d / 2) + 0.9
  return [
    ...[-1, 1].flatMap((k) => [
      box(w, 1.5, 0.22, '#a5654a', { at: [0, 0.75, (k * d) / 2], surface: 'brick' }), box(w, 0.5, 0.2, '#e3d9bd', { at: [0, high - 0.25, (k * d) / 2], surface: 'plaster' }),
      box(w + 1.6, 0.14, long, '#a34f36', { at: [0, (high + top) / 2 - 0.08, (k * (d / 4 + 0.3))], turn: [k * slope, 0, 0], surface: 'roof' }), box(w + 1.5, 0.05, long - 0.1, WOOD, { at: [0, (high + top) / 2 - 0.2, (k * (d / 4 + 0.3))], turn: [k * slope, 0, 0], surface: 'planks' }),
      // Bamboo slats let the wind through.
      ...range(Math.round(w / 0.4), (i) => rod(0.022, 0.022, high - 2, '#b8954f', { at: [-w / 2 + 0.2 + i * 0.4, 1.5 + (high - 2) / 2, (k * d) / 2] }, 5)),
    ]),
    ...range(bays + 1, (i) => [
      ...[-1, 1].map((k) => box(0.26, high, 0.26, WOOD, { at: [at(i), high / 2, (k * d) / 2], surface: 'planks' })), ...[-3.6, 3.6].map((z) => box(0.24, high + 2.1, 0.24, WOOD, { at: [at(i), (high + 2.1) / 2, z], surface: 'planks' })),
      box(0.2, 0.28, d, WOOD, { at: [at(i), high - 0.1, 0], surface: 'planks' }), beam([at(i), high, -d / 2], [at(i), top - 0.3, 0], 0.2, WOOD), beam([at(i), high, d / 2], [at(i), top - 0.3, 0], 0.2, WOOD),
    ]).flat(),
    box(w + 1.6, 0.24, 0.4, '#8a3f2c', { at: [0, top + 0.02, 0], surface: 'roof' }), ...range(bays, (i) => [rod(0.008, 0.008, 1, '#2f2a26', { at: [at(i + 0.5), high + 0.5, 0] }, 4), ball(0.1, '#ffdca0', { at: [at(i + 0.5), high - 0.04, 0], surface: 'lamp' }, 8)]).flat(),
  ]
}

/** Granite rounded by the sea. */
export const BOULDERS: { at: Vec3; r: number }[] = [
  ...range(15, (i) => { const a = i * 0.419 + 0.2, far = 6.6 + chance(i) * 1.6; return { at: [Math.cos(a) * far, 0.4 + chance(i + 4) * 2.4, 6.6 + Math.sin(a) * far * 1.04] as Vec3, r: 2.7 + chance(i + 9) * 1.5 } }).filter(({ at: [x, , z] }) => !(Math.abs(x) < 4.6 && z < 1.5)),
  ...[[-4.3, 2.4, -1.4, 2.4], [4.4, 2.2, -1.2, 2.5], [-3.6, 0.8, -5, 1.7], [3.8, 0.6, -5.4, 1.8], [-12, -0.4, 8, 2.6], [12.6, -0.6, 10, 3], [9, -0.8, 17, 2.4], [-7, -0.6, 18.6, 2.8], [16.6, -1, 4, 1.8]].map(([x, y, z, r]) => ({ at: [x, y, z] as Vec3, r: r! })),
]
export const boulders = () => BOULDERS.map(({ at, r }, i) => boulder(r, i, ['#8d8478', '#9a8f80', '#7f776c'][i % 3]!, { at, scale: [1.05 + chance(i) * 0.3, 0.82 + chance(i + 3) * 0.25, 1 + chance(i + 6) * 0.25], turn: [0, i * 1.7, 0] }, r > 1 ? 6 : 3))
/** The shrine of the fishermen on top of the rocks. Its front faces +z before it is turned. */
export const shrine = () => [
  ...hall(5.6, 4.2, { base: 0.45, wall: '#e6c987', wood: '#7a2f22', doors: '#8a4a2c', bays: 3, porch: 1.4, high: 2.7, roof: 1.5, tile: '#a5583c', curl: 0.3 }), box(2, 0.42, 0.06, '#a8322a', { at: [0, 2.95, 2.2] }), box(2.1, 0.05, 0.07, '#d3a544', { at: [0, 3.18, 2.2] }), box(2.1, 0.05, 0.07, '#d3a544', { at: [0, 2.72, 2.2] }),
  turned([[0, 0], [0.26, 0], [0.2, 0.1], [0.16, 0.3], [0.3, 0.55], [0.28, 0.72], [0.24, 0.72], [0, 0.66]], '#8f7a4a', { at: [0, 0, 4.2], surface: 'stone' }, 18), ...range(5, (i) => rod(0.005, 0.005, 0.34, '#a8322a', { at: [(chance(i) - 0.5) * 0.2, 0.86, 4.2 + (chance(i + 5) - 0.5) * 0.2] }, 4)),
]

/** A quay of planks on posts, along z. */
export function pier(half: number, z0: number, z1: number, y: number): BufferGeometry[] {
  const long = Math.abs(z1 - z0), way = Math.sign(z1 - z0)
  return [
    box(half * 2, 0.12, long, '#9a7a58', { at: [0, y - 0.06, (z0 + z1) / 2], surface: 'planks', turn: [0, 0, 0] }), ...[-1, 1].map((k) => box(0.16, 0.24, long, WOOD, { at: [k * (half - 0.16), y - 0.22, (z0 + z1) / 2], surface: 'planks' })),
    ...range(Math.floor(long / 4) + 1, (i) => [-1, 1].map((k) => rod(0.12, 0.15, y + 4.4, '#5d4a38', { at: [k * (half - 0.12), (y - 4) / 2, z0 + way * i * 4], surface: 'bark' }, 8))).flat(),
  ]
}
/** Traps for crabs, piled up. */
export const traps = (count: number, seed: number): BufferGeometry[] => copies([...[0, 0.14, 0.28].map((y) => ring(0.32, 0.012, '#3f6f8a', { at: [0, y + 0.02, 0], turn: [Math.PI / 2, 0, 0] }, 16)), ...range(12, (i) => rod(0.005, 0.005, 0.3, '#4f7f56', { at: [Math.cos(i * 0.524) * 0.32, 0.16, Math.sin(i * 0.524) * 0.32] }, 4)), ...range(5, (i) => box(0.6, 0.004, 0.004, '#4f7f56', { at: [0, 0.31, (i - 2) * 0.11] }))], range(count, (i) => ({ at: [((i % 3) - 1) * 0.72 + (chance(i + seed) - 0.5) * 0.1, Math.floor(i / 6) * 0.32, (Math.floor(i / 3) % 2) * 0.7] as Vec3, turn: [0, i * 1.3, 0] as Vec3 })))

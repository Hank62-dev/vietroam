import type { BufferGeometry } from 'three'
import { ball, blob, box, cone, frustum, move, ring, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam, chance, range } from '@/shared/nature/models/build'
import { curvedRoof } from '@/shared/nature/models/temple'

const TIMBER = '#7a5c42', DARK = '#4c3a2c', SHINGLE = '#6b6258', STONE = '#8f8778', GAP = '#1d1a17', INDIGO = ['#1f2f58', '#243a6b', '#192647']

/** A house of planks under a low roof of wooden shingles. The front looks to +z. */
export const plankHouse = (w: number, d: number): BufferGeometry[] => [
  box(w + 1, 0.4, d + 2.6, STONE, { at: [0, 0.12, 0.6], surface: 'stone' }), box(w, 2.5, d, TIMBER, { at: [0, 1.55, 0], surface: 'planks' }), box(1.3, 1.95, 0.08, DARK, { at: [0, 1.3, d / 2 + 0.03], surface: 'planks' }), ...[-1, 1].flatMap((k) => [box(1, 0.7, 0.07, GAP, { at: [k * w * 0.3, 1.8, d / 2 + 0.02] }), ...range(4, (i) => box(0.05, 0.7, 0.1, DARK, { at: [k * w * 0.3 - 0.36 + i * 0.24, 1.8, d / 2 + 0.03] }))]),
  ...range(4, (i) => { const x = (i / 3 - 0.5) * (w - 0.3); return [rod(0.09, 0.1, 2.3, DARK, { at: [x, 1.4, d / 2 + 1.5], surface: 'trunk' }, 8), beam([x, 2.6, d / 2], [x, 2.5, d / 2 + 1.6], 0.1, DARK)] }).flat(), ...move(curvedRoof(w + 1.8, d + 4, 1.9, { tile: SHINGLE, curl: 0, ornament: null, under: DARK }), { at: [0, 2.7, 0.6] }),
  ...range(9, (i) => blob(0.13 + chance(i) * 0.07, STONE, { at: [(chance(i + 4) - 0.5) * w, 3.9 + chance(i + 9) * 0.5, (chance(i + 14) - 0.5) * 1.2], scale: [1, 0.6, 1] })),
  // Firewood under the eaves
  ...range(16, (i) => rod(0.07, 0.07, 0.8, '#8a6a48', { at: [-w / 2 + 0.6 + (i % 6) * 0.15, 0.42 + Math.floor(i / 6) * 0.14, d / 2 + 0.5], turn: [Math.PI / 2, 0, 0], surface: 'bark' }, 6)),
]

/** Hemp cloth dyed with indigo hangs up to dry next to the vats. */
export const dyeing = (at: Vec3, turn: number): BufferGeometry[] => move([
  ...[-2.4, 0, 2.4].map((x) => rod(0.045, 0.055, 2.3, '#a98a4a', { at: [x, 1.15, 0], surface: 'trunk' }, 8)), rod(0.035, 0.035, 5.4, '#a98a4a', { at: [0, 2.25, 0], turn: [0, 0, Math.PI / 2], surface: 'trunk' }, 8),
  ...range(6, (i) => { const x = -2.05 + i * 0.82, long = 1.5 + chance(i) * 0.4; return [...range(4, (k) => box(0.17, long, 0.02, INDIGO[(i + k) % 3]!, { at: [x + (k - 1.5) * 0.165, 2.22 - long / 2, 0.03 * Math.sin(k * 2 + i)], turn: [0, 0.25 * (k % 2 ? 1 : -1), 0] })), ...(i % 2 ? [box(0.66, 0.09, 0.03, '#dfe4ea', { at: [x, 2.22 - long + 0.2, 0.03] }), box(0.66, 0.04, 0.03, '#c0453a', { at: [x, 2.22 - long + 0.33, 0.03] })] : [])] }).flat(),
  ...[-1.6, -0.5].flatMap((x) => [turned([[0.3, 0], [0.42, 0.3], [0.44, 0.62], [0.4, 0.62], [0.36, 0.5], [0, 0.5]], '#6b4a34', { at: [x, 0, 1.3], surface: 'planks' }, 18), rod(0.37, 0.37, 0.02, '#141d38', { at: [x, 0.52, 1.3], surface: 'broth' }, 18), rod(0.02, 0.02, 1, '#a98a4a', { at: [x + 0.1, 0.8, 1.3], turn: [0.25, 0, 0.2] }, 6)]),
  // A loom
  ...[-0.5, 0.5].flatMap((z) => [0.9, 2.3].map((x) => rod(0.04, 0.05, 1.5, DARK, { at: [x, 0.75, 1.5 + z] }, 7))), ...[-0.5, 0.5].map((z) => box(1.5, 0.06, 0.06, DARK, { at: [1.6, 1.45, 1.5 + z] })), ...[-0.5, 0.5].map((z) => box(1.5, 0.06, 0.06, DARK, { at: [1.6, 0.7, 1.5 + z] })), box(1.35, 0.012, 0.6, '#e5dcc4', { at: [1.6, 0.78, 1.5] }), box(0.4, 0.016, 0.6, '#2a3f72', { at: [1.15, 0.782, 1.5] }), rod(0.06, 0.06, 1, '#8a6a48', { at: [2.3, 0.8, 1.5], turn: [Math.PI / 2, 0, 0] }, 9),
], { at, turn: [0, turn, 0] })

/** The stone church: a nave with pointed windows, and a square tower with a spire in front. The tower looks to +z. */
export function stoneChurch(): BufferGeometry[] {
  const W = 9.6, L = 24, H = 7
  const window_ = (w: number, h: number) => [box(w, h, 0.12, '#33424a', { at: [0, h / 2, 0] }), rod(w * 0.5, w * 0.5, 0.12, '#33424a', { at: [0, h, 0], turn: [Math.PI / 2, 0, 0], scale: [1, 1, 1.5] }, 14), ring(w * 0.55, 0.07, '#b9b09c', { at: [0, h, 0.04], scale: [1, 1.5, 1] }, 14, Math.PI), ...[-1, 1].map((k) => box(0.12, h, 0.18, '#b9b09c', { at: [k * w * 0.55, h / 2, 0.02] })), box(0.05, h * 1.3, 0.13, '#c9c0ac', { at: [0, h * 0.65, 0.025] })]
  return [
    box(W + 1, 0.5, L + 5, STONE, { at: [0, 0.2, -L / 2 + 1], surface: 'stone' }), box(W, H, L, STONE, { at: [0, H / 2, -L / 2], surface: 'stone' }), frustum(W + 1.2, L + 1, 0.3, L + 1, 4.6, '#8a4a38', { at: [0, H, -L / 2], surface: 'roof' }), ...[0, -L].map((z) => frustum(W, 0.5, 0.3, 0.5, 4.3, STONE, { at: [0, H, z + (z ? 0.26 : -0.26)], surface: 'stone' })),
    box(17, H - 0.4, 6.4, STONE, { at: [0, H / 2 - 0.2, -L * 0.72], surface: 'stone' }), frustum(17.6, 7.4, 17.6, 0.3, 3.6, '#8a4a38', { at: [0, H - 0.4, -L * 0.72], surface: 'roof' }),
    ...[-1, 1].flatMap((k) => range(4, (i) => { const z = -3.2 - i * 3.7; return [...move(window_(0.95, 2.6), { at: [k * (W / 2 + 0.02), 2, z], turn: [0, (k * Math.PI) / 2, 0] }), frustum(0.7, 0.9, 0.7, 0.4, H - 1, STONE, { at: [k * (W / 2 + 0.3), 0.3, z - 1.85], surface: 'stone' })] })).flat(),
    // The tower
    box(5, 13, 5, STONE, { at: [0, 6.5, 2.2], surface: 'stone' }), ...range(3, (i) => box(5.3, 0.22, 5.3, '#a9a08d', { at: [0, 5 + i * 4, 2.2], surface: 'concrete' })), ...[0, 1, 2, 3].flatMap((k) => move(move(window_(1.1, 1.9), { at: [0, 9.9, 2.52] }), { turn: [0, (k * Math.PI) / 2, 0] }).map((piece) => piece.translate(0, 0, 2.2))),
    ...move(window_(1.5, 2.6), { at: [0, 0.4, 4.74] }), box(1.4, 2.6, 0.14, '#4c2f22', { at: [0, 1.7, 4.76], surface: 'planks' }), rod(0.85, 0.85, 0.1, '#2b3c48', { at: [0, 6.9, 4.72], turn: [Math.PI / 2, 0, 0] }, 24), ring(0.9, 0.1, '#b9b09c', { at: [0, 6.9, 4.76] }, 26), ...range(4, (i) => box(1.7, 0.05, 0.12, '#b9b09c', { at: [0, 6.9, 4.74], turn: [0, 0, (i * Math.PI) / 4] })),
    frustum(5.6, 5.6, 0.12, 0.12, 6.4, '#7a4436', { at: [0, 13, 2.2], surface: 'roof' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => cone(0.4, 1.6, STONE, { at: [a * 2.3, 13.8, 2.2 + b * 2.3] }, 8))), box(0.1, 1.7, 0.1, '#e8e4da', { at: [0, 20, 2.2] }), box(0.8, 0.1, 0.1, '#e8e4da', { at: [0, 20.3, 2.2] }),
  ]
}

/** A hanging bridge of planks on two ropes, along z. */
export function hangingBridge(x: number, y: number, [z0, z1]: [number, number]): BufferGeometry[] {
  const long = z0 - z1, at = (t: number) => z0 - long * t, high = (t: number) => y + 0.35 + 2 * (t * 2 - 1) ** 2
  return [
    ...range(Math.round(long / 0.32), (i) => box(1.9, 0.06, 0.26, ['#8a6d4c', '#7d6143', '#967857'][i % 3]!, { at: [x, y - 0.03, z0 - 0.16 - i * 0.32], turn: [0, (chance(i) - 0.5) * 0.04, 0], surface: 'planks' })),
    ...[-1, 1].flatMap((k) => [beam([x + k * 0.85, y - 0.12, z0], [x + k * 0.85, y - 0.12, z1], 0.08, '#4a4038'), ...range(16, (i) => beam([x + k * 1, high(i / 16), at(i / 16)], [x + k * 1, high((i + 1) / 16), at((i + 1) / 16)], 0.055, '#4a4038')), ...range(15, (i) => { const t = (i + 1) / 16; return beam([x + k * 1, high(t), at(t)], [x + k * 0.9, y, at(t)], 0.025, '#5a5048') }), ...[z0 + 0.1, z1 - 0.1].flatMap((z) => [rod(0.16, 0.2, 3.4, DARK, { at: [x + k * 1.05, y + 1.1, z], surface: 'trunk' }, 10)])]), ...[z0 + 0.1, z1 - 0.1].map((z) => box(2.6, 0.18, 0.2, DARK, { at: [x, y + 2.7, z] })),
  ]
}

/** A water wheel of bamboo, 2.3 m in radius, around the z axis. */
export const waterWheel = (): BufferGeometry[] => [
  ...[-0.35, 0.35].flatMap((z) => [ring(2.3, 0.05, '#a98a4a', { at: [0, 0, z] }, 36), ring(1.5, 0.035, '#a98a4a', { at: [0, 0, z] }, 30), ...range(16, (i) => { const a = (i / 16) * Math.PI * 2; return beam([0, 0, z * 0.4], [Math.cos(a) * 2.3, Math.sin(a) * 2.3, z], 0.05, '#8f743c') })]), rod(0.13, 0.13, 1.7, DARK, { turn: [Math.PI / 2, 0, 0] }, 10),
  ...range(16, (i) => { const a = (i / 16) * Math.PI * 2; return [box(0.5, 0.03, 0.8, '#b99a58', { at: [Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0], turn: [0, 0, a] }), rod(0.06, 0.06, 0.55, '#8fa04a', { at: [Math.cos(a) * 2.36, Math.sin(a) * 2.36, 0.46], turn: [Math.PI / 2 - 0.4, 0, a] }, 7)] }).flat(),
]
/** Grill with sticks of meat and tubes of bamboo rice. */
export const grill = ([x, y, z]: Vec3): BufferGeometry[] => move([box(2, 0.8, 0.75, '#6f5a45', { at: [0, 0.4, 0], surface: 'planks' }), box(1.2, 0.18, 0.45, '#2c2f31', { at: [0.3, 0.9, 0] }), box(1.1, 0.02, 0.36, '#ff6a2a', { at: [0.3, 1, 0], surface: 'lamp' }), ...range(8, (i) => [rod(0.006, 0.006, 0.6, '#c9a56a', { at: [-0.1 + i * 0.11, 1.05, 0], turn: [Math.PI / 2, 0, 0] }, 4), ...range(4, (k) => box(0.045, 0.035, 0.06, k % 2 ? '#8f4a28' : '#b0683a', { at: [-0.1 + i * 0.11, 1.05, -0.13 + k * 0.08] }))]).flat(), ...range(7, (i) => rod(0.035, 0.035, 0.5, i % 2 ? '#7f8f45' : '#9a8a50', { at: [-0.75 + (i % 4) * 0.08, 0.86 + Math.floor(i / 4) * 0.07, 0], turn: [Math.PI / 2, 0, 0], surface: 'trunk' }, 9))], { at: [x, y, z] })
export const pumpkins = (at: Vec3): BufferGeometry[] => range(5, (i) => ball(0.16, i % 2 ? '#d08a3a' : '#7f9a4a', { at: [at[0] + (i % 3) * 0.3, at[1] + 0.12, at[2] + Math.floor(i / 3) * 0.3], scale: [1, 0.72, 1] }, 10))

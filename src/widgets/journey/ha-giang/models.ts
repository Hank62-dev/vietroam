import type { BufferGeometry } from 'three'
import { ball, blob, box, move, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam, chance, range } from '@/shared/nature/models/build'
import { curvedRoof } from '@/shared/nature/models/temple'

const EARTH = '#c08f52', TIMBER = '#5b4330', TILE = '#5d5a56', ROCK = ['#8f8b80', '#7d7a71', '#a09b8e']

/** A house of the Mông: walls of rammed earth, three bays with a door and two windows, a porch with maize under the eaves. The front looks to +z. */
export const earthHouse = (w: number, d: number): BufferGeometry[] => [
  box(w + 1.4, 0.4, d + 3.4, '#8f8b80', { at: [0, 0.1, 0.9], surface: 'stone' }), box(w, 3.1, d, EARTH, { at: [0, 1.85, 0], surface: 'plaster' }), ...range(5, (i) => box(w + 0.015, 0.025, d + 0.015, '#a87a44', { at: [0, 0.9 + i * 0.55, 0] })),
  box(1.5, 2.2, 0.1, TIMBER, { at: [0, 1.4, d / 2 + 0.02], surface: 'planks' }), box(0.03, 2.2, 0.12, '#2a1f17', { at: [0, 1.4, d / 2 + 0.03] }), ...[-1, 1].flatMap((k) => [box(0.12, 2.35, 0.16, '#463324', { at: [k * 0.82, 1.45, d / 2 + 0.03] }), box(0.95, 0.95, 0.1, '#33271d', { at: [k * w * 0.32, 1.95, d / 2 + 0.02] }), ...range(5, (i) => box(0.05, 0.95, 0.12, TIMBER, { at: [k * w * 0.32 - 0.38 + i * 0.19, 1.95, d / 2 + 0.03] }))]), box(1.8, 0.14, 0.18, '#463324', { at: [0, 2.6, d / 2 + 0.03] }),
  ...range(4, (i) => { const x = (i / 3 - 0.5) * (w - 0.4); return [rod(0.1, 0.12, 2.9, TIMBER, { at: [x, 1.7, d / 2 + 2], surface: 'trunk' }, 9), blob(0.2, ROCK[0]!, { at: [x, 0.32, d / 2 + 2], scale: [1, 0.6, 1] }), beam([x, 3.1, d / 2], [x, 3, d / 2 + 2.1], 0.12, TIMBER)] }).flat(), beam([-w / 2, 3.12, d / 2 + 2], [w / 2, 3.12, d / 2 + 2], 0.14, TIMBER),
  ...move(curvedRoof(w + 2, d + 5, 2.5, { tile: TILE, curl: 0.12, ornament: null, under: TIMBER }), { at: [0, 3.2, 0.9] }),
  // Maize that dries under the roof
  ...range(9, (i) => { const x = (i / 8 - 0.5) * (w - 1.6); return i === 4 ? [] : range(14, (k) => rod(0.026, 0.034, 0.17, k % 5 ? '#e5a92f' : '#c9812a', { at: [x + Math.cos(k * 2.4) * 0.07, 2.86 - Math.floor(k / 3) * 0.13, d / 2 + 1.9 + Math.sin(k * 2.4) * 0.07], turn: [0.3 * Math.sin(k), 0, 0.3 * Math.cos(k)] }, 6)) }).flat(),
]

/** A wall of loose stones laid one on the other, without mortar. */
export const dryWall = (a: Vec3, b: Vec3, high = 0.95): BufferGeometry[] => {
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]), count = Math.round(long / 0.4), rows = Math.round(high / 0.21)
  return range(rows, (r) => range(count, (i) => { const t = (i + 0.5 + (r % 2) * 0.4) / (count + 0.4), k = i * 7 + r * 31 + Math.round(a[0] * 3); return blob(0.21 + chance(k) * 0.08, ROCK[k % 3 < 0 ? 0 : k % 3]!, { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.1 + r * 0.21, a[2] + (b[2] - a[2]) * t], turn: [k, k * 2, 0], scale: [1, 0.62, 1.05], surface: 'concrete' }) })).flat()
}

/** A basket for the back, woven, with two straps and whatever is in it. */
export const basket = (at: Vec3, load: 'corn' | 'greens' | 'none' = 'none'): BufferGeometry[] => move([
  turned([[0.13, 0], [0.16, 0.12], [0.25, 0.5], [0.28, 0.56], [0.26, 0.55], [0.2, 0.3], [0, 0.28]], '#b98f52', { surface: 'planks' }, 14), ...[0.14, 0.3, 0.46].map((y) => rod(0.165 + y * 0.2, 0.16 + y * 0.2, 0.025, '#8f6a38', { at: [0, y, 0] }, 14)),
  ...(load === 'none' ? [] : range(load === 'corn' ? 14 : 18, (i) => (load === 'corn' ? rod(0.03, 0.035, 0.18, '#e5b03a', { at: [Math.cos(i * 2.4) * 0.14, 0.55, Math.sin(i * 2.4) * 0.14], turn: [i, 0, i * 2] }, 6) : ball(0.09, i % 2 ? '#4f7f38' : '#6b9a45', { at: [Math.cos(i * 2.4) * 0.15, 0.56 + chance(i) * 0.1, Math.sin(i * 2.4) * 0.15], scale: [1, 0.7, 1] }, 6)))),
], { at })

/** Buckwheat in flower: red stems with white and pink heads. The leaves below are plants of their own. */
export const buckwheat = (at: Vec3, seed: number): BufferGeometry[] => {
  const high = 0.34 + chance(seed) * 0.2, [x, y, z] = at
  const out = (i: number) => 0.06 + chance(seed + i * 5) * 0.2
  return [
    rod(0.008, 0.012, high, '#a8504a', { at: [x, y + high / 2, z] }, 3),
    ...range(7, (i) => blob(0.045 + chance(seed + i) * 0.035, ['#f3c9d6', '#e79ab8', '#fbeef0', '#d9749c'][(seed + i) % 4]!, { at: [x + Math.cos(i * 1.9 + seed) * out(i), y + high + (chance(seed * 3 + i) - 0.55) * 0.16, z + Math.sin(i * 1.9 + seed) * out(i)], turn: [i, seed, 0] }, 0)),
  ]
}
/** The stone of the road, with the letters left to a sign. */
export const milestone = (at: Vec3, turn: number): BufferGeometry[] => move([box(3.6, 0.35, 1.6, '#8f8b80', { at: [0, 0.17, 0], surface: 'stone' }), box(2.7, 1.9, 0.38, '#6f6c66', { at: [0, 1.25, 0], surface: 'concrete' }), ...range(9, (i) => blob(0.34, ROCK[i % 3]!, { at: [-1.35 + i * 0.34, 2.18 + 0.18 * Math.sin(i * 1.7), 0], turn: [i, i, 0], scale: [1, 0.6, 0.6], surface: 'concrete' }))], { at, turn: [0, turn, 0] })

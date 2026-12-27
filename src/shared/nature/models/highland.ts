import type { BufferGeometry } from 'three'
import { ball, box, move, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boulder } from './boulder'
import { chance, range } from './build'

// What stands about in the villages of the highlands.
const BAMBOO = '#a98852', BRONZE = '#8a6a34'

/** Cherries drying on a mat, raked into furrows. */
export const drying = ([x, y, z]: Vec3, w: number, d: number, colors: readonly string[]): BufferGeometry[] => [box(w, 0.03, d, '#b8a47c', { at: [x, y + 0.02, z] }), ...range(Math.round(d / 0.3), (i) => rod(0.08, 0.1, w - 0.3, colors[i % colors.length]!, { at: [x, y + 0.04, z - d / 2 + 0.18 + i * 0.3], turn: [0, 0, Math.PI / 2], scale: [0.6, 1, 1.3], surface: 'concrete' }, 7))]
export const sacks = (at: Vec3, count: number): BufferGeometry[] => range(count, (i) => { const row = i % 4, layer = Math.floor(i / 4); return ball(0.36, ['#b79a6a', '#a98c5e', '#c2a779'][i % 3]!, { at: [at[0] + row * 0.62 + layer * 0.2, at[1] + 0.22 + layer * 0.4, at[2] + (chance(i) - 0.5) * 0.12], scale: [0.85, 0.62, 1.25], turn: [0, (chance(i + 7) - 0.5) * 0.3, 0] }, 10) })
/** A mortar with two pestles. */
export const mortar = (at: Vec3): BufferGeometry[] => move([turned([[0.26, 0], [0.18, 0.2], [0.27, 0.62], [0.23, 0.62], [0.05, 0.3], [0, 0.3]], '#6d4b30', { surface: 'trunk' }, 16), rod(0.045, 0.045, 1.7, '#8d6a48', { at: [0.12, 1, 0], turn: [0, 0, -0.16], surface: 'trunk' }, 8)], { at })
/** Logs burn in the yard at night. */
export const campfire = (at: Vec3): BufferGeometry[] => move([...range(9, (i) => ball(0.17, '#6a645c', { at: [Math.cos(i * 0.7) * 0.85, 0.05, Math.sin(i * 0.7) * 0.85], scale: [1, 0.7, 1] }, 7)), ...range(6, (i) => rod(0.07, 0.09, 1.2, '#3a2a20', { at: [Math.cos(i * 1.05) * 0.26, 0.36, Math.sin(i * 1.05) * 0.26], turn: [Math.sin(i * 1.05) * -0.6, 0, Math.cos(i * 1.05) * 0.6], surface: 'bark' }, 7))], { at })

export const SPOUTS = range(5, (i) => -2.4 + i * 1.2)
/** Water comes out of a bank of stones through bamboo pipes. The front looks to +x. */
export const spring = (at: Vec3): BufferGeometry[] => move([
  ...range(46, (i) => { const r = 0.32 + chance(i) * 0.26; return boulder(r * 1.15, i, ['#6d685f', '#7a756b', '#615c54'][i % 3]!, { at: [-0.35 - chance(i + 9) * 0.5, 0.15 + Math.floor(i / 12) * 0.48, -3.3 + (i % 12) * 0.6 + chance(i + 4) * 0.2], scale: [1, 0.8, 1.15], turn: [0, i, 0] }, 2) }),
  ...SPOUTS.map((z) => rod(0.06, 0.06, 1.1, BAMBOO, { at: [0.25, 1.32, z], turn: [0, 0, Math.PI / 2 - 0.12] }, 8)), box(1.2, 0.08, 6.6, '#5d594f', { at: [0.7, 0.03, 0], surface: 'stone' }), ...[0.12, 1.3].map((x) => box(0.14, 0.24, 6.6, '#7a756b', { at: [x, 0.1, 0], surface: 'stone' })), box(1.05, 0.04, 6.4, '#46565a', { at: [0.7, 0.12, 0], surface: 'pool' }),
  ...range(4, (i) => turned([[0.05, 0], [0.13, 0.08], [0.14, 0.2], [0.05, 0.36], [0.045, 0.44], [0, 0.44]], '#8a5a30', { at: [1.8 + (i % 2) * 0.35, 0, -1.6 + i * 0.4] }, 12)),
], { at })

/** It hangs with its face towards +x. */
export const gong = (r: number, at: Vec3, boss = true) => move([turned([[0, 0.05], [r * 0.24, boss ? 0.05 : 0.035], [r * 0.3, 0.03], [r * 0.9, 0.03], [r, 0.02], [r * 1.02, -0.06], [r * 0.97, -0.06], [r * 0.94, 0.005], [0, 0.005]], BRONZE, { surface: 'steel' }, 28), ...(boss ? [ball(r * 0.22, '#a5843f', { at: [0, 0.045, 0], scale: [1, 0.7, 1], surface: 'steel' }, 12)] : [])], { at, turn: [0, 0, -Math.PI / 2] })
/** Rice wine ferments in it; the long straws stand in the one that is open. */
export const jar = (at: Vec3, color = '#4a3a2a', open = false): BufferGeometry[] => [
  turned([[0.14, 0], [0.25, 0.2], [0.28, 0.42], [0.2, 0.62], [0.13, 0.7], [0.17, 0.76], [0.12, 0.76], [0.1, 0.66], [0, 0.66]], color, { at }, 18),
  ...(open ? range(2, (i) => rod(0.012, 0.012, 1.3, BAMBOO, { at: [at[0] + (i ? -0.12 : 0.12), at[1] + 1.1, at[2]], turn: [0.1, 0, i ? 0.35 : -0.35] }, 5)) : []),
]

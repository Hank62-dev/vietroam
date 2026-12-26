import { BufferAttribute, BufferGeometry } from 'three'
import { ball, box, loft, move, piece, ring, rod, slab, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boulder } from '@/shared/nature/models/boulder'
import { beam, chance, range } from '@/shared/nature/models/build'
import { BROW, POOL } from './land'

const DARK = '#4a3324', PLANK = '#7d5b3c', BAMBOO = '#a98852', THATCH = ['#8f7a55', '#836e4b', '#9a865f'], BRONZE = '#8a6a34'

// ——— The long house ———
/** How high its floor lies, how wide it is, and how deep the open porch. */
export const DECK = 1.3, WIDE = 6, PORCH = 4.4
/** Up the stair of the main house: from the yard to the floor. */
export const STAIR = { x: -1.3, long: 2.4 }

/** Hewn from one thick plank. The one for guests ends in a bow like a boat's, with a crescent moon and two breasts: the house belongs to its mother. */
const stair = (x: number, wide: number, carved: boolean) => move([
  slab([[0, -0.1], [0.34, -0.1], [STAIR.long + 0.06, DECK - 0.02], [STAIR.long + 0.06, DECK + 0.1], [STAIR.long - 0.2, DECK + 0.1]], wide, PLANK, { turn: [0, Math.PI / 2, 0], surface: 'trunk' }), ...range(7, (i) => box(wide, 0.07, 0.3, '#8d6a48', { at: [0, ((i + 0.55) / 7) * DECK, -((i + 0.6) / 7) * STAIR.long], surface: 'trunk' })),
  ...(carved ? [
    loft([[-0.36, -0.16], [-0.3, 0.3], [-0.2, 0.62], [-0.07, 0.86]].map(([half, up], i): Vec3[] => { const z = -STAIR.long - 0.1 + i * i * 0.05; return [[half!, DECK + up!, z + 0.09], [-half!, DECK + up!, z + 0.09], [-half!, DECK + up!, z - 0.06], [half!, DECK + up!, z - 0.06], [half!, DECK + up!, z + 0.09]] }), PLANK, { surface: 'trunk' }),
    ...[-1, 1].map((k) => ball(0.085, '#8d6a48', { at: [k * 0.12, DECK + 0.2, -STAIR.long + 0.04] }, 14)), ring(0.1, 0.022, '#8d6a48', { at: [0, DECK + 0.52, -STAIR.long + 0.07], turn: [0, 0, Math.PI * 1.1] }, 14, Math.PI * 0.8),
  ] : []),
], { at: [x, 0, STAIR.long] })

/** Stands on posts, its front at z = 0 and the rest behind it (-z). The ridge is longer than the eaves, like the gunwale of a boat. */
export function longHouse(long: number, seed: number, open = false): BufferGeometry[] {
  const end = -long, top = 3.5, eaves = 3.2, ridge = 6.7, half = WIDE / 2, bays = Math.round((long - PORCH) / 2.4), bay = (long - PORCH) / bays
  const roof = (k: 1 | -1, drop: number) => range(8, (i): Vec3[] => { const t = i / 7, lean = 1.5 * t, x = k * ((half + 0.85) * (1 - t) ** 0.92 + 0.04), y = eaves + (ridge - eaves) * t - drop; return range(13, (j): Vec3 => { const z = 0.7 + lean + ((end - 1.4 - 2 * lean) * j) / 12; return [x, y + 0.05 * Math.sin(j * 2.3 + i + seed) * (1 - t), z] }) })
  const wallAt = (x: number, z: number, wide: number, low: number, high: number) => { const k = Math.sign(x); return box(0.07, high - low, wide, PLANK, { at: [x + k * 0.1 * ((low + high) / 2 - DECK), (low + high) / 2, z], turn: [0, 0, -k * 0.1], surface: 'planks' }) }
  const gable = (z: number) => slab([[-half - 0.1, top - 0.1], [half + 0.1, top - 0.1], [0.12, ridge - 0.35], [-0.12, ridge - 0.35]], 0.06, BAMBOO, { at: [0, 0, z], surface: 'planks' })
  return [
    ...range(Math.round(long / 2.9) + 1, (i) => { const z = -0.3 + ((end + 0.6) * i) / Math.round(long / 2.9); return [-1, 0, 1].map((k) => rod(0.13, 0.15, k ? top : DECK, DARK, { at: [k * (half - 0.25), (k ? top : DECK) / 2 - 0.05, z], surface: 'trunk' }, 9)) }).flat(),
    box(WIDE, 0.12, long, '#8a6846', { at: [0, DECK - 0.06, end / 2], surface: 'planks' }), ...[-1, 1].map((k) => box(0.14, 0.2, long, DARK, { at: [k * half, DECK - 0.18, end / 2], surface: 'trunk' })),
    // Walls lean outwards, with a window in every second bay
    ...[-1, 1].flatMap((k) => range(bays, (i) => { const z = -PORCH - bay * (i + 0.5); return i % 2 ? [wallAt(k * half, z, bay, DECK, DECK + 0.85), wallAt(k * half, z, bay, DECK + 1.75, top)] : [wallAt(k * half, z, bay, DECK, top)] }).flat()),
    ...[-1, 1].map((k) => box(half - 0.65, top - DECK, 0.07, PLANK, { at: [k * (half + 0.65) / 2, (top + DECK) / 2, -PORCH], surface: 'planks' })), box(1.4, 0.3, 0.07, PLANK, { at: [0, top - 0.15, -PORCH], surface: 'planks' }), ...(open ? [] : [box(1.3, top - DECK - 0.3, 0.05, DARK, { at: [0, (top + DECK - 0.3) / 2, -PORCH - 0.03], surface: 'planks' })]), box(WIDE, top - DECK, 0.07, PLANK, { at: [0, (top + DECK) / 2, end + 0.05], surface: 'planks' }), gable(-PORCH), gable(end + 0.05),
    ...[1, -1].flatMap((k) => { const rows = roof(k as 1 | -1, 0), under = roof(k as 1 | -1, 0.16); return [loft(k > 0 ? rows : rows.map((row) => row.slice().reverse()), THATCH[seed % 3]!, { surface: 'rice' }), loft(k > 0 ? under.map((row) => row.slice().reverse()) : under, '#5f4c33', { surface: 'rice' }), beam([k * (half + 0.86), eaves - 0.06, 0.75], [k * (half + 0.86), eaves - 0.06, end - 0.75], 0.2, THATCH[(seed + 1) % 3]!)] }),
    rod(0.13, 0.13, long + 4.8, '#6f5c3f', { at: [0, ridge + 0.02, end / 2], turn: [Math.PI / 2, 0, 0], surface: 'trunk' }, 8), ...range(Math.round(long / 3), (i) => beam([-half + 0.1, top, -1 - i * 3], [half - 0.1, top, -1 - i * 3], 0.12, DARK)),
    // A rail of bamboo around the porch
    ...[-1, 1].flatMap((k) => [0.45, 0.85].map((y) => beam([k * (half - 0.1), DECK + y, -0.15], [k * (half - 0.1), DECK + y, -PORCH], 0.05, BAMBOO))), ...[0.45, 0.85].flatMap((y) => [beam([-half + 0.1, DECK + y, -0.12], [STAIR.x - 0.6, DECK + y, -0.12], 0.05, BAMBOO), beam([STAIR.x + 0.6, DECK + y, -0.12], [1.3, DECK + y, -0.12], 0.05, BAMBOO)]),
    ...stair(STAIR.x, 0.86, true), ...stair(1.85, 0.46, false),
    // Logs under the floor
    ...range(18, (i) => rod(0.08, 0.08, 1.1, '#8a6a48', { at: [half - 0.7 - (i % 6) * 0.17, 0.1 + Math.floor(i / 6) * 0.16, -7], turn: [Math.PI / 2, 0, 0], surface: 'bark' }, 6)),
  ]
}

const gong = (r: number, at: Vec3, boss = true) => move([turned([[0, 0.05], [r * 0.24, boss ? 0.05 : 0.035], [r * 0.3, 0.03], [r * 0.9, 0.03], [r, 0.02], [r * 1.02, -0.06], [r * 0.97, -0.06], [r * 0.94, 0.005], [0, 0.005]], BRONZE, { surface: 'steel' }, 28), ...(boss ? [ball(r * 0.22, '#a5843f', { at: [0, 0.045, 0], scale: [1, 0.7, 1], surface: 'steel' }, 12)] : [])], { at, turn: [0, 0, -Math.PI / 2] })
/** Where the gongs hang, in the main house. */
export const GONGS_AT = { x: -2.35, z: -8.6 }
/** What is inside: the long bench hewn from one trunk, jars of rice wine, a hearth, gongs and a drum. */
export const household = (): BufferGeometry[] => [
  box(0.72, 0.1, 9, '#6d4b30', { at: [2.3, DECK + 0.42, -11.5], surface: 'trunk' }), ...range(4, (i) => box(0.6, 0.38, 0.22, DARK, { at: [2.3, DECK + 0.19, -7.6 - i * 2.6], surface: 'trunk' })),
  beam([GONGS_AT.x, DECK + 1.85, -5.6], [GONGS_AT.x, DECK + 1.85, -11.6], 0.09, DARK), ...[0.5, 0.42, 0.36, 0.3, 0.26, 0.22].flatMap((r, i) => { const z = -6.2 - i * 0.98; return [...gong(r, [GONGS_AT.x + 0.06, DECK + 1.3, z], i < 3), ...[-0.1, 0.1].map((aside) => beam([GONGS_AT.x, DECK + 1.3 + r * 0.9, z + aside], [GONGS_AT.x, DECK + 1.85, z + aside], 0.015, '#d8c9a0'))] }),
  ...range(5, (i) => { const at: Vec3 = [-2.3, DECK, -13 - i * 0.72]; return [turned([[0.14, 0], [0.25, 0.2], [0.28, 0.42], [0.2, 0.62], [0.13, 0.7], [0.17, 0.76], [0.12, 0.76], [0.1, 0.66], [0, 0.66]], ['#4a3a2a', '#5b4026', '#3a3f35'][i % 3]!, { at }, 18), ...(i % 2 ? [] : [rod(0.012, 0.012, 1.3, BAMBOO, { at: [at[0] + 0.12, DECK + 1.1, at[2]], turn: [0.1, 0, -0.35] }, 5)])] }).flat(),
  box(1.5, 0.1, 1.5, '#5a4636', { at: [0, DECK + 0.05, -10], surface: 'planks' }), box(1.3, 0.03, 1.3, '#8a857c', { at: [0, DECK + 0.11, -10] }), ...range(3, (i) => ball(0.12, '#6a645c', { at: [Math.cos(i * 2.1) * 0.27, DECK + 0.18, -10 + Math.sin(i * 2.1) * 0.27] }, 8)), ball(0.17, '#e8622a', { at: [0, DECK + 0.1, -10], scale: [1, 0.35, 1], surface: 'lamp' }, 8), turned([[0, 0], [0.2, 0.03], [0.26, 0.16], [0.2, 0.28], [0.22, 0.31], [0, 0.31]], '#26221e', { at: [0, DECK + 0.27, -10] }, 16),
  rod(0.44, 0.44, 1, '#6a4a2e', { at: [1.6, DECK + 0.62, -5.4], turn: [0, 0, Math.PI / 2], surface: 'planks' }, 24), ...[-1, 1].map((k) => rod(0.45, 0.45, 0.03, '#d9c7a0', { at: [1.6 + k * 0.51, DECK + 0.62, -5.4], turn: [0, 0, Math.PI / 2] }, 24)), box(0.9, 0.2, 0.7, DARK, { at: [1.6, DECK + 0.1, -5.4], surface: 'trunk' }),
  ...range(3, (i) => box(1.5, 0.02, 0.9, ['#7a2620', '#1f2a3a', '#7a2620'][i]!, { at: [0.2, DECK + 0.01, -13.4 - i * 2.2], surface: 'stripes' })),
]

// ——— Coffee ———
/** Cherries drying on a mat, raked into furrows. */
export const drying = ([x, y, z]: Vec3, w: number, d: number, colors: readonly string[]): BufferGeometry[] => [box(w, 0.03, d, '#b8a47c', { at: [x, y + 0.02, z] }), ...range(Math.round(d / 0.3), (i) => rod(0.08, 0.1, w - 0.3, colors[i % colors.length]!, { at: [x, y + 0.04, z - d / 2 + 0.18 + i * 0.3], turn: [0, 0, Math.PI / 2], scale: [0.6, 1, 1.3], surface: 'concrete' }, 7))]
export const sacks = (at: Vec3, count: number): BufferGeometry[] => range(count, (i) => { const row = i % 4, layer = Math.floor(i / 4); return ball(0.36, ['#b79a6a', '#a98c5e', '#c2a779'][i % 3]!, { at: [at[0] + row * 0.62 + layer * 0.2, at[1] + 0.22 + layer * 0.4, at[2] + (chance(i) - 0.5) * 0.12], scale: [0.85, 0.62, 1.25], turn: [0, (chance(i + 7) - 0.5) * 0.3, 0] }, 10) })
/** A mortar with two pestles. */
export const mortar = (at: Vec3): BufferGeometry[] => move([turned([[0.26, 0], [0.18, 0.2], [0.27, 0.62], [0.23, 0.62], [0.05, 0.3], [0, 0.3]], '#6d4b30', { surface: 'trunk' }, 16), rod(0.045, 0.045, 1.7, '#8d6a48', { at: [0.12, 1, 0], turn: [0, 0, -0.16], surface: 'trunk' }, 8)], { at })
/** Logs burn in the yard at night. */
export const campfire = (at: Vec3): BufferGeometry[] => move([...range(9, (i) => ball(0.17, '#6a645c', { at: [Math.cos(i * 0.7) * 0.85, 0.05, Math.sin(i * 0.7) * 0.85], scale: [1, 0.7, 1] }, 7)), ...range(6, (i) => rod(0.07, 0.09, 1.2, '#3a2a20', { at: [Math.cos(i * 1.05) * 0.26, 0.36, Math.sin(i * 1.05) * 0.26], turn: [Math.sin(i * 1.05) * -0.6, 0, Math.cos(i * 1.05) * 0.6], surface: 'bark' }, 7))], { at })

// ——— The spring ———
export const SPOUTS = range(5, (i) => -2.4 + i * 1.2)
/** Water comes out of a bank of stones through bamboo pipes. The front looks to +x. */
export const spring = (at: Vec3): BufferGeometry[] => move([
  ...range(46, (i) => { const r = 0.32 + chance(i) * 0.26; return boulder(r * 1.15, i, ['#6d685f', '#7a756b', '#615c54'][i % 3]!, { at: [-0.35 - chance(i + 9) * 0.5, 0.15 + Math.floor(i / 12) * 0.48, -3.3 + (i % 12) * 0.6 + chance(i + 4) * 0.2], scale: [1, 0.8, 1.15], turn: [0, i, 0] }, 2) }),
  ...SPOUTS.map((z) => rod(0.06, 0.06, 1.1, BAMBOO, { at: [0.25, 1.32, z], turn: [0, 0, Math.PI / 2 - 0.12] }, 8)), box(1.2, 0.08, 6.6, '#5d594f', { at: [0.7, 0.03, 0], surface: 'stone' }), ...[0.12, 1.3].map((x) => box(0.14, 0.24, 6.6, '#7a756b', { at: [x, 0.1, 0], surface: 'stone' })), box(1.05, 0.04, 6.4, '#46565a', { at: [0.7, 0.12, 0], surface: 'pool' }),
  ...range(4, (i) => turned([[0.05, 0], [0.13, 0.08], [0.14, 0.2], [0.05, 0.36], [0.045, 0.44], [0, 0.44]], '#8a5a30', { at: [1.8 + (i % 2) * 0.35, 0, -1.6 + i * 0.4] }, 12)),
], { at })

// ——— The falls ———
/** The edge the river falls from: `t` runs from west to east. */
export const browAt = (t: number, out = 0): [x: number, z: number] => { const a = Math.PI * (1.06 + 0.88 * t); return [POOL.x + (POOL.rx + 1.4 - out) * Math.cos(a), POOL.z + (POOL.rz + 1.4 - out) * Math.sin(a)] }
/** Curtains of water between columns of rock. */
export const CURTAINS: readonly (readonly [from: number, to: number])[] = [[0.07, 0.13], [0.17, 0.33], [0.36, 0.41], [0.44, 0.67], [0.7, 0.74], [0.78, 0.9]]
/** Basalt that cooled into columns, broken off at all heights. */
export const basalt = (): BufferGeometry[] => range(190, (i) => {
  const t = (i % 95) / 94, back = i >= 95, [x, z] = browAt(t + (back ? 0.005 : 0), back ? -2 : -0.3 - chance(i) * 0.7), wet = CURTAINS.some(([a, b]) => t > a - 0.01 && t < b + 0.01), high = back ? BROW + chance(i) * 1.1 : wet ? BROW - 0.4 - chance(i + 5) * 0.8 : BROW * (0.45 + chance(i + 5) * 0.55)
  return rod(0.95, 1.05, high + 3, ['#4d4b48', '#585550', '#45443f', '#625e55'][i % 4]!, { at: [x, high / 2 - 1.5, z], turn: [0, i, 0], surface: 'stone' }, 6)
})
export const boulders = (): BufferGeometry[] => range(70, (i) => { const t = 0.02 + ((i * 0.618) % 1) * 0.96, [x, z] = browAt(t, 1 + chance(i) * 3.4), r = 0.6 + chance(i + 3) ** 2 * 1.9; return boulder(r, i, ['#4a4844', '#57534c', '#3f3e3a'][i % 3]!, { at: [x, -0.4 + r * 0.25, z], scale: [1.2, 0.75, 1], turn: [0, i * 2, 0] }, 4) })

// ——— Elephants ———
type Section = [y: number, z: number, rx: number, ry: number]
/** A smooth skin around a line in the plane x = 0. */
function hide(sections: Section[], color: string, x = 0, sides = 18): BufferGeometry {
  // More sections in between, so that it bends softly
  const soft = sections.slice(1).flatMap((to, i) => { const from = sections[i]!, before = sections[i - 1] ?? from, after = sections[i + 2] ?? to; return range(4, (k): Section => { const t = k / 4; return from.map((v, n) => 0.5 * (2 * v + (to[n]! - before[n]!) * t + (2 * before[n]! - 5 * v + 4 * to[n]! - after[n]!) * t * t + (3 * v - before[n]! - 3 * to[n]! + after[n]!) * t ** 3)) as Section }) }).concat([sections.at(-1)!])
  const at: number[] = [], uv: number[] = [], index: number[] = []
  let long = 0
  for (const [i, [y, z, rx, ry]] of soft.entries()) {
    const [y0, z0] = soft[Math.max(i - 1, 0)]!, [y1, z1] = soft[Math.min(i + 1, soft.length - 1)]!, d = Math.hypot(y1 - y0, z1 - z0) || 1, up = -(z1 - z0) / d, out = (y1 - y0) / d
    if (i) long += Math.hypot(y - soft[i - 1]![0], z - soft[i - 1]![1])
    for (let k = 0; k <= sides; k++) { const a = (k / sides) * Math.PI * 2; at.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry * up, z + Math.sin(a) * ry * out); uv.push(a * rx, long) }
  }
  for (let i = 0; i + 1 < soft.length; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; index.push(a, a + 1, b, a + 1, b + 1, b) }
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); geometry.setIndex(index); geometry.computeVertexNormals()
  return piece(geometry, color, { surface: 'concrete' })
}
const SKIN = '#7b7169'
/** An Asian elephant 2.5 m high that looks to -z: the body with its legs and tail. */
export const elephantBody = (): BufferGeometry[] => [
  hide([[1.5, 1.52, 0.05, 0.05], [1.56, 1.42, 0.4, 0.46], [1.63, 1.05, 0.64, 0.7], [1.66, 0.45, 0.76, 0.82], [1.68, -0.1, 0.77, 0.84], [1.7, -0.6, 0.68, 0.76], [1.76, -1.02, 0.5, 0.6], [1.86, -1.35, 0.36, 0.44], [1.9, -1.5, 0.1, 0.1]], SKIN),
  ...[-1, 1].flatMap((k) => [hide([[1.75, -0.78, 0.2, 0.2], [1.4, -0.8, 0.27, 0.3], [0.95, -0.78, 0.21, 0.23], [0.55, -0.76, 0.18, 0.19], [0.2, -0.78, 0.19, 0.2], [0.02, -0.8, 0.22, 0.24], [0, -0.8, 0.02, 0.02]], SKIN, k * 0.42, 14), hide([[1.7, 1, 0.22, 0.24], [1.35, 1, 0.31, 0.38], [0.95, 1.06, 0.23, 0.26], [0.55, 1.14, 0.17, 0.18], [0.2, 1.1, 0.18, 0.19], [0.02, 1.08, 0.21, 0.23], [0, 1.08, 0.02, 0.02]], SKIN, k * 0.42, 14)]),
  hide([[1.75, 1.46, 0.06, 0.06], [1.4, 1.62, 0.045, 0.045], [0.95, 1.62, 0.03, 0.03], [0.75, 1.6, 0.045, 0.045]], '#665d56', 0, 8),
]
/** Head and trunk, around the neck. */
export const elephantHead = (tusks: boolean): BufferGeometry[] => [
  hide([[0, 0.25, 0.2, 0.2], [0.03, 0.05, 0.38, 0.42], [0.1, -0.28, 0.43, 0.52], [0.04, -0.6, 0.35, 0.44], [-0.14, -0.84, 0.23, 0.29], [-0.42, -1, 0.17, 0.18], [-0.85, -1.06, 0.13, 0.135], [-1.3, -1.02, 0.1, 0.1], [-1.6, -0.9, 0.08, 0.08], [-1.72, -0.72, 0.065, 0.06]], SKIN),
  ...[-1, 1].flatMap((k) => [ball(0.21, SKIN, { at: [k * 0.15, 0.46, -0.3], surface: 'concrete' }, 14), ball(0.03, '#1a1512', { at: [k * 0.345, 0.1, -0.62] }, 8), ball(0.07, '#6d645c', { at: [k * 0.31, 0.12, -0.6], scale: [0.6, 0.8, 1] }, 8), ...(tusks ? [hide([[-0.2, -0.72, 0.045, 0.045], [-0.42, -0.95, 0.04, 0.04], [-0.5, -1.2, 0.028, 0.028], [-0.46, -1.4, 0.006, 0.006]], '#e9e0c8', k * 0.24, 8)] : [])]), hide([[-0.2, -0.3, 0.2, 0.12], [-0.34, -0.6, 0.13, 0.08], [-0.4, -0.78, 0.04, 0.03]], SKIN, 0, 10),
]
/** One ear, hanging from x = 0 out to +x. */
export const elephantEar = (): BufferGeometry[] => { const outline: [number, number][] = [[0, 0.28], [0.22, 0.36], [0.46, 0.26], [0.56, 0.02], [0.5, -0.28], [0.3, -0.52], [0.14, -0.4], [0, -0.16]]; return [slab(outline, 0.045, '#867a70', { surface: 'concrete' })] }

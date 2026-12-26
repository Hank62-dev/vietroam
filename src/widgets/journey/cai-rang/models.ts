import type { BufferGeometry } from 'three'
import { ball, blob, box, cone, copies, frustum, loft, move, ring, rod, slab, soft, squared, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { sampan } from '@/shared/nature/models/boats'
import { beam, chance, range } from '@/shared/nature/models/build'

const WOOD = '#7a5236', DARK = '#3f2c20', BAMBOO = '#c2a05e', TIN = '#8f9a9c', RUST = '#a5684a', STEEL = '#b4bbbd', LIME = '#efe6cd'

// ——— What the boats sell ———
export type Load = 'khom' | 'bi' | 'dua-hau' | 'bap-cai' | 'khoai' | 'hanh' | 'la-dua'
const pineapple = (at: Vec3, turn: number): BufferGeometry[] => move([ball(0.1, '#d39a34', { at: [0, 0.13, 0], scale: [1, 1.35, 1] }, 8), ...range(5, (i) => cone(0.028, 0.17, i % 2 ? '#5f8a44' : '#7a9c50', { at: [Math.cos(i * 1.26) * 0.035, 0.32, Math.sin(i * 1.26) * 0.035], turn: [Math.sin(i * 1.26) * 0.4, 0, -Math.cos(i * 1.26) * 0.4], surface: 'leaves' }, 4))], { at, turn: [0.9 * Math.cos(turn), 0, 0.9 * Math.sin(turn)] })
const FRUIT: Record<Exclude<Load, 'la-dua'>, (at: Vec3, i: number) => BufferGeometry[]> = {
  khom: (at, i) => pineapple(at, i * 2.4),
  bi: (at, i) => [ball(0.17, i % 4 ? '#c8752c' : '#8a7a3a', { at, scale: [1, 0.68, 1], turn: [chance(i), 0, chance(i + 3)] }, 9), rod(0.016, 0.022, 0.07, '#6a6a3a', { at: [at[0], at[1] + 0.13, at[2]] }, 5)],
  'dua-hau': (at, i) => [ball(0.17, i % 3 ? '#2f5f34' : '#4a7a3c', { at, scale: [1.25, 0.95, 0.95], turn: [0, i * 1.3, 0] }, 9)],
  'bap-cai': (at, i) => [ball(0.14, i % 3 ? '#9fc06a' : '#b8d084', { at, scale: [1, 0.85, 1] }, 8), ...range(3, (k) => ball(0.13, '#7fa650', { at: [at[0] + Math.cos(k * 2.1 + i) * 0.045, at[1] - 0.02, at[2] + Math.sin(k * 2.1 + i) * 0.045], scale: [1, 0.75, 1], surface: 'leaves' }, 6))],
  khoai: (at, i) => [soft(0.62, 0.3, 0.42, i % 2 ? '#c4ab7c' : '#b59a6a', { at, turn: [0, chance(i) * 0.5, 0] }, 0.1)],
  hanh: (at, i) => range(4, (k) => ball(0.055, k % 2 ? '#a5486a' : '#c26a84', { at: [at[0] + (chance(i + k) - 0.5) * 0.18, at[1], at[2] + (chance(i * 3 + k) - 0.5) * 0.18] }, 6)),
}
const HEAP: Record<Exclude<Load, 'la-dua'>, { count: number; up: number; reach: number }> = { khom: { count: 58, up: 0.62, reach: 1 }, bi: { count: 66, up: 0.66, reach: 1 }, 'dua-hau': { count: 56, up: 0.62, reach: 1 }, 'bap-cai': { count: 56, up: 0.6, reach: 1 }, khoai: { count: 22, up: 0.7, reach: 0.86 }, hanh: { count: 74, up: 0.42, reach: 0.95 } }
/** Lies higher in the middle, like everything one pours out. */
const heap = (load: Exclude<Load, 'la-dua'>, long: number, wide: number) => { const { count, up, reach } = HEAP[load]; return range(count, (i) => { const r = Math.sqrt((i + 0.5) / count), a = i * 2.39996; return FRUIT[load]([Math.cos(a) * r * long * reach, up * (1 - r ** 1.7) + 0.1, Math.sin(a) * r * wide * reach], i) }).flat() }

/** The pole at the bow, with what is for sale tied to it. A palm leaf means that the boat itself is for sale. */
export const pole = (load: Load, tall = 5): BufferGeometry[] => [
  rod(0.028, 0.05, tall, BAMBOO, { at: [0, tall / 2, 0], surface: 'planks' }, 7),
  ...(load === 'la-dua'
    ? range(22, (i) => { const f = i / 21, side = i % 2 ? 1 : -1; return box(0.55 * (1 - f * 0.55), 0.012, 0.05, i % 3 ? '#5f8a3c' : '#7a9c48', { at: [side * 0.24, tall + 0.7 - f * 1.5, 0], turn: [0, 0, side * -0.75], surface: 'leaves' }) }).concat(rod(0.012, 0.02, 1.6, '#8a9a4a', { at: [0, tall, 0] }, 5))
    : range(4, (i) => { const y = tall - 0.35 - i * 0.42, aside = i % 2 ? 0.17 : -0.17; return [rod(0.005, 0.005, 0.24, '#d8d0b8', { at: [aside * 0.6, y + 0.12, 0], turn: [0, 0, aside * 3] }, 4), ...(load === 'khoai' ? range(4, (k) => ball(0.055, '#9a4a5a', { at: [aside + (k % 2) * 0.07, y - 0.08 * k, 0.04 * k], scale: [1, 1.7, 1] }, 7)) : FRUIT[load]([aside, y - 0.14, 0], i))] }).flat()),
]

export const CARGO_HALF = [6.7, 1.95] as const
const RIBS: [x: number, half: number, keel: number, rim: number][] = [[-6, 1.15, -0.25, 1.25], [-5.4, 1.5, -0.45, 1.12], [-3, 1.82, -0.55, 0.96], [0.5, 1.9, -0.55, 0.92], [3.4, 1.68, -0.5, 1.02], [5.1, 1.12, -0.2, 1.3], [6.1, 0.5, 0.25, 1.62], [6.7, 0.1, 0.8, 1.95]]
const skin = (low: number, high: number, grow: number) => RIBS.map(([x, half, keel, rim]): Vec3[] => { const y = (s: number) => keel + (rim - keel) * s, w = (s: number) => (half + grow) * Math.min(1, 0.5 + s * 0.75); return [high, (high + low) / 2, low].map((s): Vec3 => [x, y(s), w(s)]).concat([low, (high + low) / 2, high].map((s): Vec3 => [x, y(s), -w(s)])) })
/** Where people live and trade: 13 m of wood with a cabin behind, the goods in front and eyes on a red bow. */
export function cargoBoat(load: Load, paint: string, roof: string, seed: number): BufferGeometry[] {
  const stern = RIBS[0]!, back = range(6, (): Vec3 => [-6, 0.7, 0]), deck = 0.72
  return [
    loft(skin(0, 1, 0), paint, { surface: 'planks' }), loft([back, skin(0, 1, 0)[0]!], paint, { surface: 'planks' }), loft(skin(0.5, 1, -0.05).map((rib) => rib.reverse()), '#9a7452', { surface: 'planks' }), loft(skin(0.88, 1.03, 0.05), DARK), loft(skin(0.02, 1, 0.012).slice(5), '#a83426'),
    loft(RIBS.slice(0, 6).map(([x, half]): Vec3[] => [[x, deck, -half * 0.95], [x, deck, half * 0.95]]), '#a07c56', { surface: 'planks' }), box(0.14, 0.5, stern[1] * 2, DARK, { at: [-6.02, 1.05, 0] }),
    ...[-1, 1].flatMap((k) => [ball(0.2, '#f2efe4', { at: [5.5, 1.12, k * 0.83], scale: [1.4, 0.8, 0.22], turn: [0, k * 0.72, 0] }, 12), ball(0.1, '#17191b', { at: [5.54, 1.12, k * 0.86], scale: [1.1, 1, 0.3], turn: [0, k * 0.72, 0] }, 9)]),
    // The cabin: planks, small windows, a curved roof with whatever nobody needs right now
    box(3.7, 1.35, 2.7, WOOD, { at: [-3.6, deck + 0.68, 0], surface: 'planks' }), ...[-4.7, -3.6, -2.5].flatMap((x) => [-1, 1].map((k) => box(0.66, 0.5, 0.05, '#2a211b', { at: [x, deck + 0.86, k * 1.35] }))), box(0.04, 1.1, 0.8, '#241c17', { at: [-1.74, deck + 0.6, 0] }),
    loft([-5.7, -1.4].map((x): Vec3[] => range(9, (i): Vec3 => { const a = Math.PI * (i / 8); return [x, deck + 1.3 + Math.sin(a) * 0.5, Math.cos(a) * 1.62] })), roof, { surface: 'planks' }), loft([-1.4, -5.7].map((x): Vec3[] => range(9, (i): Vec3 => { const a = Math.PI * (i / 8); return [x, deck + 1.27 + Math.sin(a) * 0.5, Math.cos(a) * 1.6] })), '#5a4636'), ...[-5.6, -1.5].map((x) => slab(range(9, (i): [number, number] => { const a = Math.PI * (i / 8); return [Math.cos(a) * 1.55, Math.sin(a) * 0.48] }), 0.05, WOOD, { at: [x, deck + 1.3, 0], turn: [0, Math.PI / 2, 0], surface: 'planks' })),
    turned([[0.3, 0], [0.34, 0.5], [0.28, 0.55]], '#2f6ea8', { at: [-5.1, deck + 1.72, 0.1] }, 14), ...range(3, (i) => rod(0.17, 0.12, 0.2, ['#6a9a3c', '#a8b04a', '#5a8a3a'][i]!, { at: [-4.3 + i * 0.45, deck + 1.84, 0.4 - i * 0.2] }, 9)),
    // The wash of the family, which is not for sale
    beam([-1.3, 2.7, 0.9], [-1.3, 2.7, -0.9], 0.03, BAMBOO), ...[-1, 1].map((k) => beam([-1.3, deck, k * 0.95], [-1.3, 2.72, k * 0.95], 0.045, BAMBOO)), ...range(4, (i) => box(0.02, 0.5 + chance(seed + i) * 0.25, 0.34, ['#c8564a', '#4f7fa8', '#e2ddcf', '#7a5a8a', '#3f7a5a'][(i + seed) % 5]!, { at: [-1.3, 2.38, -0.66 + i * 0.43], turn: [0, 0, 0.06 * (i % 2 ? 1 : -1)] })),
    ...(load === 'la-dua' ? [] : move(heap(load, 2.15, 1.45), { at: [1.35, deck, 0] })), ...move(pole(load, 4.6 + chance(seed) * 1.2), { at: [4.35, deck, 0.2], turn: [0, chance(seed + 4) * 3, 0.05] }),
    // Old tyres along the side, a pot of flowers, the long shaft of the engine
    ...[-4, -0.4, 2.8].flatMap((x) => [-1, 1].map((k) => ring(0.24, 0.08, '#1d1f21', { at: [x, 0.52, k * 1.92] }, 12))), rod(0.12, 0.09, 0.16, '#a8603c', { at: [-1, deck + 0.08, 1.4] }, 10), blob(0.17, '#5f8f3c', { at: [-1, deck + 0.3, 1.4], surface: 'leaves' }), rod(0.03, 0.03, 3.4, STEEL, { at: [-7, 0.62, 0.5], turn: [0, 0, 1.2] }, 6),
  ]
}

export const SAMPAN_HALF = [2.9, 0.95] as const
/** A kitchen on a sampan: broth on the stove, bowls, herbs, and a big umbrella over it. It hangs nothing on a pole, one smells it. */
export const kitchenBoat = (): BufferGeometry[] => [
  ...move(sampan(), { scale: [1.2, 1.3, 1.35] }), turned([[0.23, 0], [0.26, 0.3], [0.24, 0.31]], STEEL, { at: [0.55, 0.45, 0], surface: 'steel' }, 18), rod(0.235, 0.235, 0.01, '#c9a05a', { at: [0.55, 0.72, 0], surface: 'broth' }, 18), rod(0.2, 0.24, 0.3, '#a8603c', { at: [0.55, 0.32, 0] }, 14),
  box(0.8, 0.05, 0.9, '#a07c56', { at: [1.3, 0.52, 0], surface: 'planks' }), ...range(4, (i) => turned([[0.05, 0], [0.09, 0.07], [0.085, 0.07]], '#f1eee4', { at: [1.2, 0.55 + i * 0.03, -0.25] }, 12)), blob(0.15, '#5f9a3a', { at: [1.45, 0.6, 0.22], scale: [1.2, 0.7, 1], surface: 'leaves' }), soft(0.26, 0.12, 0.2, '#efe9d8', { at: [1.15, 0.6, 0.24] }),
  rod(0.018, 0.018, 1.9, STEEL, { at: [0.1, 1.2, 0.35] }, 6), cone(1.25, 0.42, '#c8503a', { at: [0.1, 2.2, 0.35] }, 10),
]
/** Goes from boat to boat with fruit and coconuts. */
export const fruitBoat = (): BufferGeometry[] => [...move(sampan(), { scale: [1.2, 1.3, 1.35] }), ...move(heap('dua-hau', 0.7, 0.5), { at: [1.15, 0.3, 0], scale: [0.8, 0.7, 0.8] }), ...range(9, (i) => ball(0.1, '#7a9c40', { at: [0.05 + (i % 3) * 0.17, 0.5, (Math.floor(i / 3) - 1) * 0.2] }, 8))]

// ——— The raft ———
/** A floor on barrels under a roof of palm leaves. `w` along x. */
export const raftHouse = (w: number, d: number, y: number): BufferGeometry[] => [
  ...range(Math.floor(d / 0.5), (i) => box(w, 0.09, 0.47, i % 3 ? '#9a7450' : '#8a6644', { at: [0, y - 0.045, -d / 2 + 0.25 + i * 0.5], surface: 'planks' })), ...range(6, (i) => box(0.16, 0.2, d, DARK, { at: [-w / 2 + 0.3 + (i * (w - 0.6)) / 5, y - 0.19, 0] })),
  ...range(8, (i) => [-1, 1].map((k) => rod(0.36, 0.36, 1.5, i % 3 ? '#2f6ea8' : '#4a7a5a', { at: [-w / 2 + 1.4 + (i * (w - 2.8)) / 7, 0.28, k * (d / 2 - 0.5)], turn: [0, 0, Math.PI / 2] }, 12))).flat(),
]
/** Posts and a gable of dry palm leaves, or of tin. The ridge runs along x. */
export function shed(w: number, d: number, high: number, tin = false): BufferGeometry[] {
  const rise = d * 0.3, slope = Math.hypot(d / 2 + 0.7, rise), tilt = Math.atan2(rise, d / 2 + 0.7), count = Math.round(w / 3.6)
  return [
    ...range(count + 1, (i) => [-1, 1].map((k) => rod(0.075, 0.09, high, WOOD, { at: [-w / 2 + (i * w) / count, high / 2, (k * d) / 2], surface: 'trunk' }, 8))).flat(), ...[-1, 1].map((k) => box(w + 0.6, 0.12, 0.1, WOOD, { at: [0, high, (k * d) / 2] })), ...range(count + 1, (i) => box(0.1, 0.1, d, WOOD, { at: [-w / 2 + (i * w) / count, high + 0.05, 0] })),
    ...[-1, 1].flatMap((k) => range(tin ? 1 : 4, (i) => { const f = (i + 0.5) / (tin ? 1 : 4); return box(w + 1.2, tin ? 0.05 : 0.13, slope / (tin ? 1 : 4) + (tin ? 0 : 0.16), tin ? (k > 0 ? TIN : RUST) : i % 2 ? '#9a8050' : '#a88c5a', { at: [0, high + rise * (1 - f) + 0.16 + (i % 2) * 0.016, k * (d / 2 + 0.7) * f], turn: [k * tilt, 0, 0], surface: 'planks' }) })), box(w + 1.2, 0.14, 0.4, tin ? TIN : '#8a7244', { at: [0, high + rise + 0.2, 0] }),
  ]
}

/** A house on stilts with its back to the street. The river looks at its kitchen. */
export const stiltHouse = (w: number, tint: string, seed: number): BufferGeometry[] => [
  ...range(3, (i) => range(3, (k) => rod(0.11, 0.13, 4.6, '#6a5a48', { at: [(i - 1) * (w / 2 - 0.3), -0.7, (k - 1) * 3], surface: 'trunk' }, 7))).flat(), box(w, 0.16, 7.4, '#8a6a4a', { at: [0, 1.62, 0], surface: 'planks' }), box(w - 0.4, 2.5, 5, tint, { at: [0, 2.95, -1.1], surface: 'planks' }),
  box(w + 0.5, 0.08, 4.1, seed % 2 ? RUST : TIN, { at: [0, 4.72, 0.45], turn: [0.24, 0, 0], surface: 'planks' }), box(w + 0.5, 0.08, 3.6, seed % 2 ? TIN : RUST, { at: [0, 4.72, -2.9], turn: [-0.28, 0, 0], surface: 'planks' }), box(0.9, 1.9, 0.06, '#2a211b', { at: [-w / 4, 2.65, 1.42] }), box(1, 0.9, 0.06, '#2a211b', { at: [w / 4, 3.1, 1.42] }),
  ...[-1, 1].map((k) => beam([k * (w / 2 - 0.1), 2.55, 3.6], [k * (w / 2 - 0.1), 2.55, 1.4], 0.07, WOOD)), beam([-w / 2, 2.55, 3.6], [w / 2, 2.55, 3.6], 0.07, WOOD), ...range(4, (i) => box(0.4, 0.55, 0.02, ['#c8564a', '#4f7fa8', '#e2ddcf', '#7a5a8a'][(i + seed) % 4]!, { at: [-w / 2 + 0.7 + i * 0.6, 2.26, 3.6] })), ...range(3, (i) => blob(0.2, '#5f8f3c', { at: [w / 2 - 0.5 - i * 0.5, 1.98, 3.2], surface: 'leaves' })),
]

// ——— The market hall of 1915 ———
export const HALL = { w: 42, d: 22 }
const arch = (w: number, h: number): [number, number][] => [[-w / 2, 0], [-w / 2, h - w / 2], ...range(9, (i): [number, number] => { const a = Math.PI - (i / 8) * Math.PI; return [Math.cos(a) * (w / 2), h - w / 2 + Math.sin(a) * (w / 2)] }), [w / 2, h - w / 2], [w / 2, 0]]
export function marketHall(): BufferGeometry[] {
  const { w, d } = HALL, OCHRE = '#e6b95a', TILE = '#a4553a', bays = 11, bay = w / bays
  const roof = (rw: number, rd: number, tw: number, td: number, h: number, y: number) => [frustum(rw, rd, tw, td, h, TILE, { at: [0, y, 0], surface: 'roof' }), box(rw, 0.16, rd, '#f0e4c4', { at: [0, y - 0.1, 0] })]
  return [
    box(w + 3, 0.3, d + 3, '#a89e8a', { at: [0, 0.15, 0], surface: 'stone' }), box(w, 4.6, d, OCHRE, { at: [0, 2.6, 0], surface: 'plaster' }), ...roof(w + 2.4, d + 2.4, w - 5, d - 6, 2.3, 4.9),
    box(w - 6, 1.9, d - 7, OCHRE, { at: [0, 7.7, 0], surface: 'plaster' }), ...range(9, (i) => [-1, 1].map((k) => box(2.6, 1.1, 0.06, '#4a3a2c', { at: [(i - 4) * 3.7, 7.85, k * ((d - 7) / 2 + 0.02)], surface: 'glass' }))).flat(), ...roof(w - 3.6, d - 4.6, w - 14, 1.2, 2.9, 8.6),
    ...range(bays, (i) => [-1, 1].flatMap((k) => (i === 5 && k > 0 ? [] : [slab(arch(2.4, 3.3), 0.12, '#3a2f28', { at: [(i - 5) * bay, 0.3, k * (d / 2 + 0.02)] }), box(0.42, 4.5, 0.3, LIME, { at: [(i - 5.5) * bay, 2.55, k * (d / 2 + 0.05)], surface: 'plaster' })]))).flat(),
    // The entrance: a gable with a clock, and an arch as high as two people
    box(8, 7, 1.64, OCHRE, { at: [0, 3.8, d / 2 + 0.4], surface: 'plaster' }), slab([[-4.4, 0], [-4.4, 0.6], [-2.6, 1.1], [-1.6, 2.5], [0, 3], [1.6, 2.5], [2.6, 1.1], [4.4, 0.6], [4.4, 0]], 1.7, LIME, { at: [0, 7.2, d / 2 + 0.4], surface: 'plaster' }), slab(arch(4, 5), 0.14, '#2f2722', { at: [0, 0.3, d / 2 + 1.2] }),
    ...[-1, 1].map((k) => box(0.7, 7.3, 1.9, LIME, { at: [k * 3.7, 3.75, d / 2 + 0.45], surface: 'plaster' })), rod(0.7, 0.7, 0.12, '#f7f3e6', { at: [0, 8.7, d / 2 + 1.28], turn: [Math.PI / 2, 0, 0] }, 26), box(0.05, 0.5, 0.03, '#2a2320', { at: [0, 8.9, d / 2 + 1.36] }), box(0.36, 0.05, 0.03, '#2a2320', { at: [0.15, 8.7, d / 2 + 1.36] }),
  ]
}

// ——— The old house of Bình Thủy ———
export const VILLA = { w: 23, d: 17, base: 1.1 }
/** Outside like a villa of the French, inside like the house of a Vietnamese family. Its front looks to +z. */
export function villa(): BufferGeometry[] {
  const { w, d, base } = VILLA, WALL = '#e4dcae', TRIM = '#f6f2e2', GREEN = '#5f8478', bay = w / 5, front = d / 2
  return [
    box(w + 1, base, d + 1, '#8f9494', { at: [0, base / 2, 0], surface: 'stone' }), box(w + 1.2, 0.1, d + 1.2, '#c9c6b8', { at: [0, base - 0.04, 0], surface: 'concrete' }), box(w, 5.2, d - 3, WALL, { at: [0, base + 2.6, -1.5], surface: 'plaster' }),
    // A veranda behind five arches
    ...[-1, 1].map((k) => box(0.3, 2.2, 2.6, WALL, { at: [k * (w / 2 - 0.15), base + 4.1, front - 1.7], surface: 'plaster' })), box(w - 0.06, 0.18, 2.9, '#efe8d0', { at: [0, base + 5.1, front - 1.65], surface: 'plaster' }),
    ...range(6, (i) => [box(0.8, 5.2, 0.8, WALL, { at: [(i - 2.5) * bay * 0.965, base + 2.6, front - 0.4], surface: 'plaster' }), box(0.5, 4.4, 0.86, TRIM, { at: [(i - 2.5) * bay * 0.965, base + 2.4, front - 0.4], surface: 'plaster' }), box(1, 0.3, 1, TRIM, { at: [(i - 2.5) * bay * 0.965, base + 3.2, front - 0.4] })]).flat(),
    ...range(5, (i) => { const x = (i - 2) * bay * 0.965; return [slab([[-bay / 2, 0], ...range(11, (k): [number, number] => { const a = Math.PI - (k / 10) * Math.PI; return [Math.cos(a) * (bay / 2 - 0.45), Math.sin(a) * 1.45] }), [bay / 2, 0], [bay / 2, 2], [-bay / 2, 2]], 0.6, WALL, { at: [x, base + 3.2, front - 0.4], surface: 'plaster' }), slab(arch(1.9, 3.5), 0.1, GREEN, { at: [x, base, front - 2.94], surface: 'planks' }), slab(arch(2.25, 3.7), 0.06, TRIM, { at: [x, base, front - 2.98] }), box(0.05, 2.5, 0.05, '#38524a', { at: [x, base + 1.25, front - 2.86] }), ...range(5, (k) => box(1.5, 0.03, 0.03, '#46665c', { at: [x, base + 0.5 + k * 0.45, front - 2.87] }))] }).flat(),
    // Cornices with garlands, vases on the parapet, a low roof of tiles behind it
    box(w + 0.6, 0.34, 1.3, TRIM, { at: [0, base + 5.3, front - 0.4], surface: 'plaster' }), box(w + 0.2, 1.1, 0.5, WALL, { at: [0, base + 5.95, front - 0.5], surface: 'plaster' }), box(w + 0.5, 0.18, 0.8, TRIM, { at: [0, base + 6.5, front - 0.5] }), ...range(5, (i) => ring(0.75, 0.07, TRIM, { at: [(i - 2) * bay * 0.965, base + 6.15, front - 0.24], turn: [0, 0, Math.PI] }, 14, Math.PI)), ...range(6, (i) => turned([[0.14, 0], [0.1, 0.12], [0.24, 0.42], [0.2, 0.62], [0.27, 0.7], [0, 0.72]], TRIM, { at: [(i - 2.5) * bay * 0.965, base + 6.58, front - 0.5] }, 14)),
    slab([[-3, 0], [-3, 0.5], [-1.7, 0.8], [-1, 1.7], [0, 2], [1, 1.7], [1.7, 0.8], [3, 0.5], [3, 0]], 0.5, WALL, { at: [0, base + 6.5, front - 0.5], surface: 'plaster' }), ring(0.55, 0.09, TRIM, { at: [0, base + 7.4, front - 0.22] }, 24), frustum(w + 1.2, d - 1, w - 11, 0.6, 3.1, '#a86a48', { at: [0, base + 5.2, -1.2], surface: 'roof' }),
    // Two arms of steps meet at the door
    ...[-1, 1].flatMap((k) => range(6, (i) => box(0.42, base - i * 0.18, 2.1, '#d6d2c2', { at: [k * (1.75 + i * 0.4), (base - i * 0.18) / 2, front + 1.6], surface: 'concrete' }))), box(3.1, base, 2.1, '#d6d2c2', { at: [0, base / 2, front + 1.6], surface: 'concrete' }), ...[-1, 1].flatMap((k) => [beam([k * 1.6, base + 0.75, front + 2.6], [k * 3.95, 0.8, front + 2.6], 0.16, TRIM), ...range(5, (i) => rod(0.06, 0.08, 0.7, TRIM, { at: [k * (1.7 + i * 0.52), base + 0.32 - i * 0.22, front + 2.6] }, 8))]), beam([-1.6, base + 0.75, front + 2.6], [1.6, base + 0.75, front + 2.6], 0.16, TRIM), ...range(6, (i) => rod(0.06, 0.08, 0.7, TRIM, { at: [-1.4 + i * 0.56, base + 0.36, front + 2.6] }, 8)),
  ]
}
/** The inner gate in the Asian manner: four round pillars and a small roof. */
export const innerGate = (): BufferGeometry[] => [...[-2.4, -1.1, 1.1, 2.4].map((x) => rod(0.19, 0.22, 3.1, LIME, { at: [x, 1.55, 0], surface: 'plaster' }, 14)), box(5.9, 0.34, 0.7, LIME, { at: [0, 3.2, 0], surface: 'plaster' }), box(2.1, 0.6, 0.12, '#7a2a20', { at: [0, 2.75, 0.1], surface: 'planks' }), ...range(3, (i) => box(0.42, 0.4, 0.03, '#e0bf6a', { at: [(i - 1) * 0.58, 2.75, 0.18] })), frustum(6.8, 1.9, 5.2, 0.2, 0.85, '#8f5a3f', { at: [0, 3.36, 0], surface: 'roof' }), box(5.3, 0.16, 0.24, '#b9ae98', { at: [0, 4.24, 0] })]
/** A cactus taller than the house, as old as the garden. */
export const cactus = (tall: number, seed: number): BufferGeometry[] => [rod(0.13, 0.2, tall * 0.5, '#6f7a56', { at: [0, tall * 0.27, 0], surface: 'bark' }, 9), ...range(19, (i) => { const a = i * 2.4 + seed, far = 0.2 + Math.sqrt((i + 0.5) / 19) * 0.95, low = tall * (0.3 + chance(i) * 0.28), high = tall * (0.7 + chance(i + 5) * 0.3); return [beam([Math.cos(a) * 0.15, low - 0.3, Math.sin(a) * 0.15], [Math.cos(a) * far, low, Math.sin(a) * far], 0.1, '#5f7a4c'), squared([[0.075, 0], [0.07, high - low - 0.12], [0.02, high - low]], i % 2 ? '#55784a' : '#648a54', { at: [Math.cos(a) * far, low, Math.sin(a) * far], turn: [0, i, 0] })] }).flat()]

// ——— Noodles ———
/** The stove of the noodle makers: husks of rice burn under two pots with a cloth over each, where the sheets are steamed. Cooks stand at -z. */
export const kiln = (): BufferGeometry[] => [
  box(3.4, 0.78, 1.5, '#a5684a', { at: [0, 0.39, 0], surface: 'brick' }), box(3.5, 0.08, 1.6, '#8f857a', { at: [0, 0.8, 0], surface: 'concrete' }), ...[-0.85, 0.85].flatMap((x) => [rod(0.44, 0.46, 0.2, STEEL, { at: [x, 0.92, 0], surface: 'steel' }, 24), rod(0.42, 0.42, 0.02, '#f3efe2', { at: [x, 1.03, 0] }, 24), box(0.5, 0.4, 0.04, '#1d1714', { at: [x, 0.3, 0.76] }), box(0.36, 0.14, 0.05, '#ff7a2c', { at: [x, 0.2, 0.77], surface: 'lamp' })]),
  turned([[0, 0], [0.45, 0.04], [0.3, 0.2], [0.06, 0.26]], '#cdb78a', { at: [0.85, 1.05, 0], surface: 'planks' }, 20), rod(0.22, 0.26, 3.6, '#8a5a44', { at: [2.1, 1.8, 0.4], surface: 'brick' }, 12), blob(1, '#b08a52', { at: [2.8, 0.1, 1.9], scale: [1.4, 0.75, 1.1] }, 2), turned([[0.32, 0], [0.4, 0.55], [0.37, 0.56]], '#7a4a34', { at: [-2.4, 0, -0.1] }, 18), rod(0.36, 0.36, 0.02, '#f6f2e8', { at: [-2.4, 0.46, -0.1], surface: 'broth' }, 18),
]
/** Bamboo mats, two metres long, each with four sheets of noodle dough on it, leaning on trestles in the sun. Along x. */
export function dryingRow(count: number, seed: number): BufferGeometry[] {
  const mat = merge4()
  return [...copies(mat, range(count, (i) => ({ at: [(i - (count - 1) / 2) * 0.72, 0.88, 0] as Vec3, turn: [-0.24, 0, (chance(i + seed) - 0.5) * 0.03] as Vec3 }))), ...[-0.8, 0.8].flatMap((z) => [beam([-count * 0.36, z > 0 ? 1.06 : 0.68, z], [count * 0.36, z > 0 ? 1.06 : 0.68, z], 0.06, BAMBOO), ...range(Math.ceil(count / 4) + 1, (i) => rod(0.035, 0.04, z > 0 ? 1.06 : 0.68, WOOD, { at: [-count * 0.36 + (i * count * 0.72) / Math.ceil(count / 4), (z > 0 ? 1.06 : 0.68) / 2, z] }, 6))])]
}
const merge4 = (): BufferGeometry[] => [...range(6, (i) => box(0.035, 0.012, 2, BAMBOO, { at: [-0.29 + i * 0.116, 0, 0], surface: 'planks' })), ...range(9, (i) => box(0.62, 0.008, 0.02, '#ad8c4e', { at: [0, 0.008, -0.96 + i * 0.24] })), ...range(4, (i) => rod(0.235, 0.235, 0.008, i % 2 ? '#f5f0e2' : '#efe8d4', { at: [0, 0.018, -0.73 + i * 0.487], surface: 'concrete' }, 20))]
/** Cuts the dry sheets into noodles. */
export const cutter = (): BufferGeometry[] => [box(1, 0.06, 0.6, '#8a6a48', { at: [0, 0.72, 0], surface: 'planks' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.03, 0.03, 0.72, WOOD, { at: [a * 0.44, 0.36, b * 0.24] }, 6))), box(0.42, 0.34, 0.36, '#4f7a6a', { at: [-0.1, 0.92, 0] }), rod(0.22, 0.22, 0.05, '#39434a', { at: [-0.1, 0.94, -0.22], turn: [Math.PI / 2, 0, 0] }, 18), ...range(26, (i) => rod(0.004, 0.004, 0.36, '#f3ecd8', { at: [0.28 + chance(i) * 0.1, 0.78 + chance(i + 3) * 0.05, (chance(i + 7) - 0.5) * 0.3], turn: [0, 0, 1.4 + chance(i) * 0.3] }, 4))]

/** A round stem from one place to another. */
const stem = (a: Vec3, b: Vec3, r: number, color: string) => { const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], long = Math.hypot(x, y, z); return rod(r * 0.92, r, long + r, color, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], turn: [Math.atan2(z, y), 0, -Math.atan2(x, Math.hypot(y, z))], surface: 'planks' }, 9) }
/** One trunk to walk on and one to hold: a “monkey bridge”, here a little wider than most. Along x from -`half` to `half`, its ends at y = 0. */
export const monkeyBridge = (half: number, rise: number): BufferGeometry[] => {
  const at = (f: number): Vec3 => [f * half, rise * (1 - f * f), 0], N = 6
  return range(N * 2, (i) => { const a = at(i / N - 1), b = at((i + 1) / N - 1); return [...[-0.33, -0.11, 0.11, 0.33].map((z, k) => stem([a[0], a[1] - 0.1, z], [b[0], b[1] - 0.1, z], 0.105, k % 2 ? '#b8944f' : '#c4a45c')), ...[-0.62, 0.62].map((z) => stem([a[0], a[1] + 0.95, z], [b[0], b[1] + 0.95, z], 0.036, BAMBOO)), ...(i % 2 ? [] : [-1, 1].map((k) => stem([a[0], -3.4, k * -0.75], [a[0], a[1] + 1.15, k * 0.68], 0.05, '#a88a50')))] }).flat()
}

import type { BufferGeometry } from 'three'
import { ball, box, frustum, loft, move, rod, slab, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boat } from '@/shared/nature/models/beach'
import { beam, chance, railing, range } from '@/shared/nature/models/build'
import { curvedRoof, GOLD, LACQUER, STONE } from '@/shared/nature/models/temple'
import { BRIDGE_X, DECK, RIVER } from './land'

const BRICK = '#a06a4e', OLD = '#b3a58c', YELLOW = '#c9992f', GREEN = '#4f7a58', RED = '#8a2a1e', SILVER = '#c3c8c8'

/** The gate: half width of the base, its height, how deep it is, and how far the wings come forward. */
export const GATE = { half: 27, high: 5.6, deep: 13, wing: 9.5, out: 13 }
/** Ways through: middle, half width, height. The king's in the middle. */
export const PASSAGES = [{ x: -6.6, half: 1.5, high: 3.6 }, { x: 0, half: 1.9, high: 4.2 }, { x: 6.6, half: 1.5, high: 3.6 }]
/** Where the base is solid, along x. */
export const PIERS: [number, number][] = [[-GATE.half, -8.1], [-5.1, -1.9], [1.9, 5.1], [8.1, GATE.half]]
/** Ngọ Môn with the pavilion of the five phoenixes on it. Its front looks to +z, its back wall is at z = 0. */
export function noonGate(): BufferGeometry[] {
  const { half, high, deep, wing, out } = GATE, side = half - wing / 2
  const tower = (x: number, z: number, w: number, d: number, tile: string, tall: number) => [
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.17, 0.19, tall, RED, { at: [x + (a * w) / 2, high + tall / 2, z + (b * d) / 2] }, 10))), box(w - 0.5, 1.15, d - 0.5, LACQUER, { at: [x, high + tall + 0.1, z], surface: 'planks' }), ...[-1, 1].flatMap((k) => range(5, (i) => box((w - 0.8) / 6, 0.7, 0.05, '#d9b25a', { at: [x + ((i - 2) * (w - 0.8)) / 5, high + tall + 0.12, z + k * (d / 2 - 0.24)] }))),
    ...move(curvedRoof(w + 1.7, d + 1.7, Math.min(w, d) * 0.42, { tile, curl: 0.42, ornament: '#d9cda8' }), { at: [x, high + tall + 0.55, z] }),
  ]
  const skirt = (x: number, z: number, w: number, d: number, tile: string, turn = 0) => [
    ...move(curvedRoof(w + 2.2, d + 2.2, 1.5, { tile, curl: 0.4, ornament: null, ridge: w * 0.7 }), { at: [x, high + 3, z], turn: [0, turn, 0] }), ...range(Math.round(w / 2.4) + 1, (i) => [-1, 0, 1].map((k) => { const u = (i / Math.round(w / 2.4) - 0.5) * w, v = (k * d) / 2; return rod(0.13, 0.15, 3.1, RED, { at: [x + Math.cos(turn) * u + Math.sin(turn) * v, high + 1.55, z - Math.sin(turn) * u + Math.cos(turn) * v] }, 9) })).flat(),
  ]
  return [
    ...PIERS.map(([a, b]) => box(b - a, high, deep, BRICK, { at: [(a + b) / 2, high / 2, deep / 2], surface: 'brick' })), ...PASSAGES.map(({ x, half: w, high: h }) => box(w * 2, high - h, deep, BRICK, { at: [x, (high + h) / 2, deep / 2], surface: 'brick' })), ...PASSAGES.flatMap(({ x, half: w, high: h }) => [0.1, deep - 0.1].flatMap((z) => [box(w * 2 + 0.7, 0.4, 0.5, '#c9bfa8', { at: [x, h + 0.1, z], surface: 'concrete' }), ...[-1, 1].map((k) => box(0.36, h, 0.5, '#c9bfa8', { at: [x + k * (w + 0.16), h / 2, z], surface: 'concrete' }))])),
    // The wings, each with a rounded door in front
    ...[-1, 1].flatMap((k) => [box(wing, high, out, BRICK, { at: [k * side, high / 2, deep + out / 2], surface: 'brick' }), box(2.4, 2.4, 0.12, '#2a1d18', { at: [k * side, 1.2, deep + out + 0.02] }), rod(1.2, 1.2, 0.12, '#2a1d18', { at: [k * side, 2.4, deep + out + 0.02], turn: [Math.PI / 2, 0, 0] }, 22)]),
    ...[0.3, high - 0.25].flatMap((y) => [box(half * 2 + 0.3, 0.34, deep + 0.3, '#b9ab90', { at: [0, y, deep / 2], surface: 'concrete' }), ...[-1, 1].map((k) => box(wing + 0.3, 0.34, out + 0.3, '#b9ab90', { at: [k * side, y, deep + out / 2], surface: 'concrete' }))]).filter((_, i) => i !== 0),
    // Railing of glazed tiles around the top
    ...parapet().map(([x, z, w, d]) => box(w, 0.95, d, '#c2a067', { at: [x, high + 0.47, z], surface: 'tiles' })),
    // Below, one roof over the whole; above, nine small ones, the middle one yellow
    ...skirt(0, deep / 2, 15, 8, YELLOW), ...[-1, 1].flatMap((k) => [...skirt(k * 14.6, deep / 2, 11, 6.4, GREEN), ...skirt(k * side, deep + 5.4, 12, 6, GREEN, Math.PI / 2)]),
    ...tower(0, deep / 2, 8, 5, YELLOW, 4.9), ...[-1, 1].flatMap((k) => [...tower(k * 11.2, deep / 2, 4.6, 3.6, GREEN, 4.5), ...tower(k * 17.4, deep / 2, 4.4, 3.6, GREEN, 4.5), ...tower(k * side, deep + 2.4, 3.6, 4, GREEN, 4.5), ...tower(k * side, deep + 8.6, 3.6, 4.4, GREEN, 4.7)]),
  ]
}
/** The railing on top: middle and size. Open at the back, where the stairs come up. */
export function parapet(): [x: number, z: number, w: number, d: number][] {
  const { half, deep, wing, out } = GATE, inner = half - wing
  return [[0, deep - 0.2, inner * 2, 0.3], ...[-1, 1].flatMap((k): [number, number, number, number][] => [[k * (half - 0.2), (deep + out) / 2, 0.3, deep + out], [k * (half - wing / 2), deep + out - 0.2, wing, 0.3], [k * (inner + 0.1), deep + out / 2, 0.3, out], [k * (half - 1.2), 0.2, 2.4, 0.3]]), [0, 0.2, (half - 6.4) * 2, 0.3]]
}

const star = range(10, (i): [number, number] => { const angle = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.3 : 0.78; return [Math.cos(angle) * r, Math.sin(angle) * r] })
/** The flag tower: three terraces of brick, and the pole. */
export const TIERS = [{ w: 44, d: 19, h: 5 }, { w: 32, d: 14, h: 4.2 }, { w: 22, d: 9.5, h: 3.4 }]
export function flagTower(): BufferGeometry[] {
  let y = 0
  const wave = (x: number) => 0.24 * Math.sin(x * 1.5) * (0.3 + x * 0.16)
  return [
    ...TIERS.flatMap(({ w, d, h }, i) => { const low = y; y += h; return [frustum(w, d, w - 1.1, d - 1.1, h, '#9a7058', { at: [0, low, 0], surface: 'brick' }), box(w - 0.9, 0.3, d - 0.9, '#b9ab90', { at: [0, y, 0], surface: 'concrete' }), ...(i < 2 ? railing([-w / 2 + 0.8, y, d / 2 - 0.8], [w / 2 - 0.8, y, d / 2 - 0.8], '#a99a80', 1.8) : railing([-w / 2 + 0.8, y, d / 2 - 0.8], [w / 2 - 0.8, y, d / 2 - 0.8], '#a99a80', 1.8))] }),
    rod(0.12, 0.36, 19, '#d8d4c8', { at: [0, 22, 0], surface: 'concrete' }, 14), box(2.6, 0.12, 1.6, '#c9c4b6', { at: [0, 25, 0] }), ball(0.26, GOLD, { at: [0, 31.6, 0] }),
    ...[0, 1].map((back) => { const rows = [0, 1].map((k) => range(13, (i): Vec3 => { const x = 0.15 + i * 0.46; return [x, 31.2 - k * 3.7, wave(x) + (back ? -0.01 : 0.01)] })); return loft(back ? rows : rows.reverse(), '#d3231d') }), ...[-1, 1].map((k) => slab(star, 0.02, '#ffd21e', { at: [2.9, 29.35, wave(2.9) + k * 0.09], turn: [0, -0.08, 0] })),
  ]
}

export const SPAN = (RIVER * 2 + 4) / 6
/** Height of the arches over the deck, `t` from 0 to 1 along one span. */
export const arch = (t: number) => 0.5 + 4.6 * Math.sin(Math.PI * t) ** 0.75
/** Trường Tiền: six pairs of steel arches, painted silver. Runs along z. */
export function steelBridge(): BufferGeometry[] {
  const X = 3.05, y = DECK
  return [
    box(10, 0.34, SPAN * 6, '#8d9090', { at: [BRIDGE_X, y - 0.2, 0], surface: 'concrete' }), box(5.6, 0.03, SPAN * 6, '#55585a', { at: [BRIDGE_X, y, 0], surface: 'asphalt' }), ...[-1, 1].map((k) => box(1.7, 0.1, SPAN * 6, '#b4ad9e', { at: [BRIDGE_X + k * 4.05, y + 0.01, 0], surface: 'tiles' })),
    ...range(7, (i) => { const z = (i - 3) * SPAN; return [box(9.4, 7.4, 1.7, '#a9a294', { at: [BRIDGE_X, y - 4.05, z], surface: 'stone' }), box(10.2, 0.5, 2.3, '#b8b1a2', { at: [BRIDGE_X, y - 0.6, z], surface: 'concrete' })] }).flat(),
    ...range(6, (s) => { const from = (s - 3) * SPAN, high = (t: number) => y + arch(t), at = (t: number) => from + SPAN * t; return [-1, 1].flatMap((k) => { const x = BRIDGE_X + k * X; return [
      ...range(10, (i) => beam([x, high(i / 10), at(i / 10)], [x, high((i + 1) / 10), at((i + 1) / 10)], 0.3, SILVER)), box(0.24, 0.42, SPAN, SILVER, { at: [x, y + 0.3, from + SPAN / 2], surface: 'steel' }), ...range(9, (i) => { const t = (i + 1) / 10; return beam([x, y + 0.3, at(t)], [x, high(t), at(t)], 0.13, SILVER) }), ...range(8, (i) => { const a = (i + 1) / 10, b = (i + 2) / 10; return beam([x, i < 4 ? y + 0.4 : high(a), at(a)], [x, i < 4 ? high(b) : y + 0.4, at(b)], 0.09, SILVER) }),
    ] }).concat(range(5, (i) => { const t = (i + 3) / 10; return beam([BRIDGE_X - X, high(t), at(t)], [BRIDGE_X + X, high(t), at(t)], 0.14, SILVER) })) }).flat(),
    ...[-1, 1].flatMap((k) => [0.35, 0.7, 1.08].map((up) => box(0.06, 0.06, SPAN * 6, SILVER, { at: [BRIDGE_X + k * 4.85, y + up, 0], surface: 'steel' }))), ...[-1, 1].flatMap((k) => range(43, (i) => box(0.08, 1.1, 0.08, SILVER, { at: [BRIDGE_X + k * 4.85, y + 0.55, (i / 42 - 0.5) * SPAN * 6] }))),
  ]
}

/** Phước Duyên tower: eight sides, seven storeys, each a little smaller. */
export function sevenStoreys(): BufferGeometry[] {
  let y = 0.9
  return [
    rod(6, 6.3, 0.5, STONE, { at: [0, 0.25, 0], surface: 'stone' }, 8), rod(5, 5.2, 0.5, STONE, { at: [0, 0.7, 0], surface: 'stone' }, 8),
    ...range(7, (i) => { const r = 3.5 - i * 0.29, h = 2.75 - i * 0.11, low = y; y += h; return [
      rod(r * 0.97, r, h, '#cdae8c', { at: [0, low + h / 2, 0], turn: [0, Math.PI / 8, 0], surface: 'plaster' }, 8), rod(r * 1.17, r * 1.02, 0.3, '#b98d6c', { at: [0, low + h - 0.1, 0], turn: [0, Math.PI / 8, 0], surface: 'plaster' }, 8), rod(r * 1.02, r * 1.2, 0.2, '#8a5a44', { at: [0, low + h + 0.12, 0], turn: [0, Math.PI / 8, 0], surface: 'roof' }, 8),
      ...range(4, (k) => { const a = (k * Math.PI) / 2, out = r * Math.cos(Math.PI / 8); return move([box(r * 0.42, h * 0.46, 0.08, '#4a2d22', { at: [0, low + h * 0.36, out] }), rod(r * 0.21, r * 0.21, 0.08, '#4a2d22', { at: [0, low + h * 0.59, out], turn: [Math.PI / 2, 0, 0] }, 16)], { turn: [0, a, 0] }) }).flat(),
      ...range(4, (k) => move([rod(r * 0.15, r * 0.15, 0.07, '#7a5a44', { at: [0, low + h * 0.5, r * Math.cos(Math.PI / 8)], turn: [Math.PI / 2, 0, 0] }, 14)], { turn: [0, Math.PI / 4 + (k * Math.PI) / 2, 0] })).flat(),
    ] }).flat(),
    turned([[1.5, 0], [1.2, 0.35], [0.5, 0.6], [0.3, 0.9], [0.5, 1.2], [0.42, 1.6], [0.16, 1.9], [0.24, 2.2], [0.02, 3]], '#b98d6c', { at: [0, 19, 0], surface: 'plaster' }, 16),
  ]
}

export const DRAGON_HALF = [7, 1.75] as const
/** A dragon boat of the Perfume River: one long cabin with a yellow roof, a painted head at the bow (+x). */
export function dragonBoat(): BufferGeometry[] {
  const neck: Vec3[] = [[5.3, 0.9, 0], [6.1, 1.3, 0], [6.5, 2, 0], [6.35, 2.75, 0], [6.7, 3.2, 0]], paint = ['#2f8a5a', '#d8a92f', '#c4392c']
  return [
    ...move(boat('#b5342a', { at: [0, 0, 0], turn: [0, 0, 0] }), { at: [0, -0.35, 0], scale: [2.55, 1.35, 2.15] }), box(10.4, 0.1, 2.9, '#9a7a52', { at: [-0.3, 0.72, 0], surface: 'planks' }),
    ...[-1, 1].flatMap((k) => [box(7.4, 0.62, 0.08, '#2f7d55', { at: [-0.6, 1.05, k * 1.4], surface: 'planks' }), box(7.5, 0.09, 0.16, '#d8a92f', { at: [-0.6, 1.38, k * 1.4] }), ...range(8, (i) => rod(0.055, 0.055, 2, '#c4392c', { at: [-4.2 + i * 1.03, 1.75, k * 1.4] }, 8)), ...range(7, (i) => box(0.7, 0.26, 0.05, '#d8a92f', { at: [-3.7 + i * 1.03, 2.62, k * 1.4] })), ...range(6, (i) => ball(0.11, '#ffb35a', { at: [-3.6 + i * 1.2, 2.35, k * 1.25], surface: 'lamp' }, 7))]),
    ...move(curvedRoof(8.8, 3.7, 0.9, { tile: '#cf9a2e', curl: 0.3, ornament: '#2f8a5a' }), { at: [-0.6, 2.74, 0] }), ...[-0.62, 0.62].map((z) => box(6.6, 0.3, 0.4, '#8a6a48', { at: [-0.9, 0.92, z], surface: 'planks' })),
    // Neck in scales, head with horns and beard, tail at the stern
    ...range(4, (i) => range(4, (k) => { const t = k / 4, a = neck[i]!, b = neck[i + 1]!; return ball(0.4 - (i + t) * 0.045, paint[(i * 4 + k) % 2 ? 0 : 1]!, { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0], scale: [1, 0.9, 0.85] }, 10) })).flat(),
    soft(0.95, 0.46, 0.5, '#2f8a5a', { at: [7, 3.3, 0], turn: [0, 0, 0.12] }), soft(0.6, 0.14, 0.44, '#c4392c', { at: [7.15, 3.02, 0], turn: [0, 0, -0.12] }), ball(0.13, '#d8a92f', { at: [7.45, 3.5, 0] }, 8), ...[-1, 1].flatMap((k) => [ball(0.1, '#f6f2e4', { at: [7.05, 3.56, k * 0.2] }, 8), ball(0.05, '#17120f', { at: [7.12, 3.58, k * 0.26] }, 6), beam([6.7, 3.5, k * 0.14], [6.15, 4.05, k * 0.36], 0.08, '#e9ddbc'), beam([7.4, 3.3, k * 0.2], [7.8, 3, k * 0.5], 0.03, '#d8a92f')]),
    ...range(6, (i) => ball(0.3 - i * 0.035, paint[i % 2]!, { at: [-5.2 - i * 0.24, 1.1 + i * i * 0.06 + i * 0.1, 0], scale: [1, 1, 0.7] }, 9)), ...range(5, (i) => rod(0.02, 0.14, 0.32, '#c4392c', { at: [5.75 + (i > 2 ? 0.45 : i * 0.1), 1.75 + i * 0.35, 0], turn: [0, 0, 0.9] }, 6)),
  ]
}

/** Lotus on still water, between x0 and x1. */
export const lotuses = (count: number, x0: number, x1: number, z0: number, z1: number, seed: number): BufferGeometry[] => range(count, (i) => {
  const x = x0 + (x1 - x0) * chance(i * 3 + seed), z = z0 + (z1 - z0) * chance(i * 5 + seed + 1), up = chance(i + seed + 2) > 0.35 ? 0.25 + chance(i * 7 + seed) * 0.75 : 0.03, r = 0.32 + chance(i + seed) * 0.3, tilt = (chance(i + 9) - 0.5) * 0.35, bloom = i % 6 === 0, high = up + 0.45
  return [
    turned([[0, 0.02], [r * 0.5, 0], [r, up > 0.1 ? 0.1 : 0.01], [r * 0.5, -0.015], [0, 0]], ['#4c7f45', '#5b8f4b', '#3f7040', '#6f9a4f'][i % 4]!, { at: [x, up, z], turn: [tilt, i, tilt] }, 11), ...(up > 0.1 ? [rod(0.014, 0.016, up + 0.3, '#587a44', { at: [x, up / 2 - 0.15, z] }, 5)] : []),
    ...(bloom ? [rod(0.014, 0.016, high + 0.3, '#587a44', { at: [x + 0.3, high / 2 - 0.15, z] }, 5), ...range(9, (k) => { const a = (k / 9) * Math.PI * 2, open = k % 2 ? 0.13 : 0.075; return ball(0.085, k % 2 ? '#e58fae' : '#f3b9cb', { at: [x + 0.3 + Math.cos(a) * open, high + 0.05, z + Math.sin(a) * open], scale: [0.55, 1.35, 0.55], turn: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] }, 7) }), ball(0.05, '#e8c94f', { at: [x + 0.3, high + 0.03, z] }, 7)] : []),
  ]
}).flat()

/** Bronze urn on three legs. */
export const urn = (at: Vec3): BufferGeometry[] => move([turned([[0, 0.42], [0.5, 0.45], [0.72, 0.8], [0.68, 1.15], [0.52, 1.35], [0.62, 1.48], [0.54, 1.5], [0.46, 1.36], [0, 1.3]], '#6a6a4c', { surface: 'concrete' }, 22), ...range(3, (i) => rod(0.1, 0.13, 0.55, '#6a6a4c', { at: [Math.cos(i * 2.1) * 0.42, 0.27, Math.sin(i * 2.1) * 0.42] }, 9)), ...[-1, 1].map((k) => box(0.08, 0.36, 0.34, '#6a6a4c', { at: [k * 0.56, 1.62, 0] })), box(1.7, 0.16, 1.7, OLD, { at: [0, 0.06, 0], surface: 'concrete' })], { at })

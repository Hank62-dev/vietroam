import type { BufferGeometry } from 'three'
import { ball, box, capsule, cone, copies, loft, merge, move, ring, rod, soft, turned } from '@/shared/lib/mesh-kit'
import { lerp } from '@/shared/lib/math'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { beam, chance, range } from '@/shared/nature/models/build'
import { BOARD, BOARDS, sled } from '@/shared/nature/models/sled'
import { FALLS, land, middleAt } from './land'

// ——— The canyon of the stream ———
/** White at the foot, then pink, orange and deep red, as the rain has washed it. Share of the height at which each ends. */
const LAYERS: [until: number, color: string][] = [[0.16, '#e2d4bf'], [0.3, '#dcb596'], [0.5, '#cf8a5c'], [0.74, '#b9623a'], [1, '#9a4528']]
/** Metres from the middle of the stream to the foot of the walls. */
export const WALL = 8.6
/**
 * A piece of the eastern or western wall: thin ribs and hollows that the rain has carved, each ending in a point of its own.
 * `side` 1 is east. The top leans back until it meets the ground behind.
 */
export function earthWall(side: 1 | -1, z0: number, z1: number, tall: number): BufferGeometry[] {
  const step = 0.42, count = Math.round((z1 - z0) / step), UP = 15
  const at = (i: number, v: number): Vec3 => {
    const z = z0 + i * step, rib = Math.abs(Math.sin(z * 1.15 + 2.2 * noise2(z * 0.13, side * 5))), fine = Math.abs(Math.sin(z * 3.1 + side)), high = tall * (0.62 + 0.3 * noise2(z * 0.11, side * 9 + 3) + 0.34 * rib ** 2 * noise2(z * 0.5, side * 3))
    // Ribs stand out at the foot and get thin towards the top, like curtains that hang from the sky.
    const out = (0.2 + 1.5 * (1 - v) ** 1.5) * rib + 0.22 * fine * (1 - v) + 0.5 * noise2(z * 0.4, v * 4 + side), back = 3.4 * v ** 2.1, x = middleAt(z) + side * (WALL + 0.9 - out + back + 1.1 * noise2(z * 0.07, side * 2))
    return [x, Math.max(land.height(x, z), 0) * (1 - Math.min(v * 9, 1)) - 0.3 + (v * high + 0.3), z]
  }
  // No rain washes a wall in straight lines: every layer ends a little higher or lower.
  const ragged = (v: number, i: number) => (v <= 0 || v >= 1 ? v : v + 0.13 * (noise2((z0 + i * step) * 0.16, v * 9 + side) - 0.5) + 0.035 * Math.sin((z0 + i * step) * 2.1 + v * 20))
  let from = 0
  return LAYERS.map(([until, color]) => {
    const rows = Math.max(Math.round((until - from) * UP), 2), start = from
    from = until
    const lines = range(rows + 1, (r) => range(count + 1, (i) => at(i, lerp(ragged(start, i), ragged(until, i), r / rows))))
    return loft(side > 0 ? lines : lines.toReversed(), color, { surface: 'plaster' })
  })
}
/** Needles of earth that stand alone at the foot of the walls, some of them grown together: no two alike, each washed into grooves. */
export const needles = (side: 1 | -1, z0: number, z1: number, seed: number): BufferGeometry[] => range(Math.round((z1 - z0) / 1.9), (i) => {
  const luck = (k: number) => chance(i * 7 + k * 13 + seed), group = luck(0) < 0.42 ? 0 : 1 + Math.floor(luck(1) * 4)
  return range(group, (n) => {
    const z = z0 + (i + luck(n + 2)) * 1.9, x = middleAt(z) + side * (WALL - 0.7 - luck(n + 6) * 1.5), high = (0.5 + luck(n + 10) ** 2.4 * 4.2) * (n ? 0.7 : 1), y = land.height(x, z) - 0.2, foot = 0.22 + high * 0.17 + luck(n + 14) * 0.2, bow = (luck(n + 18) - 0.5) * 0.35, own = i * 3.7 + n
    const at = (v: number, k: number): Vec3 => { const a = (k / 13) * Math.PI * 2, groove = 0.8 + 0.2 * Math.abs(Math.sin(a * 2.5 + own + v)) + 0.16 * (noise2(own + k * 0.9, v * 5) - 0.5), r = foot * groove * (1 - v) ** 0.62 * (1 + 0.5 * (1 - v) ** 5) + 0.02; return [x + Math.cos(a) * r + bow * v * v * high * 0.4, y + v * high, z + Math.sin(a) * r * 1.3] }
    const turn = (luck(n + 22) - 0.5) * 0.16, ends = [0, 0.24 + turn, 0.44 + turn, 0.72 + turn, 1]
    return ends.slice(1).map((end, c) => loft(range(4, (r) => range(14, (k) => at(Math.max(ends[c]! + ((end - ends[c]!) * r) / 3 + (c && r === 0 ? 0.03 : 0) * Math.sin(k * 1.9 + own), 0), k % 13)).toReversed()), LAYERS[Math.min(c + (luck(n + 26) < 0.3 ? 0 : 1), 4)]![1], { surface: 'plaster' }))
  }).flat()
}).flat()
/** The step over which the stream comes. */
export const ledge = (): BufferGeometry[] => {
  const { x, z, top } = FALLS
  let from = 0
  return LAYERS.flatMap(([until, color]) => {
    const start = from
    from = until
    const lines = range(4, (r) => range(56, (i): Vec3 => { const u = (i / 55) * 2 - 1, wave = (v: number) => (v <= 0 || v >= 1 ? v : v + 0.05 * Math.sin(u * 9 + v * 14)), v = lerp(wave(start), wave(until), r / 3), rib = Math.abs(Math.sin(u * 15 + 2 * noise2(u * 3, 7))); return [x + u * 11.5, v * (top + 0.5 - 0.55 * Math.exp(-((u * 3.6) ** 2)) + 1.2 * u * u) - 0.2, z + 1.4 - 1.7 * v ** 2 + 0.9 * rib * (1 - v) * (Math.abs(u) > 0.3 ? 1 : 0.35) + 2.2 * u * u] }))
    return [loft(lines, color, { surface: 'plaster' })]
  })
}

// ——— The garden ———
const STEM = ['#5f8f3c', '#6fa048', '#4f7f34'] as const
/** A dragon fruit on its post: three-edged stems climb up, hang over an old tyre, and bear pink fruit at their ends. */
export const dragonFruit = (fruits: boolean, seed: number): BufferGeometry => merge([
  rod(0.075, 0.085, 1.5, '#a8a196', { at: [0, 0.72, 0], surface: 'concrete' }, 4), ring(0.3, 0.06, '#2b2a2a', { at: [0, 1.47, 0], turn: [Math.PI / 2, 0, 0] }, 12), ...range(4, (i) => rod(0.045, 0.05, 1.4, STEM[i % 3]!, { at: [Math.cos(i * 1.57 + 0.5) * 0.11, 0.72, Math.sin(i * 1.57 + 0.5) * 0.11], turn: [0, i, 0] }, 3)),
  ...range(20, (i) => {
    const a = i * 2.399 + seed, long = 0.75 + chance(i + seed) * 0.5, out = 0.34 + chance(i * 3 + seed) * 0.28, rise = 0.14 + chance(i * 5 + seed) * 0.16
    const rows = range(7, (k): Vec3[] => { const t = k / 6, r = out * Math.sin(Math.min(t * 2.1, 1.57)) + 0.1 * t, y = 1.5 + rise * Math.sin(Math.min(t * 3.1, 3.14)) - long * Math.max(t - 0.28, 0) ** 1.25 * 1.35, w = 0.052 * (1 - 0.5 * t ** 4); return range(4, (e): Vec3 => { const b = (e % 3) * 2.094 + i; return [Math.cos(a) * r + Math.cos(b) * w, y + Math.sin(b) * w * 0.9, Math.sin(a) * r + Math.sin(b + 1) * w] }) })
    const [tx, ty, tz] = rows[6]![0]!
    return [loft(rows, STEM[i % 3]!), ...(fruits && i % 3 === 0 ? [ball(0.062, '#d32e68', { at: [tx, ty - 0.05, tz], scale: [1, 1.25, 1] }, 8), ...range(5, (k) => cone(0.014, 0.07, k % 2 ? '#8fae4a' : '#e0587f', { at: [tx + Math.cos(k * 1.26) * 0.055, ty - 0.05 + (k % 2) * 0.04, tz + Math.sin(k * 1.26) * 0.055], turn: [Math.sin(k * 1.26) * 0.8, 0, -Math.cos(k * 1.26) * 0.8] }, 4))] : [])]
  }).flat(),
])
/** Wires on thin poles over the rows, with a lamp over every path. */
export const garland = (a: Vec3, b: Vec3, count: number): BufferGeometry[] => [beam(a, b, 0.012, '#2a2a2a'), ...range(count, (i) => { const t = (i + 0.5) / count, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t; return [rod(0.006, 0.006, 0.3, '#2a2a2a', { at: [x, y - 0.15, z] }, 4), rod(0.022, 0.018, 0.05, '#d8d4c8', { at: [x, y - 0.32, z] }, 8), ball(0.05, '#ffc65a', { at: [x, y - 0.39, z], surface: 'lamp' }, 10)] }).flat()]
export const gardenPost = (at: Vec3) => rod(0.035, 0.045, 3.1, '#8d8678', { at: [at[0], at[1] + 1.55, at[2]], surface: 'concrete' }, 6)
/** Fruit in flat baskets, ready for the lorry. */
export const harvest = (at: Vec3, seed: number): BufferGeometry[] => move([turned([[0, 0], [0.34, 0], [0.44, 0.26], [0.42, 0.26], [0.32, 0.03], [0, 0.03]], '#b98f52', { surface: 'weave' }, 22), ...range(26, (i) => { const r = 0.075 * Math.sqrt(i % 17); return ball(0.07, i % 4 ? '#d32e68' : '#c22458', { at: [Math.cos(i * 2.4 + seed) * r, 0.24 + Math.floor(i / 17) * 0.1, Math.sin(i * 2.4 + seed) * r], scale: [1, 1.15, 1], turn: [i, 0, 1.2] }, 9) })], { at })

// ——— The fishing village ———
/** Anchovies drying on nets of bamboo, 5 m long. */
export const fishRack = (seed: number): BufferGeometry[] => [
  ...[-2.2, 0, 2.2].flatMap((x) => [-0.55, 0.55].map((z) => rod(0.03, 0.035, 0.82, '#8d7350', { at: [x, 0.41, z], surface: 'planks' }, 6))), ...[-0.55, 0.55].map((z) => rod(0.022, 0.022, 5, '#a08358', { at: [0, 0.82, z], turn: [0, 0, Math.PI / 2] }, 6)),
  ...range(4, (i) => [box(1.16, 0.016, 1.06, '#7f9c98', { at: [-1.85 + i * 1.235, 0.85, 0], surface: 'weave' }), ...range(64, (k) => capsule(0.011, 0.075, k % 5 ? '#c3ccd0' : '#9fb0b8', { at: [-1.85 + i * 1.235 + ((k % 8) - 3.5) * 0.135, 0.868, (Math.floor(k / 8) - 3.5) * 0.122], turn: [Math.PI / 2, 0, chance(k + seed + i * 9) * 3] }))]).flat(),
]
/** A basket boat turned over to dry, tar on its weave. */
export const upturned = (color: string): BufferGeometry[] => [turned([[1.02, 0], [1.05, 0.06], [1.0, 0.2], [0.86, 0.46], [0.55, 0.62], [0, 0.68]], '#4a3426', { surface: 'weave' }, 28), ring(1.03, 0.045, color, { at: [0, 0.05, 0], turn: [Math.PI / 2, 0, 0] }, 28)]
/** A heap of net with its floats. */
export const netHeap = (seed: number): BufferGeometry[] => [...range(7, (i) => ball(0.42, i % 2 ? '#3f7f86' : '#4f9490', { at: [Math.cos(i * 2.4) * 0.34 * (i ? 1 : 0), 0.1 + (i % 3) * 0.1, Math.sin(i * 2.4) * 0.34], scale: [1, 0.5, 0.86], turn: [0, i, 0], surface: 'weave' }, 10)), ...range(15, (i) => ball(0.05, i % 3 ? '#e8742c' : '#f0e6d0', { at: [Math.cos(i * 1.9 + seed) * 0.6, 0.12 + chance(i) * 0.24, Math.sin(i * 1.9 + seed) * 0.55], scale: [1.3, 1, 1] }, 7))]
/** The line of floats of a net that several boats' crews have laid out from the beach, a bow in the water. */
export const netBow = (x: number, z: number, rx: number, rz: number): BufferGeometry[] => copies([ball(0.11, '#f0e6d0', { scale: [1.3, 0.8, 1] }, 7)], range(58, (i) => { const a = (i / 57) * Math.PI; return { at: [x + Math.cos(a) * rx, 0.05, z + Math.sin(a) * rz] as Vec3 } }))
/** Where boards for the sand are lent: poles, a roof of palm leaves, and a rack. */
export const boardHut = (): BufferGeometry[] => [
  ...[-1.5, 1.5].flatMap((x) => [-1, 1].map((z) => rod(0.05, 0.06, 2.3, '#8d7350', { at: [x, 1.15, z], surface: 'planks' }, 7))), ...[-1, 1].map((k) => box(3.9, 0.07, 1.75, '#a88a58', { at: [0, 2.58, k * 0.78], turn: [k * 0.42, 0, 0], surface: 'weave' })), rod(0.04, 0.04, 3.1, '#8d7350', { at: [0, 1.15, 0.85], turn: [0, 0, Math.PI / 2] }, 7), rod(0.04, 0.04, 3.1, '#8d7350', { at: [0, 0.5, 0.95], turn: [0, 0, Math.PI / 2] }, 7),
  ...range(6, (i) => move(sled(BOARDS[i % 5]!), { at: [-1.2 + i * 0.48, BOARD.long / 2, 0.62], turn: [Math.PI / 2 - 0.16, 0, 0] })).flat(), soft(1.1, 0.42, 0.5, '#9a7a4c', { at: [-0.7, 0.21, -0.7], surface: 'planks' }),
]
/** Poles and streamers on top of a dune, so that one finds the way. */
export const flag = (color: string): BufferGeometry[] => [rod(0.02, 0.028, 3, '#a08358', { at: [0, 1.5, 0] }, 6), box(0.02, 0.42, 0.8, color, { at: [0, 2.72, 0.41], turn: [0.06, 0, 0] })]

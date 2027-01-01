import type { BufferGeometry } from 'three'
import { ball, box, cone, loft, move, ring, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam, chance, range } from '@/shared/nature/models/build'
import { dense } from '../kit/ways'
import { onFork } from './land'

const BAMBOO = '#b9a05c', OLD = '#8f7a48', WOOD = '#7a5a3c', THATCH = '#a08a58'

/** Poles of bamboo side by side on trestles that stand in the water, with a rail of thinner poles. `away`: how far a place is from the middle of any bridge, so that no rail crosses a way. */
export function bambooBridge(points: readonly Vec3[], wide: number, away: (x: number, z: number) => number): BufferGeometry[] {
  const at = dense(points, 2.4), out: BufferGeometry[] = []
  const side = (i: number): [number, number] => { const a = at[Math.max(i - 1, 0)]!, b = at[Math.min(i + 1, at.length - 1)]!, long = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [-(b[2] - a[2]) / long, (b[0] - a[0]) / long] }
  const place = (i: number, aside: number, up: number): Vec3 => { const [nx, nz] = side(i), [x, y, z] = at[i]!; return [x + nx * aside, y + up, z + nz * aside] }
  for (let i = 0; i + 1 < at.length; i++) {
    const [a, b] = [at[i]!, at[i + 1]!], crosses = (k: number) => [0.15, 0.5, 0.85].some((t) => { const p = place(i, k * (wide / 2 - 0.02), 0), q = place(i + 1, k * (wide / 2 - 0.02), 0); const x = p[0] + (q[0] - p[0]) * t, z = p[2] + (q[2] - p[2]) * t; return away(x, z) < wide / 2 - 0.3 || onFork(x, z) })
    for (const k of [-1, 1]) out.push(beam(place(i, k * (wide / 2 - 0.14), -0.13), place(i + 1, k * (wide / 2 - 0.14), -0.13), 0.13, OLD))
    // Split bamboo laid across
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), count = Math.round(long / 0.17)
    for (let n = 0; n < count; n++) { const t = (n + 0.5) / count, luck = chance(i * 31 + n); out.push(box(0.145, 0.05, wide + (luck - 0.5) * 0.14, luck > 0.7 ? '#a8904e' : luck > 0.3 ? BAMBOO : '#c8b070', { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.025, a[2] + (b[2] - a[2]) * t], turn: [0, yaw, 0], surface: 'trunk' })) }
    for (const k of [-1, 1]) { const foot = place(i, k * (wide / 2 - 0.02), 0); out.push(rod(0.045, 0.055, 1.05 + foot[1] + 1.5, OLD, { at: [foot[0], foot[1] + 1.05 - (1.05 + foot[1] + 1.5) / 2, foot[2]], surface: 'trunk' }, 6)); if (!crosses(k)) for (const up of [0.52, 1]) out.push(beam(place(i, k * (wide / 2 - 0.02), up), place(i + 1, k * (wide / 2 - 0.02), up), 0.06, up > 0.9 ? BAMBOO : OLD)) }
  }
  return out
}

/** Where one climbs: around the inside of the tower, a turn and a half. */
export const CLIMB: Vec3[] = [[-2.6, 0, 2.6], [2.6, 2.04, 2.6], [2.6, 4.08, -2.6], [-2.6, 6.12, -2.6], [-2.6, 8.16, 2.6], [2.6, 10.2, 2.6], [2.6, 12.25, -2.6]]
/** The look-out of the forest keepers: four posts, stairs inside, and a roof of leaves. Stands on a deck at y = 0. */
export function lookout(high: number): BufferGeometry[] {
  const H = 3.5, corners = [[-H, -H], [H, -H], [H, H], [-H, H]] as const, floors = [0, 4, 8, high - 0.2]
  return [
    ...corners.map(([x, z]) => rod(0.17, 0.22, high + 5.6, WOOD, { at: [x, (high + 5.6) / 2 - 2.4, z], surface: 'bark' }, 9)),
    ...floors.slice(1).flatMap((y) => corners.map(([x, z], i) => { const [nx, nz] = corners[(i + 1) % 4]!; return beam([x, y, z], [nx, y, nz], 0.2, WOOD) })),
    ...floors.slice(0, 3).flatMap((y, f) => corners.flatMap(([x, z], i) => { const [nx, nz] = corners[(i + 1) % 4]!, top = floors[f + 1]!; return f === 0 && i === 2 ? [] : [(i + f) % 2 ? beam([x, y + 0.2, z], [nx, top, nz], 0.1, WOOD) : beam([nx, y + 0.2, nz], [x, top, z], 0.1, WOOD)] })),
    // The floor at the top leaves a hole over the last flight
    box(5.9, 0.12, 8.4, '#9a7c54', { at: [-1.25, high - 0.08, 0], surface: 'planks' }), box(2.5, 0.12, 2.2, '#9a7c54', { at: [2.95, high - 0.08, -3.1], surface: 'planks' }), box(0.9, 0.12, 6.2, '#9a7c54', { at: [3.75, high - 0.08, 1.1], surface: 'planks' }),
    ...[0.5, 1.02].flatMap((up) => ([[-4.1, -4.1], [4.1, -4.1], [4.1, 4.1], [-4.1, 4.1]] as const).map(([x, z], i, all) => { const [nx, nz] = all[(i + 1) % 4]!; return beam([x, high + up, z], [nx, high + up, nz], 0.08, WOOD) })), ...[0.5, 1.02].map((up) => beam([1.75, high + up, 4.1], [1.75, high + up, -1.9], 0.07, WOOD)), ...range(8, (i) => rod(0.045, 0.045, 1.05, WOOD, { at: [i < 4 ? -4.1 : 4.1, high + 0.5, -3 + (i % 4) * 2] }, 6)),
    // Four slopes of thatch, with a ragged edge
    ...range(4, (k) => move([loft(range(5, (r) => range(13, (c): Vec3 => { const t = r / 4, u = (c / 12) * 2 - 1, w = 5.3 * (1 - t) + 0.12 * t; return [u * w, high + 2.7 + t * 2.9 - (r ? 0 : 0.14 * chance(c + k * 9)) - 0.25 * Math.sin(t * Math.PI), w] })), THATCH, { surface: 'weave' })], { turn: [0, (k * Math.PI) / 2, 0] })).flat(), cone(0.35, 0.8, OLD, { at: [0, high + 5.8, 0], surface: 'weave' }, 8),
  ]
}

/** A Chăm house by the river: on high posts because of the flood, with a stair in front and a loom in the shade below. */
export function riverHouse(w: number, tint: string, roof: string, seed: number): BufferGeometry[] {
  const F = 2.5, d = 8
  return [
    ...range(3, (i) => range(4, (k) => box(0.2, F, 0.2, '#6a5340', { at: [(i - 1) * (w / 2 - 0.25), F / 2, (k - 1.5) * 2.4], surface: 'planks' }))).flat(), box(w + 0.3, 0.18, d + 0.4, '#7d6043', { at: [0, F, 0], surface: 'planks' }),
    box(w, 2.7, d - 2, tint, { at: [0, F + 1.44, -1], surface: 'planks' }), ...[-1, 1].flatMap((k) => [box(0.95, 1.25, 0.08, '#e9e2cf', { at: [k * w * 0.32, F + 1.6, d / 2 - 2] }), ...[-1, 1].map((s) => box(0.46, 1.2, 0.05, ['#3f7f6a', '#3f6f96', '#8a5a3a'][seed % 3]!, { at: [k * w * 0.32 + s * 0.68, F + 1.6, d / 2 - 1.95], surface: 'planks' }))]), box(1.15, 2.1, 0.08, '#4a3626', { at: [0, F + 1.14, d / 2 - 1.97], surface: 'planks' }),
    ...[-1, 1].map((k) => box(w + 1, 0.1, d * 0.62, roof, { at: [0, F + 3.72, k * d * 0.26], turn: [k * 0.52, 0, 0], surface: 'roof' })), ...[-1, 1].map((k) => loft([[[k * w / 2, F + 2.7, -d / 2], [k * w / 2, F + 2.7, d / 2 - 2]], [[k * w / 2, F + 4.55, -0.4], [k * w / 2, F + 4.55, 0.4]]] as Vec3[][], tint, { surface: 'planks' })),
    ...[-1, 1].flatMap((k) => [beam([k * (w / 2), F + 0.95, d / 2], [k * 0.8, F + 0.95, d / 2], 0.08, '#e8e0cc'), ...range(4, (i) => box(0.06, 0.9, 0.06, '#e8e0cc', { at: [k * (0.9 + (i * (w / 2 - 0.9)) / 3), F + 0.5, d / 2] }))]),
    ...range(9, (i) => box(1.4, 0.07, 0.34, '#8a6a4a', { at: [0, F - 0.05 - i * 0.28, d / 2 + 0.3 + i * 0.3], surface: 'planks' })), ...[-1, 1].map((k) => beam([k * 0.72, F, d / 2 + 0.1], [k * 0.72, 0, d / 2 + 2.9], 0.11, '#6a5340')),
  ]
}
/** A loom with a cloth half done: squares and stars in red, green and yellow. */
export function loom(seed: number): BufferGeometry[] {
  const INK = [['#a8322a', '#e8c04a', '#2f6a4f'], ['#2f5a6a', '#f0e2c0', '#c8472c'], ['#6a2f5a', '#e0a83a', '#3f7f6a']][seed % 3]!
  return [
    ...[-0.7, 0.7].flatMap((x) => [box(0.09, 1.5, 0.09, WOOD, { at: [x, 0.75, -0.75], surface: 'planks' }), box(0.09, 0.85, 0.09, WOOD, { at: [x, 0.42, 0.75], surface: 'planks' }), beam([x, 0.72, -0.8], [x, 0.72, 0.8], 0.08, WOOD)]), box(1.5, 0.08, 0.08, WOOD, { at: [0, 1.48, -0.75] }), rod(0.06, 0.06, 1.4, '#a88a5c', { at: [0, 0.78, 0.72], turn: [0, 0, Math.PI / 2] }, 9),
    box(1.1, 0.008, 1.3, '#efe6cf', { at: [0, 0.77, -0.1] }), ...range(8, (r) => range(9, (c) => ((r + c) % 2 ? null : box(0.115, 0.012, 0.075, INK[(r + seed) % 3]!, { at: [(c - 4) * 0.12, 0.775, 0.62 - r * 0.082] })))).flat().filter((piece) => piece !== null), box(1.2, 0.3, 0.05, '#c8b894', { at: [0, 0.95, -0.18] }), box(1.1, 0.06, 0.3, WOOD, { at: [0, 0.45, 1.15], surface: 'planks' }),
    ...range(3, (i) => turned([[0, 0], [0.05, 0.02], [0.03, 0.16], [0.05, 0.2], [0, 0.2]], INK[i]!, { at: [0.95, 0, -0.3 + i * 0.2] }, 10)),
  ]
}

const WHITE = '#f0ece0', GREEN = '#3f8f72', GOLD = '#d9b04a'
/** An onion on a round neck, with a crescent. */
const onion = (r: number, at: Vec3) => move([turned([[r * 0.94, 0], [r * 0.94, r * 0.4], [r * 1.08, r * 0.62], [r * 1.14, r * 0.95], [r * 0.98, r * 1.35], [r * 0.6, r * 1.72], [r * 0.2, r * 1.98], [0.03, r * 2.2]], GREEN, { surface: 'plaster' }, 26), ring(r * 0.97, r * 0.05, GOLD, { at: [0, r * 0.42, 0], turn: [Math.PI / 2, 0, 0] }, 26), rod(0.02, 0.03, r * 0.5, GOLD, { at: [0, r * 2.4, 0] }, 6), ring(r * 0.15, r * 0.035, GOLD, { at: [0, r * 2.75, 0], turn: [0, 0, 0.9] }, 16, 4.7)], { at })
/** A window or a doorway that ends in a point, `w` wide and `h` high, as a flat shape with its frame, or only the frame. */
const pointed = (w: number, h: number, at: Vec3, color: string | null, yaw = 0) => { const line = range(15, (i): [number, number] => { const t = i / 14, u = Math.abs(t * 2 - 1); return [(t - 0.5) * w, h - w * 0.85 * (1 - Math.sqrt(1 - Math.min(u, 0.999) ** 1.6))] }); return move([...(color ? [loft([line.map(([x]): Vec3 => [x, 0, 0]), line.map(([x, y]): Vec3 => [x, y, 0])], color)] : []), ...line.slice(1).map(([x, y], i) => beam([line[i]![0], line[i]![1], 0.03], [x, y, 0.03], 0.1, GOLD))], { at, turn: [0, yaw, 0] }) }
export const PRAYER = { w: 17, d: 20 }
/** The mosque of the village, white and green: a porch with pointed arches towards the road (-z), a dome, and two minarets. No real building. */
export function mosque(): BufferGeometry[] {
  const { w, d } = PRAYER, front = -d / 2
  return [
    box(w + 2, 0.6, d + 3, '#cfc8b8', { at: [0, 0.3, -0.8], surface: 'concrete' }), ...range(3, (i) => box(6 + i * 0.5, 0.2, 0.4, '#cfc8b8', { at: [0, 0.5 - i * 0.2, front - 2.5 - i * 0.4], surface: 'concrete' })), box(w, 6, d - 3, WHITE, { at: [0, 3.6, 1.5], surface: 'plaster' }), box(w + 0.5, 0.3, d - 2.5, GREEN, { at: [0, 6.7, 1.5], surface: 'plaster' }), ...range(13, (i) => cone(0.28, 0.75, WHITE, { at: [(i - 6) * (w / 13), 7.2, front + 3.1] }, 6)),
    // The porch
    box(w, 0.9, 3, WHITE, { at: [0, 5.9, front + 1.5], surface: 'plaster' }), box(w + 0.4, 0.2, 3.3, GREEN, { at: [0, 6.45, front + 1.5] }), ...range(6, (i) => rod(0.22, 0.26, 4.9, WHITE, { at: [(i - 2.5) * (w / 5) * 0.96, 3.05, front + 0.3], surface: 'plaster' }, 12)), ...range(5, (i) => pointed(w / 5 - 0.5, 4.6, [(i - 2) * (w / 5) * 0.96, 0.6, front + 0.32], null, Math.PI)).flat(),
    pointed(2.2, 3.9, [0, 0.6, front + 2.97], '#4a3424', Math.PI), ...[-2, -1, 1, 2].map((i) => pointed(1.3, 2.7, [i * 3.2, 1.5, front + 2.97], '#3a6a78', Math.PI)), ...[-1, 1].flatMap((k) => range(5, (i) => pointed(1.3, 2.9, [k * (w / 2 + 0.03), 1.4, -4.6 + i * 3.1], '#3a6a78', (k * Math.PI) / 2))), rod(4, 4, 1.2, WHITE, { at: [0, 7.3, 2], surface: 'plaster' }, 26), ...onion(3.7, [0, 7.8, 2]),
    ...[-1, 1].flatMap((k) => { const x = k * (w / 2 - 0.4), z = front + 1; return [box(2, 7.4, 2, WHITE, { at: [x, 4.3, z], surface: 'plaster' }), box(2.3, 0.25, 2.3, GREEN, { at: [x, 8, z] }), rod(0.75, 0.85, 4, WHITE, { at: [x, 10, z], surface: 'plaster' }, 8), rod(1.15, 1, 0.25, GREEN, { at: [x, 12, z] }, 8), ...range(8, (i) => rod(0.06, 0.06, 1.3, WHITE, { at: [x + Math.cos(i * 0.785) * 0.75, 12.8, z + Math.sin(i * 0.785) * 0.75] }, 6)), rod(0.95, 0.95, 0.18, WHITE, { at: [x, 13.5, z] }, 12), ...onion(0.85, [x, 13.55, z])] }),
  ].flat()
}

/** An open shed of palm leaves on posts, where sugar is boiled. */
export function sugarHut(w: number, d: number): BufferGeometry[] {
  return [
    ...[-1, 1].flatMap((x) => [-1, 0, 1].map((z) => rod(0.08, 0.1, 2.9, '#6f5a42', { at: [x * w * 0.46, 1.45, z * d * 0.46], surface: 'bark' }, 7))),
    ...[-1, 1].map((k) => loft(range(5, (r) => range(17, (c): Vec3 => { const t = r / 4; return [k * (w * 0.62 * (1 - t)), 2.35 + t * 1.9 - (r ? 0 : 0.12 * chance(c + k)) - 0.12 * Math.sin(t * Math.PI), (c / 16 - 0.5) * (d + 1.2) * k] })), THATCH, { surface: 'weave' })), ...[-1, 1].flatMap((k) => range(9, (r) => range(26, (c) => { const t = r / 9, sway = chance(r * 31 + c + k * 7); return rod(0.012, 0.11, w * 0.13, sway > 0.5 ? '#a48a55' : '#8d7443', { at: [k * w * 0.62 * (1 - t - 0.03), 2.36 + t * 1.9 - 0.12 * Math.sin(t * Math.PI) + 0.07, ((c + sway) / 26 - 0.5) * (d + 1.1)], turn: [0, 0, k * (0.99 + sway * 0.06)], scale: [1, 1, 2.6], surface: 'weave' }, 4) })).flat()), beam([0, 4.28, -d / 2 - 0.6], [0, 4.28, d / 2 + 0.6], 0.16, OLD),
  ]
}
/** Firewood, pots for the juice, and round cakes of sugar wrapped in leaves. */
export const sugarThings = (): BufferGeometry[] => [
  ...range(22, (i) => rod(0.05, 0.06, 1.1, i % 2 ? '#7a6248' : '#8f7656', { at: [0, 0.07 + Math.floor(i / 6) * 0.12, (i % 6) * 0.13], turn: [0, 0, Math.PI / 2], surface: 'bark' }, 6)),
  ...range(5, (i) => move([turned([[0, 0], [0.16, 0.02], [0.22, 0.16], [0.17, 0.32], [0.1, 0.38], [0.12, 0.42]], '#8a5a3c', {}, 16)], { at: [1.3 + (i % 3) * 0.48, 0, (i > 2 ? 0.48 : 0) + 0.1] })).flat(),
  box(1.3, 0.06, 0.7, '#9a7c54', { at: [3.2, 0.7, 0.3], surface: 'planks' }), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.06, 0.7, 0.06, WOOD, { at: [3.2 + x * 0.58, 0.35, 0.3 + z * 0.28] }))), ...range(12, (i) => rod(0.075, 0.075, 0.16, i % 3 ? '#8f9a4a' : '#a5ad5c', { at: [2.75 + (i % 6) * 0.18, 0.81, 0.15 + Math.floor(i / 6) * 0.24] }, 12)), ...range(5, (i) => rod(0.06, 0.06, 0.035, '#b8742c', { at: [2.9 + i * 0.15, 0.92, 0.27] }, 14)),
]
/** The ladder of a palm climber: one old bamboo with the stubs of its branches, tied to the trunk. */
export const climbingPole = (high: number): BufferGeometry[] => [rod(0.045, 0.06, high, BAMBOO, { at: [0, high / 2, 0], surface: 'trunk' }, 7), ...range(Math.floor(high / 0.38), (i) => rod(0.018, 0.022, 0.2, OLD, { at: [i % 2 ? 0.1 : -0.1, 0.35 + i * 0.38, 0], turn: [0, 0, i % 2 ? -1.1 : 1.1] }, 5)), ...range(Math.floor(high / 1.7), (i) => ring(0.27, 0.014, '#6a5a3c', { at: [0, 0.8 + i * 1.7, -0.2], turn: [Math.PI / 2, 0, 0] }, 12))]

/** A nest of sticks with two storks' heads looking out. */
export const nest = (seed: number): BufferGeometry[] => [...range(16, (i) => rod(0.012, 0.016, 0.9, i % 2 ? '#6a5a44' : '#7f6c50', { at: [(chance(i + seed) - 0.5) * 0.3, 0.06 + (i % 4) * 0.045, (chance(i + seed + 30) - 0.5) * 0.3], turn: [(chance(i) - 0.5) * 0.3, i * 0.8, Math.PI / 2] }, 4)), ...range(2, (i) => [ball(0.16, '#f2f0e8', { at: [i * 0.3 - 0.15, 0.32, 0], scale: [1.5, 0.8, 0.85] }, 10), rod(0.022, 0.035, 0.32, '#f2f0e8', { at: [i * 0.3 - 0.02, 0.52, 0], turn: [0, 0, -0.3] }, 6), ball(0.045, '#f2f0e8', { at: [i * 0.3 + 0.04, 0.69, 0] }, 7), cone(0.014, 0.15, '#3a3a38', { at: [i * 0.3 + 0.14, 0.67, 0], turn: [0, 0, -1.7] }, 5)]).flat()]
/** Water lilies: a few pads, and flowers that stand out of the water. */
export const lilies = (seed: number): BufferGeometry[] => range(9, (i) => { const x = (chance(i + seed) - 0.5) * 3.4, z = (chance(i * 3 + seed) - 0.5) * 3.4, r = 0.2 + chance(i + seed * 2) * 0.16; return [turned([[0, 0.045], [r * 0.8, 0.045], [r, 0.06]], i % 3 ? '#5a8a44' : '#7a6a3c', { at: [x, 0, z], turn: [0, i, 0] }, 14), ...(i % 2 ? [] : [rod(0.01, 0.012, 0.26, '#7a8a4a', { at: [x + 0.14, 0.13, z] }, 5), ...range(9, (k) => cone(0.022, 0.13, k % 2 ? '#d86a9a' : '#ec94b8', { at: [x + 0.14 + Math.cos(k * 0.7) * 0.035, 0.3, z + Math.sin(k * 0.7) * 0.035], turn: [Math.sin(k * 0.7) * 0.6, 0, -Math.cos(k * 0.7) * 0.6] }, 4))])] }).flat()

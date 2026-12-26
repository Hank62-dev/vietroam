import type { BufferGeometry } from 'three'
import { ball, box, loft, move, ring, rod, slab, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam, chance, range } from '@/shared/nature/models/build'
import { hall, threeGates } from '@/shared/nature/models/temple'
import { CITY, floorAt, FOOTBRIDGE, REACH } from './land'

const WOOD = '#5a3422', DARK = '#3d2417', PINK = '#c68a72', TILES = '#7c4a38', BAMBOO = '#c9a35c', STONE = '#9a9080'
const half = (turnBy: number, count: number, r: number, x: number, y: number): [number, number][] => range(count + 1, (i) => { const a = Math.PI - (i / count) * Math.PI * turnBy; return [x + Math.cos(a) * r, y + Math.sin(a) * r] })

/** The Japanese bridge: three arches of stone, a wooden floor that rises to the middle, a tiled roof all the way, and a small temple on its north side. Runs along x; water is at y = 0. */
export const WALK = 1.75
export function coveredBridge(): BufferGeometry[] {
  const POSTS = 9, at = (i: number) => -REACH + 1.1 + ((REACH * 2 - 2.2) * i) / (POSTS - 1), eaves = (x: number) => floorAt(x) + 2.5
  // From one end to the other: its foot, the arches cut out of it, and the line of the floor back again
  const side: [number, number][] = [[-REACH, -2.6], ...[-3.5, 0, 3.5].flatMap((x): [number, number][] => [[x - 1.35, -2.6], ...half(1, 8, 1.35, x, 0.1), [x + 1.35, -2.6]]), [REACH, -2.6], ...range(13, (i): [number, number] => { const x = REACH - (i / 12) * REACH * 2; return [x, floorAt(x) - 0.16] })]
  const roof = (x0: number, x1: number, up: number): BufferGeometry[] => {
    const across = (x: number, sunk = 0): Vec3[] => [-2.85, -2.1, -1.2, 0, 1.2, 2.1, 2.85].map((z) => { const t = Math.abs(z) / 2.85, flare = Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 4 * 0.28 * t; return [x, eaves(x) + up - 0.18 + 1.75 * (1 - t) ** 1.25 + flare - sunk, z] })
    const xs = range(9, (i) => x0 + ((x1 - x0) * i) / 8)
    return [loft(xs.map((x) => across(x)), TILES, { surface: 'roof' }), loft(xs.map((x) => across(x, 0.14).reverse()), DARK, { surface: 'planks' }), ...xs.slice(1).map((x, i) => { const a = xs[i]!; return beam([a, eaves(a) + up + 1.62, 0], [x, eaves(x) + up + 1.62, 0], 0.26, '#b9a58c') }),
      ...[x0, x1].flatMap((x) => [-1, 1].flatMap((k) => range(4, (j) => { const line = across(x), a = line[k < 0 ? j : 6 - j]!, b = line[k < 0 ? j + 1 : 5 - j] ?? line[3]!; return j < 3 ? [beam([a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], 0.17, '#b9a58c')] : [] }).flat())),
      // Blue and white plates set into the ridge
      ...range(Math.round((x1 - x0) / 0.8), (i) => { const x = x0 + 0.5 + i * 0.8; return [-1, 1].map((k) => rod(0.1, 0.1, 0.02, i % 2 ? '#e4ebee' : '#4f7fae', { at: [x, eaves(x) + up + 1.64, k * 0.14], turn: [Math.PI / 2, 0, 0] }, 12)) }).flat()]
  }
  const gate: [number, number][] = [[-2.75, 0], [-2.75, 2.75], [-3, 2.95], [-2.3, 3.25], [-1.5, 4.15], [0, 4.5], [1.5, 4.15], [2.3, 3.25], [3, 2.95], [2.75, 2.75], [2.75, 0], [1.25, 0], [1.25, 1.35], ...half(1, 10, 1.25, 0, 1.35).reverse().slice(1, -1), [-1.25, 1.35], [-1.25, 0]]
  return [
    slab(side, 4.5, STONE, { surface: 'stone' }), ...[-1.75, 1.75].map((x) => soft(0.7, 1.6, 5.6, '#8a8070', { at: [x, -0.5, 0], surface: 'stone' })),
    ...range(20, (i) => { const x = -REACH + 0.48 + i * 0.96; return box(0.93, 0.09, 3.9, i % 3 ? '#7d5236' : '#875b3d', { at: [x, floorAt(x) - 0.04, 0], turn: [0, 0, Math.atan2(floorAt(x + 0.5) - floorAt(x - 0.5), 1)], surface: 'planks' }) }),
    ...range(POSTS, (i) => { const x = at(i), y = floorAt(x), high = eaves(x) - y + (Math.abs(x) < 4 ? 0.62 : 0); return [...[-1.95, 1.95].flatMap((z) => [box(0.2, high, 0.2, WOOD, { at: [x, y + high / 2, z], surface: 'planks' }), rod(0.17, 0.2, 0.16, STONE, { at: [x, y + 0.06, z] }, 10)]), box(0.16, 0.24, 4.2, WOOD, { at: [x, y + high - 0.25, 0], surface: 'planks' }), box(0.14, 0.7, 0.14, WOOD, { at: [x, y + high + 0.2, 0] })] }).flat(),
    // Low walls to sit on, bars above them
    ...range(POSTS - 1, (i) => { const x0 = at(i), x1 = at(i + 1), x = (x0 + x1) / 2, y = floorAt(x), tilt = Math.atan2(floorAt(x1) - floorAt(x0), x1 - x0); return [-1.95, 1.95].flatMap((z) => (z < 0 && Math.abs(x) < 1.4 ? [] : [box(x1 - x0, 0.5, 0.12, WOOD, { at: [x, y + 0.27, z], turn: [0, 0, tilt], surface: 'planks' }), box(x1 - x0, 0.07, 0.5, '#7d5236', { at: [x, y + 0.5, z - Math.sign(z) * 0.18], turn: [0, 0, tilt], surface: 'planks' }), box(x1 - x0, 0.07, 0.1, WOOD, { at: [x, y + 1.02, z], turn: [0, 0, tilt] }), ...range(6, (k) => box(0.045, 0.46, 0.045, WOOD, { at: [x0 + ((x1 - x0) * (k + 0.5)) / 6, y + 0.77, z] }))])) }).flat(),
    ...roof(-REACH + 0.2, -3.9, 0), ...roof(3.9, REACH - 0.2, 0), ...roof(-4.3, 4.3, 0.62),
    ...[-1, 1].map((k) => slab(gate, 0.5, PINK, { at: [k * (REACH + 0.05), CITY, 0], turn: [0, Math.PI / 2, 0], surface: 'plaster' })), ...[-1, 1].map((k) => box(0.12, 0.42, 1.5, '#7a2a20', { at: [k * (REACH + 0.34), CITY + 3.2, 0], surface: 'planks' })),
    // Monkeys watch one end, dogs the other
    ...[-1, 1].flatMap((k) => [-1, 1].flatMap((side) => move([box(0.42, 0.55, 0.42, '#8f8370', { at: [0, 0.27, 0], surface: 'stone' }), ball(0.17, k < 0 ? '#8a4a2c' : '#6f5a44', { at: [0, 0.74, 0], scale: [1, 1.25, 1] }, 10), ball(0.12, k < 0 ? '#a05a36' : '#7d6850', { at: [-k * 0.05, 1.03, 0] }, 10), soft(0.12, 0.08, 0.09, k < 0 ? '#d3a98a' : '#5a4836', { at: [-k * 0.16, 1, 0] }), ...[-1, 1].map((ear) => ball(0.045, k < 0 ? '#d3a98a' : '#5a4836', { at: [0, k < 0 ? 1.04 : 1.16, ear * 0.11] }, 7)), box(0.44, 0.34, 0.03, '#a8322a', { at: [0, 0.62, side * -0.2], scale: [0.6, 0.8, 1] })], { at: [k * (REACH - 1.35), floorAt(REACH - 1.35), side * 1.5] }))),
    // The temple of the northern god, on its own pier
    box(6, 4.6, 4.9, '#8f8573', { at: [0, floorAt(0) - 2.62, -4.7], surface: 'stone' }), ...move(hall(4.9, 3.8, { base: 0.18, high: 2.5, bays: 3, porch: 0.5, roof: 1.5, wall: PINK, tile: TILES }), { at: [0, floorAt(0) - 0.2, -4.65] }),
  ]
}

/** An Hội bridge: a slim arch for people on foot, with lamps along its rails. */
export function footbridge(): BufferGeometry[] {
  const legs = FOOTBRIDGE.slice(1).map((to, i) => ({ from: FOOTBRIDGE[i]!, to }))
  return [
    ...legs.flatMap(({ from, to }) => { const long = Math.hypot(to[1] - from[1], to[2] - from[2]), tilt = -Math.atan2(to[1] - from[1], to[2] - from[2]), at = (up: number, x: number): Vec3 => [from[0] + x, (from[1] + to[1]) / 2 + up, (from[2] + to[2]) / 2]; return [box(5, 0.36, long + 0.1, '#a39a88', { at: at(-0.2, 0), turn: [tilt, 0, 0], surface: 'concrete' }), box(4.5, 0.05, long + 0.1, '#8a5f42', { at: at(-0.005, 0), turn: [tilt, 0, 0], surface: 'planks' }), ...[-1, 1].flatMap((k) => [box(0.12, 0.1, long, WOOD, { at: at(1.05, k * 2.4), turn: [tilt, 0, 0], surface: 'planks' }), box(0.07, 0.07, long, WOOD, { at: at(0.3, k * 2.4), turn: [tilt, 0, 0] }), ...range(Math.round(long / 0.32), (i) => { const t = (i + 0.5) / Math.round(long / 0.32); return box(0.05, 0.75, 0.05, WOOD, { at: [from[0] + k * 2.4, from[1] + (to[1] - from[1]) * t + 0.66, from[2] + (to[2] - from[2]) * t] }) })])] }),
    ...[-8, 8].flatMap((z) => [box(3.6, 5.2, 1, '#9a9080', { at: [-30, 0.7, z], surface: 'stone' }), box(4.4, 0.4, 1.5, '#a89f8c', { at: [-30, 3.15, z], surface: 'concrete' })]),
  ]
}

/** Gate of the Fujian hall: 21 by 11 metres, in pink, green and yellow. */
export const GATE = { w: 10.6, h: 5.4, scale: 1.45 }
export const fujianGate = (): BufferGeometry[] => [
  ...move(threeGates(GATE.w, GATE.h, { wall: '#d58d78', tile: '#4f8a5c', trim: '#e0bf7a' }), { scale: GATE.scale }),
  // Round windows in the wings, clouds on the ridge
  ...[-1, 1].flatMap((k) => [ring(0.85, 0.12, '#e0bf7a', { at: [k * 9.1, 2.6, 1.0] }, 28), ...range(5, (i) => rod(0.05, 0.05, 1.6 - Math.abs(i - 2) * 0.32, '#3f7a52', { at: [k * 9.1 + (i - 2) * 0.3, 2.6, 1.0] }, 6)), box(2.6, 4.6, 0.9, '#d58d78', { at: [k * 9.1, 2.3, 0.45], surface: 'plaster' }), box(2.9, 0.3, 1.2, '#4f8a5c', { at: [k * 9.1, 4.7, 0.45], surface: 'roof' })]),
  box(3.4, 0.9, 0.1, '#2f5f8a', { at: [0, 6.75, 1.3] }), ...range(4, (i) => box(0.5, 0.56, 0.05, '#f0d27a', { at: [-1.2 + i * 0.8, 6.75, 1.37] })),
]
/** Incense that burns for days, hanging from the beams in wide spirals. */
export const coil = ([x, y, z]: Vec3): BufferGeometry[] => range(9, (i) => ring(0.05 + i * 0.05, 0.012, i % 2 ? '#b5633f' : '#a85536', { at: [x, y - i * 0.13, z], turn: [Math.PI / 2 + 0.06, 0, i] }, 20)).concat(rod(0.004, 0.004, 0.6, '#c43a2c', { at: [x, y + 0.3, z] }, 4), box(0.12, 0.2, 0.01, '#d9382c', { at: [x, y - 1.32, z] }))

/** A square well of old brick with a bucket on its rim. */
export const well = (at: Vec3): BufferGeometry[] => move([
  ...[[0, -1], [0, 1], [-1, 0], [1, 0]].flatMap(([a, b]) => [box(a ? 0.28 : 1.9, 0.72, a ? 1.9 : 0.28, '#a3664a', { at: [a! * 0.82, 0.36, b! * 0.82], surface: 'brick' }), box(a ? 0.36 : 2.02, 0.1, a ? 2.02 : 0.36, '#a59c8a', { at: [a! * 0.82, 0.75, b! * 0.82], surface: 'stone' })]),
  box(1.4, 0.04, 1.4, '#16201c', { at: [0, 0.2, 0], surface: 'broth' }), turned([[0.13, 0], [0.18, 0.3], [0.17, 0.3], [0.12, 0.02]], '#4a5a60', { at: [0.82, 0.8, 0.3] }, 14), ring(0.17, 0.01, '#8a8f92', { at: [0.82, 1.12, 0.3], turn: [0, 0.4, 0] }, 14, Math.PI), ...range(4, (i) => ring(0.13 + i * 0.012, 0.014, '#c9a878', { at: [-0.8, 0.83 + i * 0.022, -0.4], turn: [Math.PI / 2, 0, 0] }, 16)),
  box(4.6, 0.06, 4.6, '#a8876a', { at: [0, 0.03, 0], surface: 'brick' }),
], { at })

const frame = (at: Vec3, size: number) => move([...range(6, (i) => ring(0.24, 0.006, BAMBOO, { turn: [0, (i * Math.PI) / 6, 0], scale: [1, 1.15, 1] }, 20)), ...[-1, 1].map((k) => rod(0.06, 0.06, 0.03, '#7a4a2c', { at: [0, k * 0.27, 0] }, 12))], { at, scale: size })
/** Where lanterns are made: a low table with ribs of bamboo, bolts of silk, frames that still have no skin. */
export const lanternBench = (at: Vec3, turn: number): BufferGeometry[] => move([
  box(1.9, 0.05, 0.8, '#8a5a34', { at: [0, 0.62, 0], surface: 'planks' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.07, 0.6, 0.07, '#6a4426', { at: [a * 0.85, 0.3, b * 0.32] }))), ...frame([-0.55, 0.96, 0], 1), ...frame([0.05, 0.9, 0.12], 0.75),
  ...range(14, (i) => rod(0.005, 0.005, 0.7, BAMBOO, { at: [0.55 + (chance(i) - 0.5) * 0.16, 0.66 + chance(i + 4) * 0.03, 0.05], turn: [Math.PI / 2, chance(i + 8) * 0.4, 0] }, 5)), ...['#c23a2c', '#e0a032', '#3f7a5a', '#7a3a78'].map((color, i) => rod(0.05, 0.05, 0.62, color, { at: [0.78 - (i % 2) * 0.11, 0.7 + Math.floor(i / 2) * 0.09, -0.28], turn: [0, 0, Math.PI / 2] }, 10)), turned([[0.05, 0], [0.06, 0.1], [0.05, 0.1]], '#e8e4da', { at: [0.3, 0.65, -0.2] }, 12),
], { at, turn: [0, turn, 0] })

/** A square net on four bent poles that is lowered into the river and lifted with a winch. */
export function liftNet(): BufferGeometry[] {
  const R = 6.5, TOP = 4.4, at = (u: number, v: number): Vec3 => { const a = u * 2 - 1, b = v * 2 - 1; return [a * R, TOP - 2.9 * (1 - a * a) * (1 - b * b) - 0.5 * ((1 - a * a) + (1 - b * b)), b * R] }
  return [
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => beam([a * (R + 1.6), -2, b * (R + 1.6)], [a * R, TOP + 0.4, b * R], 0.13, '#8a6f4a'))),
    ...range(13, (i) => range(10, (k) => [beam(at(i / 12, k / 10), at(i / 12, (k + 1) / 10), 0.018, '#a9b6b0'), beam(at(k / 10, i / 12), at((k + 1) / 10, i / 12), 0.018, '#a9b6b0')])).flat(2),
  ]
}

/** A low hut with a roof of palm leaves. */
export const thatchedHut = (at: Vec3, turn = 0): BufferGeometry[] => move(hall(7, 4.6, { base: 0.22, high: 2.3, bays: 3, porch: 0, roof: 2.3, open: true, tile: '#a48a58', wood: '#7a5a36', ornament: null, curl: 0 }), { at, turn: [0, turn, 0] })
/** Who sells paper lanterns for the river: a tray full of them on a stool. */
export const candleTray = (at: Vec3): BufferGeometry[] => move([box(0.9, 0.05, 0.6, '#b98a4a', { at: [0, 0.5, 0], surface: 'planks' }), rod(0.2, 0.24, 0.48, '#8a6236', { at: [0, 0.24, 0], surface: 'planks' }, 12), ...range(10, (i) => box(0.13, 0.14, 0.13, ['#ffb347', '#ff7a4a', '#ff8fa8', '#c9e06a', '#fff0c4'][i % 5]!, { at: [-0.34 + (i % 5) * 0.17, 0.6, i < 5 ? -0.14 : 0.12], surface: 'lamp' }))], { at })

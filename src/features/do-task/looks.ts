import type { BufferGeometry } from 'three'
import type { Thing } from '@/entities/task'
import { beam } from '@/shared/nature/models/build'
import { ball, blob, box, cone, frustum, merge, move, ring, rod, soft, turned } from '@/shared/lib/mesh-kit'
import { BOARDS, sled } from '@/shared/nature/models/sled'
import { bush, coffeeBush, shadeTree, teaRow, type Plant } from '@/shared/nature/models/foliage'
import { bowlOfCoals, flowerBed, fishShape, hatShape, squidShape } from './shapes'

const range = <T,>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i)), chance = (i: number) => { const s = Math.sin(i * 63.1 + 2.3) * 7919.7; return s - Math.floor(s) }
const WOOD = '#7a5636'

/** A clump of rice in wet mud. */
const rice = (tall: number) => range(9, (i) => range(6, (k) => { const x = ((i % 3) - 1) * 0.24, z = (Math.floor(i / 3) - 1) * 0.24, a = k * 1.05 + i; return cone(0.009, tall * (0.8 + chance(i * 7 + k) * 0.4), k % 2 ? '#7fb53f' : '#93c855', { at: [x + Math.cos(a) * 0.03, tall * 0.42, z + Math.sin(a) * 0.03], turn: [Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22], surface: 'leaves' }, 4) })).flat()
const mound = (r: number, color = '#5d4430') => blob(r, color, { scale: [1, 0.32, 1], at: [0, 0.02, 0] }, 2)
/** Earth thrown up around a hole. */
const dug = () => [rod(0.24, 0.2, 0.03, '#2c1f15', { at: [0, 0.012, 0] }, 16), ...range(16, (i) => { const a = i * 0.393 + chance(i) * 0.2, far = 0.32 + chance(i + 5) * 0.12; return blob(0.075 + chance(i + 9) * 0.05, i % 3 ? '#5d4430' : '#6e523a', { at: [Math.cos(a) * far, 0.02, Math.sin(a) * far], scale: [1.2, 0.6, 1.1] }, 1) })]
/** Ripe among the leaves of a coffee bush, close to where its branches end. */
const cherries = (seed: number) => range(46, (i) => { const high = chance(i * 5 + seed), a = i * 2.399, far = (0.74 * (1 - high ** 2.4) ** 0.6 + 0.06) * (0.86 + chance(i) * 0.3); return ball(0.021, i % 6 ? '#c22a24' : '#dc7a2e', { at: [Math.cos(a) * far, 0.44 + high * 1.12, Math.sin(a) * far] }, 7) })
const lantern = (color: string, lit: boolean, y: number) => [turned([[0.02, 0.36], [0.13, 0.3], [0.22, 0.17], [0.22, 0.09], [0.13, -0.05], [0.03, -0.1]], color, { at: [0, y, 0], surface: lit ? 'lamp' : 'plain' }, 14), rod(0.07, 0.07, 0.03, '#3a2418', { at: [0, y + 0.34, 0] }, 10), rod(0.05, 0.05, 0.025, '#3a2418', { at: [0, y - 0.09, 0] }, 10), rod(0.004, 0.012, 0.2, '#c23a2c', { at: [0, y - 0.2, 0] }, 6)]
const pole = () => [rod(0.03, 0.045, 2.55, '#a5824a', { at: [0, 1.27, -0.32], surface: 'planks' }), rod(0.018, 0.018, 0.5, '#a5824a', { at: [0, 2.42, -0.12], turn: [Math.PI / 2, 0, 0], surface: 'planks' }), turned([[0.24, 0], [0.22, 0.07], [0.06, 0.1]], '#8f8674', { at: [0, 0, -0.32], surface: 'stone' }, 14)]
const pineapple = (at: [number, number, number]) => move([ball(0.08, '#d39a34', { scale: [1, 1.35, 1] }, 10), ...range(6, (i) => cone(0.022, 0.15, i % 2 ? '#5f8a44' : '#7a9c50', { at: [Math.cos(i * 1.05) * 0.028, 0.15, Math.sin(i * 1.05) * 0.028], turn: [Math.sin(i * 1.05) * 0.4, 0, -Math.cos(i * 1.05) * 0.4], surface: 'leaves' }, 4))], { at })
const parcel = (at: [number, number, number], turn: number) => move([box(0.34, 0.22, 0.25, '#b98d5a', { at: [0, 0.11, 0] }), box(0.05, 0.226, 0.254, '#8a2f24', { at: [0, 0.11, 0] }), box(0.344, 0.226, 0.03, '#8a2f24', { at: [0, 0.11, 0] })], { at, turn: [0, turn, 0] })
/** A blue swimmer crab, flat against what it hangs in: its back is towards -z. */
const crab = (at: [number, number, number], turn: number) => move([ball(0.07, '#5f7f94', { scale: [1.35, 0.85, 0.42] }, 10), ...range(5, (i) => ball(0.01, '#c9d6da', { at: [(i - 2) * 0.03, 0.012 * (i % 2), -0.03] }, 5)), ...[-1, 1].flatMap((k) => [rod(0.012, 0.014, 0.12, '#4f6fae', { at: [k * 0.12, 0.05, 0], turn: [0, 0, -k * 1.0] }, 6), cone(0.02, 0.09, '#c8603a', { at: [k * 0.17, 0.12, 0], turn: [0, 0, k * 0.3] }, 6), ...range(3, (i) => rod(0.005, 0.007, 0.13, '#6f8fae', { at: [k * 0.13, -0.01 - i * 0.03, 0], turn: [0, 0, k * (1.5 + i * 0.35)] }, 4))])], { at, turn: [0, 0, turn] })
const stand = (w = 0.9, d = 0.6, h = 0.72) => [box(w, 0.05, d, '#8a6a48', { at: [0, h, 0], surface: 'planks' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.025, 0.03, h, WOOD, { at: [a * (w / 2 - 0.06), h / 2, b * (d / 2 - 0.06)] }, 7)))]

type Look = (done: boolean, seed: number) => BufferGeometry[] | null
/** How each looks before and after the hands have been at it. Null is nothing at all. The front is -z. */
export const THINGS: Record<Exclude<Thing, 'goat'>, Look> = {
  rice: (done) => [box(1.62, 0.04, 1.62, done ? '#6b6a4a' : '#7d7a62', { at: [0, 0.015, 0], surface: 'paddy' }), ...(done ? rice(0.42) : [])],
  sapling: (done) => (done ? [mound(0.4), rod(0.014, 0.014, 1.05, '#c0a063', { at: [0.12, 0.5, 0], turn: [0, 0, 0.1] }, 6)] : dug()),
  flowers: (done, seed) => flowerBed(seed, done),
  coffee: (done, seed) => (done ? null : cherries(seed)),
  litter: (done, seed) => (done ? null : [turned([[0, 0], [0.034, 0.005], [0.034, 0.14], [0.014, 0.19], [0.014, 0.21]], '#a8cfdc', { at: [0.1, 0.035, 0], turn: [Math.PI / 2, 0, chance(seed) * 3] }, 10), blob(0.1, '#e8e6e0', { at: [-0.12, 0.05, 0.06], scale: [1.3, 0.5, 1] }, 1), box(0.1, 0.02, 0.14, '#c8503a', { at: [0.02, 0.02, -0.16], turn: [0, chance(seed + 1) * 3, 0.1] })]),
  driftwood: (done, seed) => (done ? null : range(3, (i) => rod(0.03, 0.045, 0.7 + chance(i + seed) * 0.4, '#a08b70', { at: [0, 0.05 + i * 0.05, (i - 1) * 0.12], turn: [Math.PI / 2, i * 0.5 + seed, 0], surface: 'trunk' }, 7))),
  lantern: (done) => [...pole(), ...(done ? lantern('#d9382c', true, 2.02) : [])],
  cloth: (done) => [...[-0.8, 0.8].map((x) => rod(0.028, 0.035, 2.1, '#a5824a', { at: [x, 1.05, -0.2], surface: 'planks' })), rod(0.018, 0.018, 1.8, '#a5824a', { at: [0, 2.05, -0.2], turn: [0, 0, Math.PI / 2] }), ...(done ? range(7, (i) => box(0.21, 1.45, 0.02, '#2c3f73', { at: [(i - 3) * 0.2, 1.31, -0.2 + (i % 2) * 0.035], turn: [0, i % 2 ? 0.16 : -0.16, 0] })) : [turned([[0.24, 0], [0.32, 0.22], [0.3, 0.23]], '#c9a35c', { at: [0, 0, 0.1], surface: 'planks' }, 16)])],
  gourds: (done) => [
    rod(0.03, 0.05, 4.2, '#b8954f', { at: [0, 2.1, -0.34], surface: 'planks' }), rod(0.02, 0.02, 0.62, '#b8954f', { at: [0, 2.42, -0.12], turn: [Math.PI / 2, 0, 0], surface: 'planks' }), turned([[0.22, 0], [0.2, 0.09], [0.06, 0.12]], '#7a5a3c', { at: [0, 0, -0.34], surface: 'planks' }, 14),
    ...(done ? range(4, (i) => [rod(0.004, 0.004, 0.3, '#d8d0b8', { at: [i % 2 ? 0.1 : -0.1, 2.26 + i * 0.4, -0.3 + (i ? 0 : 0.26)] }, 4), ...(i % 2 ? pineapple([0.1, 1.86 + i * 0.4, -0.3]) : [ball(0.13, '#c8752c', { at: [-0.1, 2.0 + i * 0.4, i ? -0.3 : -0.04], scale: [1, 0.72, 1] }, 12)])]).flat() : [turned([[0.24, 0], [0.32, 0.2], [0.3, 0.21]], '#c9a35c', { at: [0, 0, 0.1], surface: 'planks' }, 16)]),
  ],
  steamer: () => [...bowlOfCoals(), turned([[0.2, 0.4], [0.3, 0.46], [0.31, 0.66], [0.29, 0.67]], '#b4bbbd', { surface: 'steel' }, 24), rod(0.28, 0.28, 0.015, '#f3efe2', { at: [0, 0.66, 0] }, 26), rod(0.22, 0.22, 0.006, '#fdfaf0', { at: [0, 0.672, 0] }, 26), ...range(5, (i) => rod(0.235, 0.235, 0.007, i % 2 ? '#f5f0e2' : '#e9e0c8', { at: [0.72, 0.56 + i * 0.012, 0] }, 20)), ...move(stand(0.62, 0.6, 0.52), { at: [0.72, 0, 0] })],
  fruit: (done, seed) => (done ? null : range(34, (i) => { const a = i * 2.399, far = 0.95 + chance(i + seed) * 0.4, y = 1.15 + chance(i * 3 + seed) * 0.75; return range(1, () => [ball(0.036, i % 5 ? '#c8322a' : '#dd7a35', { at: [Math.cos(a) * far, y, Math.sin(a) * far], scale: [1, 1.15, 1] }, 7), ...range(5, (k) => cone(0.005, 0.03, '#d8794a', { at: [Math.cos(a) * far + Math.cos(k * 1.26) * 0.04, y, Math.sin(a) * far + Math.sin(k * 1.26) * 0.04], turn: [Math.sin(k * 1.26) * 1.5, 0, -Math.cos(k * 1.26) * 1.5] }, 3))]).flat() }).flat()),
  // A net over a rail of bamboo, with crabs in it
  net: (done, seed) => [
    ...[-1.05, 1.05].map((x) => rod(0.03, 0.04, 1.7, '#a5824a', { at: [x, 0.85, 0], surface: 'planks' })), rod(0.024, 0.024, 2.4, '#a5824a', { at: [0, 1.62, 0], turn: [0, 0, Math.PI / 2], surface: 'planks' }), ...range(22, (i) => rod(0.0035, 0.0035, 1.36, '#6f9a94', { at: [-1 + i * 0.095, 0.94, 0.02 * Math.sin(i * 1.3)], turn: [0, 0, 0.12 * (i % 2 ? 1 : -1)] }, 4)), ...range(12, (i) => rod(0.0035, 0.0035, 2.02, '#6f9a94', { at: [0, 0.34 + i * 0.11, 0.015 * Math.sin(i * 2)], turn: [0, 0, Math.PI / 2] }, 4)),
    ...range(7, (i) => ball(0.045, '#e8c24a', { at: [-0.96 + i * 0.32, 1.62, -0.03] }, 8)), ...(done ? [] : range(6, (i) => crab([-0.82 + i * 0.33, 0.62 + chance(i + seed) * 0.72, -0.05], i * 1.4 + seed)).flat()), turned([[0, 0], [0.2, 0], [0.26, 0.24], [0.24, 0.25]], '#3f6f8a', { at: [1.5, 0, 0.1] }, 16), ...(done ? range(6, (i) => crab([1.5 + Math.cos(i * 1.1) * 0.1, 0.2 + (i % 3) * 0.05, 0.1 + Math.sin(i * 1.1) * 0.1], i)).flat() : []),
  ],
  // The small vats by which the master judges the big ones
  vat: (done) => [turned([[0.56, 0], [0.62, 0.95], [0.56, 0.95], [0.54, 0.86], [0, 0.86]], '#8a6444', { surface: 'planks' }, 24), ...[0.2, 0.28, 0.68, 0.76].map((y) => ring(0.59 + y * 0.05, 0.026, '#b08a52', { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] }, 24)), done ? rod(0.55, 0.55, 0.012, '#9a4a18', { at: [0, 0.9, 0], surface: 'broth' }, 24) : rod(0.55, 0.55, 0.012, '#c9bfae', { at: [0, 0.875, 0], surface: 'concrete' }, 24), ...range(34, (i) => box(0.05, 0.008, 0.014, i % 3 ? '#a8b0b4' : '#e9e6dc', { at: [Math.cos(i * 2.4) * 0.085 * Math.sqrt(i), done ? 0.899 : 0.884, Math.sin(i * 2.4) * 0.085 * Math.sqrt(i)], turn: [0, i * 1.7, 0] }))],
  squid: () => null,
  // Dry cones on a bed of needles that would burn like paper
  cones: (done, seed) => (done ? null : [
    ...range(46, (i) => { const a = i * 2.4 + seed, far = 0.42 * Math.sqrt((i + 0.5) / 46); return rod(0.0035, 0.0035, 0.2 + chance(i) * 0.1, i % 3 ? '#a5672f' : '#c08a4a', { at: [Math.cos(a) * far, 0.012 + (i % 5) * 0.004, Math.sin(a) * far], turn: [Math.PI / 2, 0, i * 1.7] }, 3) }),
    ...range(6, (i) => { const a = i * 1.2 + seed, far = 0.1 + chance(i + seed) * 0.24; return move([ball(0.04, '#6b4426', { scale: [1, 1.3, 1] }, 9), ...range(5, (r) => ring(0.043 - Math.abs(r - 1.6) * 0.008, 0.009, r % 2 ? '#8a5a34' : '#7a4c2a', { at: [0, -0.036 + r * 0.02, 0], turn: [Math.PI / 2, 0, 0] }, 9))], { at: [Math.cos(a) * far, 0.05, Math.sin(a) * far], turn: [1.2, i * 1.9, 0.3] }) }).flat(),
  ]),
  // Young shoots, much brighter than the old leaves under them
  tea: (done, seed) => (done ? null : range(44, (i) => { const x = (chance(i + seed) - 0.5) * 1.3, z = (chance(i * 3 + seed) - 0.5) * 0.62; return [-1, 0, 1].map((k) => cone(0.013, 0.1 - Math.abs(k) * 0.02, k ? '#b9dc5e' : '#dcf08a', { at: [x + k * 0.022, 0.8 - z * z * 0.5 - x * x * 0.06, z], turn: [0.1, i, -k * 0.6], surface: 'leaves' }, 4)) }).flat()),
  potatoes: (done, seed) => [mound(0.42, '#8a4a2c'), ...(done ? [...range(9, (i) => blob(0.06 + chance(i) * 0.04, '#7c4026', { at: [Math.cos(i * 0.7) * 0.42, 0.03, Math.sin(i * 0.7) * 0.42], scale: [1.2, 0.6, 1] }, 1)), ...range(6, (i) => ball(0.062, i % 2 ? '#a8506a' : '#8f4258', { at: [Math.cos(i * 1.1 + seed) * 0.15, 0.16 + (i % 2) * 0.05, Math.sin(i * 1.1 + seed) * 0.15], scale: [1.9, 0.9, 0.9], turn: [0, i * 1.3, 0.2] }, 9))] : [])],
  // Burrs that have split open, and the nuts that have rolled out of them
  chestnuts: (done, seed) => (done ? null : [
    ...range(7, (i) => { const a = i * 2.4 + seed, far = 0.5 * Math.sqrt((i + 0.4) / 7); return move([ball(0.06, '#8f8a3e', { scale: [1, 0.72, 1] }, 9), ...range(26, (k) => { const up = chance(k + i) * 1.3, b = k * 2.4; return cone(0.006, 0.055, k % 2 ? '#a8a052' : '#7f7a34', { at: [Math.cos(b) * Math.cos(up) * 0.07, Math.sin(up) * 0.055, Math.sin(b) * Math.cos(up) * 0.07], turn: [Math.sin(b) * (1.57 - up), 0, -Math.cos(b) * (1.57 - up)] }, 3) }), ball(0.026, '#5e2f1a', { at: [0.01, 0.05, 0], scale: [1.1, 0.8, 1] }, 8)], { at: [Math.cos(a) * far, 0.045, Math.sin(a) * far], turn: [0.3 * Math.sin(i), i, 0.2] }) }).flat(),
    ...range(16, (i) => ball(0.027, i % 3 ? '#6a361e' : '#8a5230', { at: [Math.cos(i * 2.4 + 1) * 0.15 * Math.sqrt(i * 0.7), 0.022, Math.sin(i * 2.4 + 1) * 0.15 * Math.sqrt(i * 0.7)], scale: [1.1, 0.78, 1], turn: [0, i, 0.2] }, 8)), ...range(9, (i) => box(0.13, 0.004, 0.045, i % 2 ? '#a8793a' : '#8a5f2e', { at: [Math.cos(i * 1.9) * 0.44, 0.012, Math.sin(i * 1.9) * 0.44], turn: [0.1, i * 1.3, 0] })),
  ]),
  // A piece of the rim of a water wheel on two trestles, and the tubes that scoop
  tubes: (done) => [
    ...[-0.8, 0.8].flatMap((x) => [-1, 1].map((k) => rod(0.028, 0.034, 1.02, '#8a6a42', { at: [x, 0.47, -0.3 + k * 0.17], turn: [k * 0.34, 0, 0] }, 7))), ...[-0.48, -0.12].flatMap((z) => range(10, (i) => { const a = (i / 9 - 0.5) * 1.1, b = ((i + 1) / 9 - 0.5) * 1.1, r = 2; return i === 9 ? [] : [rod(0.026, 0.026, 0.26, '#a98a4a', { at: [(Math.sin(a) + Math.sin(b)) * r / 2, 0.98 - r + (Math.cos(a) + Math.cos(b)) * r / 2 + 0.06, z], turn: [0, 0, Math.PI / 2 - (a + b) / 2] }, 6)] }).flat()),
    ...range(4, (i) => { const a = (i / 3 - 0.5) * 0.9; return rod(0.02, 0.02, 0.42, '#8f743c', { at: [Math.sin(a) * 2, 1.04 - 2 + Math.cos(a) * 2, -0.3], turn: [Math.PI / 2, 0, 0] }, 6) }),
    ...(done ? range(4, (i) => { const a = (i / 3 - 0.5) * 0.9; return [rod(0.05, 0.05, 0.56, i % 2 ? '#8fa04a' : '#a3ad58', { at: [Math.sin(a) * 2.06, 1.12 - 2 + Math.cos(a) * 2.02, -0.3], turn: [Math.PI / 2 - 0.35, 0, 0] }, 10), rod(0.042, 0.042, 0.012, '#2f2c1a', { at: [Math.sin(a) * 2.06, 1.215 - 2 + Math.cos(a) * 2.02, -0.565], turn: [Math.PI / 2 - 0.35, 0, 0] }, 10), ring(0.054, 0.007, '#c9b27a', { at: [Math.sin(a) * 2.06, 1.12 - 2 + Math.cos(a) * 2.02, -0.3], turn: [-0.35, 0, 0] }, 12)] }).flat() : []),
  ],
  // An anvil on a stump, with iron fresh from the fire, or a knife that is finished
  forge: (done) => [
    rod(0.24, 0.28, 0.5, '#6a4c34', { at: [0, 0.25, 0], surface: 'bark' }, 16), rod(0.235, 0.235, 0.01, '#a9835a', { at: [0, 0.505, 0] }, 16), box(0.2, 0.12, 0.16, '#3d4245', { at: [0, 0.56, 0] }), box(0.42, 0.09, 0.2, '#5a6165', { at: [0, 0.665, 0], surface: 'steel' }), cone(0.08, 0.2, '#5a6165', { at: [-0.3, 0.675, 0], turn: [0, 0, Math.PI / 2], surface: 'steel' }, 12),
    ...(done ? [box(0.3, 0.007, 0.075, '#c2c8ca', { at: [0.02, 0.716, 0], turn: [0, 0.25, 0], surface: 'steel' }), rod(0.016, 0.018, 0.13, '#7a4c2c', { at: [0.23, 0.722, -0.052], turn: [0, 0.25, Math.PI / 2] }, 8)] : [box(0.3, 0.016, 0.06, '#ff6a24', { at: [0, 0.72, 0], turn: [0, 0.25, 0], surface: 'lamp' }), rod(0.009, 0.009, 0.5, '#2c2f31', { at: [0.38, 0.724, -0.095], turn: [0, 0.25, Math.PI / 2] }, 6)]),
  ],
  // The end of a dragnet: a wet rope that runs out into the waves, and the full bag once it has come in
  rope: (done, seed) => [
    ...(done ? [] : [...range(12, (i) => rod(0.021, 0.021, 0.92, i % 2 ? '#c9b27a' : '#b89c62', { at: [0.05 * Math.sin(i * 1.3), 0.5 - 0.47 * Math.min(i / 5, 1), 0.3 + i * 0.86], turn: [Math.PI / 2 + (i < 5 ? 0.11 : 0), 0.05 * Math.sin(i * 2), 0], surface: 'weave' }, 7))]), ...range(3, (k) => ring(0.2 + k * 0.035, 0.022, '#c2a86c', { at: [0.5, 0.03 + k * 0.03, -0.1], turn: [Math.PI / 2, 0, 0] }, 20)),
    ...(done ? [...range(6, (i) => ball(0.36, i % 2 ? '#3f7f86' : '#4f9490', { at: [Math.cos(i * 1.05) * 0.5, 0.1, 0.5 + Math.sin(i * 1.05) * 0.42], scale: [1, 0.5, 0.9], surface: 'weave' }, 9)), ...range(46, (i) => { const r = 0.07 * Math.sqrt(i); return move([ball(0.034, i % 4 ? '#c3d0d8' : '#8fa8b6', { scale: [0.5, 0.8, 2.3] }, 7), cone(0.03, 0.05, '#9fb0b8', { at: [0, 0, 0.09], turn: [-Math.PI / 2, 0, 0], scale: [0.3, 1, 1] }, 4)], { at: [Math.cos(i * 2.4) * r, 0.27 - r * 0.24 + chance(i + seed) * 0.05, 0.5 + Math.sin(i * 2.4) * r * 0.85], turn: [chance(i) - 0.5, i * 1.7, 1.2] }) }).flat()] : []),
  ],
  // A lamp over the dragon fruit, on a pole between two rows
  bulbs: (done) => [rod(0.028, 0.036, 2.35, '#a08358', { at: [0, 1.17, -0.3], surface: 'planks' }, 8), rod(0.014, 0.014, 0.46, '#a08358', { at: [0, 2.3, -0.1], turn: [Math.PI / 2, 0, 0] }, 6), ...(done ? [rod(0.005, 0.005, 0.22, '#2a2a2a', { at: [0, 2.19, 0.1] }, 4), rod(0.022, 0.03, 0.06, '#d8d4c8', { at: [0, 2.07, 0.1] }, 9), ball(0.07, '#ffc65a', { at: [0, 1.98, 0.1], scale: [1, 1.15, 1], surface: 'lamp' }, 14)] : [rod(0.005, 0.005, 0.12, '#2a2a2a', { at: [0, 2.24, 0.1] }, 4)])],
  // A board that somebody has left where it came to rest, half under the sand
  boards: (done, seed) => (done ? null : move(sled(BOARDS[seed % BOARDS.length]!), { at: [0, 0.02, 0], turn: [0.12, seed * 1.3, 0.14] })),
  // Điên điển: thin stems in the water's edge, feathery leaves, and yellow blossoms that hang in rows
  sesbania: (done, seed) => range(6, (i) => {
    const a = i * 1.05 + seed, far = 0.25 + chance(i + seed) * 0.3, high = 1.5 + chance(i * 3 + seed) * 0.7, top: [number, number, number] = [Math.cos(a) * (far + 0.5), high, Math.sin(a) * (far + 0.5)], along = (t: number): [number, number, number] => [Math.cos(a) * (far * 0.4 + (far * 0.6 + 0.5) * t), high * t, Math.sin(a) * (far * 0.4 + (far * 0.6 + 0.5) * t)]
    return [beam(along(0), top, 0.035, '#6f7a44'), ...range(9, (k) => { const [x, y, z] = along(0.35 + k * 0.075), turn = a + (k % 2 ? 1.3 : -1.3); return range(5, (n) => ball(0.05, n % 2 ? '#6f9a3c' : '#86ac4a', { at: [x + Math.cos(turn) * (0.07 + n * 0.07), y + 0.04 - n * n * 0.006, z + Math.sin(turn) * (0.07 + n * 0.07)], scale: [0.75, 0.16, 0.4], turn: [0, -turn, 0], surface: 'leaves' }, 6)) }).flat(), ...(done && i % 3 ? [] : range(done ? 3 : 10, (k) => { const [x, y, z] = along(0.5 + (k % 5) * 0.115), turn = a + k * 1.9; return [ball(0.042, k % 3 ? '#f2c52e' : '#e8a820', { at: [x + Math.cos(turn) * 0.11, y - 0.07 - (k % 3) * 0.05, z + Math.sin(turn) * 0.11], scale: [0.8, 1.15, 0.45], turn: [0, turn, 0.3] }, 7)] }).flat())]
  }).flat(),
  // A trap of split bamboo on the edge of the bridge, with a rope that goes down into the water; lifted, it lies there full of fish
  traps: (done, seed) => {
    const cage = [...range(18, (i) => rod(0.008, 0.008, 0.78, i % 2 ? '#b89a58' : '#a2874a', { at: [0, 0.16 + Math.sin(i * 0.349) * 0.15, Math.cos(i * 0.349) * 0.15], turn: [0, 0, Math.PI / 2] }, 4)), ...range(5, (i) => ring(0.155, 0.009, '#7f6a3c', { at: [-0.38 + i * 0.19, 0.16, 0], turn: [0, Math.PI / 2, 0] }, 18))]
    return [rod(0.03, 0.035, 1.5, '#8f7a48', { at: [0, 0.35, -0.16], surface: 'trunk' }, 7), ring(0.05, 0.012, '#c9b27a', { at: [0, 0.86, -0.16], turn: [Math.PI / 2, 0, 0] }, 12), ...(done ? [...move([...cage, ...range(13, (i) => move([ball(0.04, i % 3 ? '#b9c4c4' : '#8f9f98', { scale: [2, 0.85, 0.5] }, 8), cone(0.03, 0.05, '#9aa8a4', { at: [-0.09, 0, 0], turn: [0, 0, -Math.PI / 2] }, 4)], { at: [(chance(i + seed) - 0.5) * 0.56, 0.07 + (i % 3) * 0.045, (chance(i * 3 + seed) - 0.5) * 0.15], turn: [0, i * 1.3, 0.1] })).flat()], { at: [0, 0, 0.12] })] : [beam([0, 0.86, -0.17], [0.04, -0.9, -0.42], 0.022, '#c9b27a')])]
  },
  // Palm juice in an iron pan on a stove of clay: thin and cloudy, or boiled down until it is thick and golden
  syrup: (done) => [
    turned([[0.5, 0], [0.54, 0.5], [0.47, 0.56], [0.42, 0.5]], '#a5714e', { surface: 'plaster' }, 24), box(0.36, 0.3, 0.16, '#1c1512', { at: [0, 0.2, 0.46] }), ...range(4, (i) => rod(0.03, 0.04, 0.5, i % 2 ? '#6a4a34' : '#3a2a22', { at: [-0.1 + i * 0.07, 0.1, 0.62], turn: [1.4, 0, 0], surface: 'bark' }, 6)), ball(0.1, '#ff8a3a', { at: [0, 0.14, 0.42], scale: [1.3, 0.7, 0.5], surface: 'lamp' }, 8),
    turned([[0, 0.42], [0.3, 0.47], [0.48, 0.58], [0.56, 0.7], [0.58, 0.7], [0.5, 0.56], [0, 0.4]], '#3a3836', { surface: 'steel' }, 30), rod(0.5, 0.5, 0.01, done ? '#b8661c' : '#c9b184', { at: [0, 0.625, 0], surface: 'broth' }, 30), ...range(done ? 9 : 26, (i) => ball(done ? 0.022 : 0.03, done ? '#d98a34' : '#efe2c4', { at: [Math.cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.632, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i)], scale: [1, 0.45, 1] }, 8)),
    rod(0.018, 0.022, 1, '#9a7c54', { at: [0.34, 0.95, -0.12], turn: [0.25, 0, -0.75] }, 7),
  ],
  fish: () => null,
  cakes: () => [...bowlOfCoals(), ring(0.24, 0.006, '#8d9396', { at: [0, 0.5, 0], turn: [Math.PI / 2, 0, 0] }, 24), ...range(5, (i) => rod(0.003, 0.003, 0.46, '#8d9396', { at: [(i - 2) * 0.09, 0.5, 0], turn: [Math.PI / 2, 0, 0] }, 5)), rod(0.17, 0.17, 0.008, '#efe0b8', { at: [0, 0.515, 0] }, 24), ...range(14, (i) => blob(0.012 + chance(i) * 0.01, i % 3 ? '#d99a3a' : '#7fa83a', { at: [Math.cos(i * 2.4) * chance(i + 2) * 0.13, 0.525, Math.sin(i * 2.4) * chance(i + 2) * 0.13] }, 0))],
  coals: () => [...bowlOfCoals(), turned([[0, 0], [0.13, 0], [0.19, 0.16], [0.17, 0.17]], '#5a5e60', { at: [0, 0.47, 0] }, 20)],
  hats: () => [...stand(), hatShape('#e2cf9a', { at: [0, 0.76, 0] }), ...range(4, (i) => hatShape('#dcc78f', { at: [0.72, i * 0.055, 0.1] }))],
  stones: () => [...stand(0.95, 0.65, 0.55), soft(0.4, 0.42, 0.34, '#d8d3c8', { at: [0, 0.79, 0], surface: 'stone' }, 0.1), ball(0.13, '#e2ded4', { at: [0, 1.06, -0.03], surface: 'stone' }, 12), ...range(9, (i) => blob(0.02 + chance(i) * 0.025, '#cfcabe', { at: [(chance(i + 3) - 0.5) * 1.2, 0.02, (chance(i + 9) - 0.5) * 0.9] }, 0))],
  gongs: () => [...[-0.62, 0.62].map((x) => rod(0.035, 0.045, 1.6, WOOD, { at: [x, 0.8, 0], surface: 'trunk' })), rod(0.03, 0.03, 1.5, WOOD, { at: [0, 1.58, 0], turn: [0, 0, Math.PI / 2] }), ...[-0.34, 0.12, 0.44].map((x, i) => move([turned([[0, 0.05], [0.05, 0.05], [0.07, 0.02], [0.24 - i * 0.05, 0.015], [0.26 - i * 0.05, -0.05], [0.25 - i * 0.05, -0.05]], '#a8792e', { turn: [-Math.PI / 2, 0, 0], surface: 'steel' }, 28)], { at: [x, 1.12, 0] })).flat(), ...[-0.34, 0.12, 0.44].map((x) => rod(0.004, 0.004, 0.24, '#3a2a1a', { at: [x, 1.45, 0] }, 4))],
  parcel: (done, seed) => (done ? parcel([0, 0, 0], chance(seed) - 0.5) : [ring(0.34, 0.012, '#e9dcc0', { at: [0, 0.02, 0], turn: [Math.PI / 2, 0, 0] }, 28)]),
}
/** What has leaves of its own, and how large it is. */
export const LEAFY: Partial<Record<Thing, (done: boolean, seed: number) => { plant: Plant; scale: number } | null>> = {
  sapling: (done, seed) => (done ? { plant: shadeTree(seed), scale: 0.27 } : null), coffee: (_, seed) => ({ plant: coffeeBush(seed), scale: 0.95 }), fruit: (_, seed) => ({ plant: shadeTree(seed), scale: 0.44 }),
  tea: (_, seed) => ({ plant: teaRow(seed, 1.5), scale: 1 }), potatoes: (done, seed) => (done ? null : { plant: bush(seed), scale: 0.4 }),
}
/** What lies there until the hands take it up. */
export const LOOSE: Partial<Record<Thing, () => BufferGeometry[]>> = { bulbs: () => [ball(0.07, '#f0dcae', { at: [0, 0.08, 0.1], scale: [1, 1.15, 1] }, 12), rod(0.022, 0.03, 0.06, '#d8d4c8', { at: [0.09, 0.07, 0.1], turn: [0, 0, 1.4] }, 8)], lantern: () => lantern('#d9382c', false, 0.14), gourds: () => [ball(0.13, '#c8752c', { at: [-0.06, 0.2, 0.1], scale: [1, 0.72, 1] }, 12), ...pineapple([0.12, 0.2, 0.1])], tubes: () => range(4, (i) => rod(0.05, 0.05, 0.56, i % 2 ? '#8fa04a' : '#a3ad58', { at: [0.05, 0.055 + Math.floor(i / 3) * 0.09, 0.12 + (i % 3) * 0.105], turn: [0, 0, Math.PI / 2] }, 10)), cloth: () => [soft(0.42, 0.16, 0.4, '#2c3f73', { at: [0, 0.22, 0.1] })] }
/** The pile from which parcels are taken. */
export const pile = () => [...parcel([0, 0, 0], 0.1), ...parcel([0.4, 0, 0.06], -0.2), ...parcel([0.18, 0.225, 0.02], 0.35), frustum(1.1, 0.7, 1.1, 0.7, 0.02, '#8a6a48', { at: [0.18, -0.01, 0.02], surface: 'planks' })]
/** What hangs on the line, head up. */
export const catchOfTheDay = (squid: boolean) => merge(squid ? squidShape() : fishShape())

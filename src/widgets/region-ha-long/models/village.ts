import type { BufferGeometry } from 'three'
import { ball, box, capsule, frustum, move, ring, rod, soft } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { HOUSE, PLANKS, RAFTS, VILLAGE, type Raft } from '../lib/layout'

const WOOD = '#7a5c40', PALE = '#a58c6c', BARREL = '#2b66a6', DARK = '#33383c', ROPE = '#c9b98f'
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
const chance = (i: number) => { const s = Math.sin(i * 77.3 + 2.9) * 43758.5453; return s - Math.floor(s) }

/** Blue barrels under the edge of a raft, a beam above them, and old tyres where boats come alongside. */
const floats = ({ x, z, w, d }: Raft, seed: number): BufferGeometry[] => [
  ...[-1, 1].flatMap((side) => [
    ...range(Math.floor(w / 1.15), (i) => rod(0.3, 0.3, 0.95, chance(seed + i) < 0.2 ? '#c9d2d0' : BARREL, { at: [x - w / 2 + 0.6 + i * 1.15, VILLAGE.y - 0.5, z + side * (d / 2 - 0.3)], turn: [0, 0, Math.PI / 2] }, 9)),
    ...range(Math.floor(d / 1.15) - 1, (i) => rod(0.3, 0.3, 0.95, chance(seed + i + 30) < 0.2 ? '#c9d2d0' : BARREL, { at: [x + side * (w / 2 - 0.3), VILLAGE.y - 0.5, z - d / 2 + 1.2 + i * 1.15], turn: [Math.PI / 2, 0, 0] }, 9)),
    box(w + 0.1, 0.16, 0.14, WOOD, { at: [x, VILLAGE.y - 0.12, z + side * (d / 2 + 0.02)], surface: 'planks' }), box(0.14, 0.16, d + 0.1, WOOD, { at: [x + side * (w / 2 + 0.02), VILLAGE.y - 0.12, z], surface: 'planks' }),
  ]),
  ring(0.3, 0.1, '#1d1f21', { at: [x + w * 0.3, VILLAGE.y - 0.3, z + d / 2 + 0.12] }, 12), ring(0.3, 0.1, '#1d1f21', { at: [x - w * 0.22, VILLAGE.y - 0.3, z + d / 2 + 0.12] }, 12),
]

/** A painted wooden house with a hipped roof, a veranda in front, and washing on the line. Stands at 0, door to +z. */
function house({ paint, trim, roof }: NonNullable<Raft['house']>, seed: number): BufferGeometry[] {
  const { w, d, h, back } = HOUSE, front = d / 2 - back, eaves = 0.85, porch = 2.1
  const window = (x: number, z: number, turn: number): BufferGeometry[] => move([box(1.05, 1.05, 0.05, '#2a3236', { at: [0, 1.5, 0] }), ...[-1, 1].map((side) => box(0.5, 1.05, 0.05, trim, { at: [side * 0.82, 1.5, 0.05], turn: [0, side * -0.35, 0], surface: 'planks' })), box(1.2, 0.08, 0.1, trim, { at: [0, 2.05, 0.02] }), box(1.2, 0.08, 0.14, trim, { at: [0, 0.95, 0.04] }), ...[-0.25, 0, 0.25].map((at) => box(0.03, 1, 0.03, trim, { at: [at, 1.5, 0.04] }))], { at: [x, 0, z], turn: [0, turn, 0] })
  return [
    box(w, h, d, paint, { at: [0, h / 2, -back], surface: 'planks' }), box(w + 0.06, 0.16, d + 0.06, trim, { at: [0, 0.1, -back] }), box(w + 0.06, 0.14, d + 0.06, trim, { at: [0, h - 0.1, -back] }),
    ...[-1, 1].flatMap((side) => [-1, 1].map((other) => box(0.16, h, 0.16, trim, { at: [side * w / 2, h / 2, -back + other * d / 2] }))),
    // Door with its curtain, windows on three sides
    box(1.15, 2.1, 0.06, '#231f1b', { at: [-0.6, 1.05, front + 0.02] }), box(0.14, 2.2, 0.12, trim, { at: [-1.25, 1.1, front + 0.03] }), box(0.14, 2.2, 0.12, trim, { at: [0.05, 1.1, front + 0.03] }), box(1.44, 0.14, 0.12, trim, { at: [-0.6, 2.2, front + 0.03] }), soft(0.5, 1.9, 0.05, ['#c9604a', '#4f7f9c', '#d9a53a'][seed % 3]!, { at: [-0.86, 1.1, front + 0.07] }),
    ...window(2.1, front + 0.03, 0), ...window(-2.6, front + 0.03, 0), ...window(w / 2 + 0.03, -back, Math.PI / 2), ...window(-w / 2 - 0.03, -back, -Math.PI / 2),
    // Roof in two slopes, and the lower one over the veranda
    frustum(w + eaves * 2, d + eaves * 2, w - 2.6, 0.25, 1.75, roof, { at: [0, h, -back], surface: 'roof' }), box(w - 2.4, 0.14, 0.3, roof, { at: [0, h + 1.78, -back] }),
    box(w + 0.8, 0.07, porch + 0.5, roof, { at: [0, h - 0.32, front + porch / 2], turn: [0.17, 0, 0], surface: 'roof' }),
    ...[-w / 2 + 0.2, -0.1, w / 2 - 0.2].map((x) => rod(0.06, 0.07, h - 0.55, trim, { at: [x, (h - 0.55) / 2, front + porch] }, 7)), ...[-1, 1].map((side) => box(w * 0.3, 0.07, 0.06, trim, { at: [side * w * 0.33, 0.85, front + porch] })), ...[-1, 1].flatMap((side) => range(6, (i) => box(0.05, 0.8, 0.04, trim, { at: [side * w * 0.33 + (i - 2.5) * 0.4, 0.42, front + porch] }))),
    // Washing, a hammock, pots with herbs, a water butt, a lamp
    rod(0.008, 0.008, w - 0.6, ROPE, { at: [0, 1.95, front + porch - 0.25], turn: [0, 0, Math.PI / 2] }, 4), ...range(5, (i) => soft(0.42, 0.55 + 0.2 * chance(seed + i), 0.03, ['#e9e4d8', '#4f7f9c', '#c9604a', '#d9b65a', '#6f8f5f', '#b98a9a'][(seed + i) % 6]!, { at: [1 + i * 0.52, 1.64, front + porch - 0.25] })),
    ...range(4, (i) => rod(0.17, 0.13, 0.26, ['#a6583a', '#e9e6dc', '#2d63a8'][(i + seed) % 3]!, { at: [w / 2 - 0.4 - i * 0.5, 0.13, front + porch + 0.35] }, 10)), ...range(4, (i) => ball(0.2, ['#4d8a34', '#3a7030', '#6da344'][i % 3]!, { at: [w / 2 - 0.4 - i * 0.5, 0.42, front + porch + 0.35], scale: [1, 1.1, 1] }, 7)),
    rod(0.42, 0.42, 1.1, '#2d63a8', { at: [-w / 2 - 0.55, 0.55, front - 0.6] }, 14), ball(0.1, '#ffd9a0', { at: [-0.6, 2.42, front + 0.5], surface: 'lamp' }, 7),
  ]
}

/** Floating frames with nets under them, in which fish grow. */
const cages = ({ x, z, w, d }: Raft): BufferGeometry[] => [-1, 0, 1].flatMap((i) => [-1, 0, 1].flatMap((k) => (i || k ? [box(3.2, 0.04, 3.2, '#101d1c', { at: [x + i * w * 0.31, VILLAGE.y + 0.012, z + k * d * 0.31] }), ...range(5, (n) => box(3.1, 0.012, 0.03, '#46625a', { at: [x + i * w * 0.31, VILLAGE.y + 0.04, z + k * d * 0.31 - 1.3 + n * 0.65] })), ...range(5, (n) => box(0.03, 0.012, 3.1, '#46625a', { at: [x + i * w * 0.31 - 1.3 + n * 0.65, VILLAGE.y + 0.04, z + k * d * 0.31] }))] : [])))

/** The eating house: posts, a wide roof, a kitchen behind a counter, tanks with what the sea gave today. */
function eatingHouse(): BufferGeometry[] {
  const roof = '#8a4a3a', posts = [-7.6, -2.6, 2.6, 7.6]
  return [
    ...posts.flatMap((x) => [-5, 5].map((z) => rod(0.09, 0.1, 2.9, WOOD, { at: [x, 1.45, z] }, 8))), box(15.6, 0.16, 0.14, WOOD, { at: [0, 2.86, -5] }), box(15.6, 0.16, 0.14, WOOD, { at: [0, 2.86, 5] }),
    frustum(17.6, 12.4, 10, 0.3, 2.5, roof, { at: [0, 2.9, 0], surface: 'roof' }), box(10.2, 0.16, 0.34, roof, { at: [0, 5.42, 0] }),
    // Kitchen in the corner with its counter
    box(6.4, 2.6, 0.12, '#3f9c98', { at: [5.2, 1.3, -5.6], surface: 'planks' }), box(0.12, 2.6, 2.8, '#3f9c98', { at: [8.3, 1.3, -4.3], surface: 'planks' }), box(6.2, 0.92, 0.7, PALE, { at: [5.1, 0.46, -3], surface: 'planks' }), box(6.4, 0.06, 0.86, '#b9c0c4', { at: [5.1, 0.95, -3], surface: 'steel' }), box(5, 0.9, 0.6, '#8f8778', { at: [5.6, 0.45, -5.2], surface: 'concrete' }), box(3.4, 0.05, 0.3, WOOD, { at: [5.6, 1.7, -5.45] }),
    rod(0.3, 0.28, 0.34, '#9aa3a8', { at: [4, 1.08, -5.2] }, 14), rod(0.34, 0.2, 0.16, DARK, { at: [5.2, 1, -5.2] }, 14), rod(0.26, 0.26, 0.4, '#9aa3a8', { at: [6.6, 1.1, -5.2] }, 14), ...range(9, (i) => rod(0.05, 0.05, 0.16, ['#5a2d14', '#b3261a', '#d9a53a'][i % 3]!, { at: [4.2 + i * 0.34, 1.82, -5.45] }, 7)),
    // A big mortar for the cuttlefish, and a plate of fried cakes on the counter
    rod(0.2, 0.15, 0.24, '#8f8778', { at: [3, 1.1, -3] }, 14), rod(0.03, 0.045, 0.5, PALE, { at: [3.06, 1.34, -3], turn: [0, 0, -0.35] }, 7), rod(0.24, 0.16, 0.03, '#f3f0e8', { at: [6.4, 1, -2.95] }, 18), ...range(9, (i) => rod(0.055, 0.055, 0.022, '#c67f2c', { at: [6.4 + Math.cos(i * 2.4) * 0.025 * i ** 0.75, 1.03 + (i % 3) * 0.016, -2.95 + Math.sin(i * 2.4) * 0.025 * i ** 0.75] }, 10)),
    // Tanks of the day's catch, crates, a coiled rope, lanterns
    ...[-6.6, -5.1].flatMap((x) => [box(1.3, 0.7, 0.8, '#2b66a6', { at: [x, 0.35, -5.2] }), box(1.18, 0.02, 0.68, '#4f8f97', { at: [x, 0.66, -5.2] })]), ...range(3, (i) => box(0.6, 0.3, 0.45, ['#c8412f', '#e9b23c', '#2f7d55'][i]!, { at: [-3.6 + i * 0.1, 0.15 + i * 0.3, -5.3], turn: [0, i * 0.2, 0] })),
    ...[-5, 0, 5].map((x) => ball(0.15, '#ffd9a0', { at: [x, 2.45, 0.4], surface: 'lamp' }, 9)), ...[-5, 0, 5].map((x) => rod(0.01, 0.01, 0.6, DARK, { at: [x, 2.85, 0.4] }, 4)),
    box(0.9, 0.6, 0.02, '#d3222a', { at: [-8.4, 3.9, 5.4] }), rod(0.03, 0.04, 4.2, '#e9e6dc', { at: [-8.88, 2.1, 5.4] }, 6),
  ]
}

/** Nets, floats, baskets: what lies around where people live from the sea. */
const clutter = (at: Vec3, seed: number): BufferGeometry[] => move([
  ball(0.62, seed % 2 ? '#3f7f56' : '#2f6f86', { at: [0, 0.1, 0], scale: [1.3, 0.5, 1] }, 9), ...range(6, (i) => ball(0.1, i % 2 ? '#e7772c' : '#f0ede2', { at: [Math.cos(i + seed) * 0.6, 0.24, Math.sin(i * 1.7 + seed) * 0.45] }, 6)), capsule(0.12, 0.3, '#e7772c', { at: [0.95, 0.13, 0.1], turn: [Math.PI / 2, 0, 0.5] }),
  rod(0.3, 0.22, 0.3, '#a9854f', { at: [-0.95, 0.15, 0.2], surface: 'planks' }, 12),
], { at })

export const village = (): BufferGeometry[] => [
  ...RAFTS.flatMap((one, i) => [...floats(one, i * 13), ...(one.house ? move(house(one.house, i), { at: [one.x, VILLAGE.y, one.z], turn: [0, one.house.front > 0 ? 0 : Math.PI, 0] }) : []), ...(i ? clutter([one.x - one.w / 2 + 1.5, VILLAGE.y, one.z + one.d / 2 - 1], i) : [])]),
  ...cages(RAFTS[7]!), ...move(eatingHouse(), { at: [VILLAGE.x, VILLAGE.y, VILLAGE.z] }),
  ...PLANKS.flatMap(({ from, to }) => [0.15, 0.85].map((t) => rod(0.28, 0.28, 0.9, BARREL, { at: [from[0] + (to[0] - from[0]) * t, VILLAGE.y - 0.45, from[1] + (to[1] - from[1]) * t], turn: [Math.PI / 2, 0, Math.atan2(to[0] - from[0], to[1] - from[1])] }, 9))),
]
/** What is left of it from the other side of the bay. */
export const villageFar = (): BufferGeometry[] => RAFTS.flatMap(({ x, z, w, d, house: own }) => [
  box(w, 0.7, d, '#5f5140', { at: [x, VILLAGE.y - 0.35, z] }), ...(own ? [box(HOUSE.w, HOUSE.h, HOUSE.d, own.paint, { at: [x, VILLAGE.y + HOUSE.h / 2, z - own.front * HOUSE.back] }), frustum(HOUSE.w + 1.6, HOUSE.d + 1.6, HOUSE.w - 2.6, 0.3, 1.7, own.roof, { at: [x, VILLAGE.y + HOUSE.h, z - own.front * HOUSE.back] })] : []),
]).concat(frustum(17.6, 12.4, 10, 0.3, 2.5, '#8a4a3a', { at: [VILLAGE.x, VILLAGE.y + 2.9, VILLAGE.z] }))

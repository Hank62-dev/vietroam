import type { BufferGeometry } from 'three'
import { ball, blob, box, cone, loft, move, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boulder } from '@/shared/nature/models/boulder'
import { beam, chance, range } from '@/shared/nature/models/build'
import { curvedRoof } from '@/shared/nature/models/temple'
import { CURTAINS, edgeAt, STEPS } from './land'

const WOOD = '#6a4c34', DARK = '#45352a', BAMBOO = '#b3935a', GREEN_BAMBOO = '#8f9a52', WALL = ['#8d897c', '#99937f', '#827f74'], TILE = ['#5d564d', '#665c50', '#544f48']

// ——— The falls ———
const isWet = (k: number, t: number, room = 0.004) => CURTAINS[k]!.some(([from, to]) => t > from - room && t < to + room)
/** The face of every step: bare wet rock behind the water, and where it is dry a wild edge that moss and time have eaten into. */
export const cliff = (): BufferGeometry[] => STEPS.flatMap(({ back, top }, k) => {
  const low = k ? STEPS[k - 1]!.top : 0, count = 66 + k * 10
  return range(count, (i) => {
    const t = -0.03 + (i / (count - 1)) * 1.06, wet = isWet(k, t), seed = i + k * 97, high = top - low + (wet ? 0 : chance(seed + 5) ** 2 * 4.4)
    return range(3, (n) => {
      const r = (high / 3) * (0.66 + chance(seed * 3 + n) * 0.34), nose = wet && chance(seed * 5 + n) > 0.84 ? 1.5 : 0
      const [x, z] = edgeAt(t + (chance(seed + n * 11) - 0.5) * 0.014, back + (wet ? 1.5 - nose : -0.6 - chance(seed + n) * 2.3) - (2 - n) * 0.4), y = low + high * ((n + 0.5) / 3) - (wet && n === 2 ? 0.9 : 0.25)
      return boulder(r, seed * 3 + n, wet ? ['#5f6152', '#6c6a59', '#565a49'][n]! : ['#98917a', '#5f7a3c', '#857f6a', '#4f6d34', '#748a4a'][(seed * 3 + n) % 5]!, { at: [x, y, z], turn: [0, seed * 1.7, 0], scale: [1.3, 1.15, 0.9] }, 3)
    })
  }).flat()
})
/** Stones in the pool, where the water has thrown them. */
export const fallen = (): BufferGeometry[] => range(64, (i) => { const t = (i * 0.618) % 1, [x, z] = edgeAt(t, -0.6 - chance(i) * 5), r = 0.5 + chance(i + 3) ** 2 * 1.9; return x > -13 && x < -2 ? [] : boulder(r, i, ['#5a584d', '#6b6859', '#4d4e45'][i % 3]!, { at: [x, -0.35 + r * 0.25, z], scale: [1.2, 0.75, 1], turn: [0, i * 2, 0] }, 3) }).flat()
/** The river on top, and what runs over the ledges between two steps. */
export const sheets = (): BufferGeometry[] => STEPS.flatMap(({ back, top }, k) => CURTAINS[k]!.map(([from, to]) => {
  const count = Math.ceil((to - from) * 60) + 2, until = k === 2 ? 40 : STEPS[k + 1]!.back - 1.7
  return loft(range(count + 1, (i) => { const t = from + ((to - from) * i) / count; return [back - 1.6, back, back + 1.5, until].map((far): Vec3 => { const [x, z] = edgeAt(t, far); return [x, top + 0.2, z] }) }), '#9fc0b6', { surface: 'pool' })
}))

// ——— Houses of stone ———
export const HOUSE = { w: 9.4, d: 7, floor: 2.1, wall: 4.7, ridge: 7 }
/** A Tày house on a storey of stone: animals and tools below, people above, under yin and yang tiles. The front looks to +z, with a stair of slabs at its left. */
export function stoneHouse(seed: number): BufferGeometry[] {
  const { w, d, floor, wall, ridge } = HOUSE, tint = WALL[seed % 3]!, tile = TILE[seed % 3]!, h = w / 2, k = d / 2, reach = k + 0.95, rise = ridge - wall + 0.55, tilt = Math.atan2(rise, reach)
  const window = (x: number, y: number, z: number, wide: number, high: number, turn = 0) => move([box(wide + 0.24, high + 0.22, 0.1, WOOD, { surface: 'planks' }), box(wide, high, 0.12, '#231c17'), ...range(4, (i) => rod(0.022, 0.022, high, DARK, { at: [((i + 0.5) / 4 - 0.5) * wide, 0, 0.06] }, 6))], { at: [x, y, z], turn: [0, turn, 0] })
  return [
    // Walls a good foot thick, rough stones set in lime, with larger blocks at the corners
    box(w, wall, d, tint, { at: [0, wall / 2, 0], surface: 'rock' }), ...range(7, (i) => [-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.62 - (i % 2) * 0.16, 0.5, 0.5 + (i % 2) * 0.16, WALL[(i + seed) % 3]!, { at: [a * (h - 0.2), 0.35 + i * 0.66, b * (k - 0.17)], surface: 'stone' })))).flat(),
    ...[-1, 1].map((a) => loft([[[a * h, wall, k], [a * h, wall, -k]], [[a * h, ridge - 0.1, 0.06], [a * h, ridge - 0.1, -0.06]]].map((row) => (a > 0 ? row : row.slice().reverse()) as Vec3[]), tint, { surface: 'rock' })),
    ...[-1, 1].map((b) => box(w + 1.3, 0.13, Math.hypot(reach, rise) + 0.1, tile, { at: [0, (ridge + wall - 0.5) / 2 + 0.1, (b * reach) / 2], turn: [b * tilt, 0, 0], surface: 'roof' })), box(w + 1.4, 0.2, 0.36, '#4a443d', { at: [0, ridge + 0.1, 0], surface: 'roof' }), ...[-1, 1].map((a) => box(0.5, 0.34, 0.3, '#4a443d', { at: [a * (h + 0.5), ridge + 0.28, 0], turn: [0, 0, a * 0.5] })),
    // Above: a door with a landing, two windows. Below: a dark gate for the buffaloes
    box(1.3, 2, 0.12, DARK, { at: [-h + 1.9, floor + 1.05, k + 0.02], surface: 'planks' }), box(0.07, 1.9, 0.14, '#2a2019', { at: [-h + 1.9, floor + 1, k + 0.04] }), ...window(0.5, floor + 1.35, k + 0.02, 1, 0.9), ...window(h - 1.6, floor + 1.35, k + 0.02, 1, 0.9), ...window(h + 0.02, floor + 1.35, 0, 1, 0.8, Math.PI / 2), ...window(-h - 0.02, floor + 1.35, 0, 1, 0.8, -Math.PI / 2),
    box(2, 1.65, 0.1, '#1c1713', { at: [1.5, 0.82, k + 0.01] }), ...range(4, (i) => beam([0.55, 0.3 + i * 0.36, k + 0.1], [2.45, 0.3 + i * 0.36, k + 0.1], 0.07, '#8a6a48')), box(2.5, 0.28, 0.24, WALL[(seed + 1) % 3]!, { at: [1.5, 1.78, k + 0.03], surface: 'stone' }),
    box(1.9, floor, 1.3, tint, { at: [-h + 1.9, floor / 2, k + 0.65], surface: 'stone' }), ...range(8, (i) => box(0.34, floor * (1 - (i + 0.5) / 8.5), 1.25, WALL[(i + seed) % 3]!, { at: [-h + 3 + i * 0.33, (floor * (1 - (i + 0.5) / 8.5)) / 2, k + 0.65], surface: 'stone' })),
    // Maize under the eaves, firewood against the wall
    ...range(12, (i) => { const x = -0.9 + i * 0.44; return [rod(0.035, 0.03, 0.2, i % 4 ? '#e0a63a' : '#c9852c', { at: [x, wall - 0.62 - (i % 2) * 0.08, k + 0.5], turn: [0.1, 0, 0.1 * Math.sin(i)] }, 7), cone(0.03, 0.12, '#d8c89a', { at: [x, wall - 0.47 - (i % 2) * 0.08, k + 0.5] }, 5)] }).flat(), beam([-1.2, wall - 0.38, k + 0.5], [4.3, wall - 0.38, k + 0.5], 0.05, BAMBOO),
    ...range(18, (i) => rod(0.07, 0.07, 0.9, '#8a6a48', { at: [h - 0.45 - (i % 6) * 0.15, 0.08 + Math.floor(i / 6) * 0.14, k + 0.55], turn: [Math.PI / 2, 0, 0], surface: 'bark' }, 6)),
  ]
}
/** The bridge to the village: two arches of dressed stone. `long` runs along z, the top is at y = 0. */
export const archBridge = (wide: number, long: number): BufferGeometry[] => [
  box(wide, 0.4, long, '#8f8a7c', { at: [0, -0.2, 0], surface: 'paving' }), ...[-1, 1].flatMap((k) => [box(0.34, 0.62, long - 1.4, '#99937f', { at: [k * (wide / 2 - 0.12), 0.28, 0], surface: 'stone' }), box(0.46, 0.1, long - 1.2, '#a8a290', { at: [k * (wide / 2 - 0.12), 0.62, 0], surface: 'concrete' }), ...[-1, 1].map((e) => box(0.6, 0.95, 0.6, '#a8a290', { at: [k * (wide / 2 - 0.12), 0.42, e * (long / 2 - 0.7)], surface: 'stone' }))]),
  ...[-4.4, 0, 4.4].map((z) => box(wide, 3.6, 1.1, '#857f70', { at: [0, -2.2, z], surface: 'stone' })), ...[-2.2, 2.2].flatMap((z) => [-1, 1].flatMap((k) => range(9, (i) => { const a = (i / 8) * Math.PI; return box(0.3, 0.42, 0.52, '#9a9482', { at: [k * (wide / 2 - 0.02), -1.75 + Math.sin(a) * 1.3, z + Math.cos(a) * 1.55], turn: [-a + Math.PI / 2, 0, 0], surface: 'stone' }) }))),
]
/** The dam that carries the road, seen from the side: a wall with three round mouths. */
export const culvert = (wide: number): BufferGeometry[] => [-1, 1].flatMap((k) => [box(0.5, 2.9, 10.5, '#9b9586', { at: [(k * wide) / 2, 1.2, 0], surface: 'stone' }), ...[-2.6, 0, 2.6].map((z) => rod(0.85, 0.85, 0.56, '#171614', { at: [(k * wide) / 2, 0.35, z], turn: [0, 0, Math.PI / 2] }, 22)), ...[-2.6, 0, 2.6].map((z) => rod(1, 1, 0.53, '#7d786c', { at: [(k * wide) / 2, 0.35, z], turn: [0, 0, Math.PI / 2], surface: 'concrete' }, 22))])

// ——— On the water ———
export const RAFT_HALF = [3.9, 1.35] as const
/** A raft of bamboo with a roof and two benches, bow at +x. */
export const raft = (roof: string) => (): BufferGeometry[] => [
  ...range(15, (i) => rod(0.085, 0.095, 7.5 + chance(i) * 0.3, i % 3 ? BAMBOO : GREEN_BAMBOO, { at: [0, 0.08, (i - 7) * 0.18], turn: [0, 0, Math.PI / 2], surface: 'trunk' }, 8)), ...[-2.8, -0.9, 1, 2.9].map((x) => rod(0.05, 0.05, 2.7, WOOD, { at: [x, 0.2, 0], turn: [Math.PI / 2, 0, 0] }, 7)),
  ...[-1.5, 1.7].flatMap((x) => [-1.12, 1.12].map((z) => rod(0.035, 0.04, 2.05, BAMBOO, { at: [x, 1.15, z] }, 7))), ...range(7, (i) => { const a = (i / 6 - 0.5) * 1.5; return box(3.9, 0.035, 0.46, roof, { at: [0.1, 1.9 + Math.cos(a) * 0.55, Math.sin(a) * 1.42], turn: [a, 0, 0], surface: 'stripes' }) }),
  ...[-0.62, 0.62].flatMap((z) => [box(2.9, 0.06, 0.42, '#9a7a4c', { at: [0.1, 0.55, z], surface: 'planks' }), ...[-1.1, 1.3].map((x) => box(0.08, 0.4, 0.36, WOOD, { at: [x, 0.33, z] }))]),
]
/** Planks on posts, `long` metres along z. */
export const landing = (wide: number, long: number): BufferGeometry[] => [...range(Math.round(long / 0.3), (i) => box(wide, 0.08, 0.27, i % 3 ? '#9c7c52' : '#8b6d48', { at: [0, -0.04, -long / 2 + 0.15 + i * 0.3], surface: 'planks' })), ...[-1, 1].flatMap((k) => range(Math.round(long / 2.4) + 1, (i) => rod(0.09, 0.11, 3.4, WOOD, { at: [k * (wide / 2 - 0.12), -1.2, -long / 2 + 0.2 + (i * (long - 0.4)) / Math.round(long / 2.4)], surface: 'bark' }, 8)))]

// ——— Work ———
/** A roof of tiles on posts, open all around. */
export const canopy = (w: number, d: number, high = 2.7): BufferGeometry[] => [...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.08, 0.1, high, WOOD, { at: [a * (w / 2 - 0.15), high / 2, b * (d / 2 - 0.15)], surface: 'trunk' }, 9))), ...move(curvedRoof(w + 1, d + 1, 1.35, { tile: TILE[1], curl: 0, ornament: null, under: DARK }), { at: [0, high, 0] })]
/** The forge of Phúc Sen: a hearth with a box of bellows, two anvils on stumps, blades on the wall. The smith stands on the +z side. */
export const forge = (): BufferGeometry[] => [
  ...canopy(8.4, 5.6, 2.9), box(7.8, 2.5, 0.16, '#7a6248', { at: [0, 1.25, 2.55], surface: 'planks' }),
  box(1.9, 0.85, 1.2, '#7d6a58', { at: [-2.5, 0.42, 1.3], surface: 'brick' }), box(1.3, 0.1, 0.7, '#1d1917', { at: [-2.5, 0.87, 1.3] }), ...range(24, (i) => blob(0.07 + chance(i) * 0.04, i % 3 ? '#ff7a2c' : '#2a2320', { at: [-2.5 + (chance(i + 7) - 0.5) * 1, 0.94, 1.3 + (chance(i + 17) - 0.5) * 0.5], surface: i % 3 ? 'lamp' : 'plain' }, 0)), box(0.9, 1.5, 0.3, '#6b5a4a', { at: [-2.5, 1.6, 1.85], surface: 'brick' }),
  rod(0.24, 0.24, 1.7, '#8a6a46', { at: [-0.9, 0.62, 1.5], turn: [0, 0, Math.PI / 2], surface: 'planks' }, 18), rod(0.03, 0.03, 0.9, WOOD, { at: [0.3, 0.62, 1.5], turn: [0, 0, Math.PI / 2] }, 7), ...[-1.4, -0.4].map((x) => box(0.14, 0.45, 0.5, DARK, { at: [x, 0.22, 1.5] })),
  // Springs of old lorries, from which the blades are made
  ...range(6, (i) => box(1.3 - i * 0.1, 0.035, 0.12, '#55504a', { at: [2.9, 0.05 + i * 0.04, 1.6], turn: [0, 0.1, 0], surface: 'steel' })), rod(0.3, 0.26, 0.6, '#5a6a6a', { at: [1.4, 0.3, 1.7] }, 18), rod(0.27, 0.27, 0.02, '#26302f', { at: [1.4, 0.58, 1.7] }, 18),
  ...range(11, (i) => knife([-0.9 + i * 0.44, 1.95 - (i % 2) * 0.12, 2.42], 0.9 + (i % 3) * 0.18)).flat(), box(5.2, 0.07, 0.07, DARK, { at: [1.3, 2.28, 2.42] }),
]
/** Hangs by its handle, blade down. */
export const knife = ([x, y, z]: Vec3, scale = 1): BufferGeometry[] => move([box(0.075, 0.24, 0.006, '#b9bec0', { at: [0, -0.14, 0], surface: 'steel' }), box(0.03, 0.06, 0.006, '#b9bec0', { at: [-0.02, -0.28, 0], turn: [0, 0, 0.6], surface: 'steel' }), rod(0.016, 0.019, 0.13, '#7a4c2c', { at: [0, 0.05, 0] }, 8)], { at: [x, y, z], scale })
/** Ducks turning brown over the coals, and more of them hanging under the roof. */
export const duckRoast = (): BufferGeometry[] => [
  box(2.3, 0.9, 0.8, '#8a6a4a', { at: [0, 0.45, 0], surface: 'planks' }), box(2.4, 0.05, 0.9, '#b9bec0', { at: [0, 0.92, 0], surface: 'steel' }), rod(0.42, 0.42, 0.95, '#8f979a', { at: [-1.75, 0.5, 0.1], surface: 'steel' }, 24), rod(0.36, 0.36, 0.03, '#ff7a2c', { at: [-1.75, 0.985, 0.1], surface: 'lamp' }, 24),
  beam([-1.1, 2.05, 0], [1.1, 2.05, 0], 0.05, DARK), ...[-1.1, 1.1].map((x) => rod(0.025, 0.025, 1.15, DARK, { at: [x, 1.5, 0] }, 6)), ...range(6, (i) => duck([-0.85 + i * 0.34, 1.66, 0], i)).flat(), ...range(3, (i) => move(duck([0, 0, 0], i), { at: [-0.5 + i * 0.5, 1.02, 0.05], turn: [1.5, 0, 0.3] })).flat(),
]
const duck = ([x, y, z]: Vec3, i: number): BufferGeometry[] => move([ball(0.12, i % 2 ? '#9a4a1e' : '#a85624', { scale: [0.9, 1.45, 0.85], surface: 'concrete' }, 14), rod(0.022, 0.035, 0.2, '#9a4a1e', { at: [0, 0.22, 0] }, 8), ball(0.035, '#a85624', { at: [0, 0.33, 0.02] }, 9), cone(0.018, 0.06, '#d8a040', { at: [0, 0.33, 0.06], turn: [1.5, 0, 0] }, 6), ...[-1, 1].flatMap((k) => [ball(0.04, '#8a4018', { at: [k * 0.1, 0.02, 0], scale: [0.45, 1.5, 0.9] }, 8), rod(0.012, 0.016, 0.12, '#c98a4a', { at: [k * 0.05, -0.2, 0] }, 6)])], { at: [x, y, z] })
/** Rice sheets steamed on a cloth, filled and rolled. */
export const steamTable = (): BufferGeometry[] => [
  box(2.3, 0.9, 0.8, '#7f8f86', { at: [0, 0.45, 0], surface: 'planks' }), box(2.4, 0.05, 0.9, '#b9bec0', { at: [0, 0.92, 0], surface: 'steel' }), rod(0.3, 0.3, 0.3, '#aeb6b8', { at: [-0.7, 1.09, 0], surface: 'steel' }, 26), rod(0.28, 0.28, 0.02, '#f6f3e8', { at: [-0.7, 1.25, 0] }, 26), turned([[0.32, 0], [0.24, 0.14], [0.05, 0.2], [0, 0.2]], '#c9a765', { at: [-0.05, 0.95, 0.12], surface: 'weave' }, 24),
  rod(0.2, 0.18, 0.26, '#b9bec0', { at: [0.95, 1.08, 0.1], surface: 'steel' }, 20), rod(0.18, 0.18, 0.02, '#c98f4a', { at: [0.95, 1.2, 0.1], surface: 'broth' }, 20), ...range(4, (i) => rod(0.1, 0.05, 0.07, '#f3f0e8', { at: [0.4 + (i % 2) * 0.22, 0.99 + Math.floor(i / 2) * 0.06, -0.18] }, 14)),
]
/** Chestnuts hot from the pan, on a tray of bamboo. */
export const chestnutPan = (): BufferGeometry[] => [
  box(2.1, 0.8, 0.8, '#8a6a46', { at: [0, 0.4, 0], surface: 'planks' }), turned([[0.2, 0], [0.4, 0.14], [0.42, 0.15]], '#2c2a28', { at: [-0.5, 0.86, 0] }, 24), rod(0.34, 0.3, 0.16, '#a8603c', { at: [-0.5, 0.82, 0] }, 20), ...range(60, (i) => ball(0.036, i % 3 ? '#5e2f1a' : '#7a4224', { at: [-0.5 + Math.cos(i * 2.4) * 0.045 * Math.sqrt(i % 30), 0.97 + Math.floor(i / 30) * 0.05, Math.sin(i * 2.4) * 0.045 * Math.sqrt(i % 30)], scale: [1, 0.8, 0.95] }, 7)),
  rod(0.4, 0.38, 0.05, '#c2a062', { at: [0.5, 0.84, 0], surface: 'weave' }, 24), ...range(70, (i) => ball(0.034, i % 4 ? '#6a361e' : '#8a5230', { at: [0.5 + Math.cos(i * 2.4) * 0.055 * Math.sqrt(i % 36), 0.89 + Math.floor(i / 36) * 0.045, Math.sin(i * 2.4) * 0.055 * Math.sqrt(i % 36)], scale: [1, 0.8, 0.95] }, 7)),
]
/** Bamboo split in halves carries the water from the wheel to the paddies. */
export const flume = (points: readonly Vec3[]): BufferGeometry[] => points.slice(1).flatMap((to, i) => { const from = points[i]!, mid = (t: number): Vec3 => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t]; return [beam(from, to, 0.17, GREEN_BAMBOO), beam([from[0], from[1] + 0.07, from[2]], [to[0], to[1] + 0.07, to[2]], 0.1, '#a9c8c2'), ...[0.15, 0.85].flatMap((t) => { const [x, y, z] = mid(t); return [-1, 1].map((k) => beam([x + k * 0.3, y - 3.4, z], [x - k * 0.08, y + 0.25, z], 0.06, BAMBOO)) })] })
/** What holds the axle of a wheel. */
export const wheelStand = ([x, y, z]: Vec3): BufferGeometry[] => [-1, 1].flatMap((k) => [rod(0.1, 0.14, 4.4, DARK, { at: [x, y - 2, z + k * 0.78], surface: 'trunk' }, 8), rod(0.06, 0.07, 3.6, DARK, { at: [x + 0.95, y - 1.5, z + k * 0.78], turn: [0, 0, 0.55], surface: 'trunk' }, 7)])

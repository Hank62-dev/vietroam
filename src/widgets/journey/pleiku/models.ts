import type { BufferGeometry } from 'three'
import { ball, box, cone, loft, move, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam, range } from '@/shared/nature/models/build'
import { gong, jar } from '@/shared/nature/models/highland'

const DARK = '#4a3324', PLANK = '#7d5b3c', BAMBOO = '#a98852', PALE = '#d8c08a', THATCH = ['#8f7a55', '#836e4b', '#9a865f']

// ——— The nhà rông ———
/** Of the communal house, whose front looks to +z: height of the floor, half its length and depth, how far the porch and the stair reach, and the top of the roof. */
export const RONG = { deck: 1.7, long: 6, deep: 3, porch: 5.4, stair: 8, eaves: 4.15, ridge: 17.2 }
const { deck: DECK, long: LONG, deep: DEEP, porch: PORCH, stair: FOOT, eaves: EAVES, ridge: RIDGE } = RONG

/** The roof is like the blade of an axe set upright: narrow from the front, broad from the side, its edge a little longer than its waist. */
function blade(inside: number): Vec3[][] {
  const ROWS = 22, ACROSS = 14
  return range(ROWS + 1, (r) => {
    const t = r / ROWS, wide = Math.max((DEEP + 1.15) * (1 - t) ** 0.86 + 0.1 - inside, 0.02), long = LONG + 1.15 - 1.25 * Math.sin(Math.PI * t ** 0.9) - inside, up = (x: number) => EAVES + (RIDGE - EAVES) * t + 0.7 * t * t * (x / long) ** 2 - inside * t
    const side = (k: number) => range(ACROSS + 1, (i): Vec3 => { const x = k * long * ((i / ACROSS) * 2 - 1); return [x, up(x) - (r === 0 ? 0.05 * Math.sin(i * 2.7) : 0), k * wide] })
    const ring = [...side(1), ...side(-1)]
    return [...ring, ring[0]!]
  })
}
export function rong(): BufferGeometry[] {
  const outer = blade(0), wallAt = (x: number, z: number, long: number, turned_: boolean) => { const k = Math.sign(turned_ ? x : z); return box(turned_ ? 0.07 : long, 2.6, turned_ ? long : 0.07, BAMBOO, { at: turned_ ? [x + k * 0.1, DECK + 1.3, z] : [x, DECK + 1.3, z + k * 0.1], turn: turned_ ? [0, 0, -k * 0.12] : [k * 0.12, 0, 0], surface: 'weave' }) }
  const at = (t: number, share: number, k: number): Vec3 => { const row = outer[Math.round(t * 22)]!, i = Math.round(share * 14), [x, y, z] = row[k > 0 ? i : 15 + (14 - i)]!; return [x, y + 0.02, z + k * 0.07] }
  return [
    // Posts of whole trunks: eight carry the floor and the roof
    ...range(4, (i) => [-1, 1].map((k) => rod(0.19, 0.23, EAVES + 0.9, DARK, { at: [-LONG + 0.5 + (i * (LONG * 2 - 1)) / 3, (EAVES + 0.9) / 2 - 0.1, k * (DEEP - 0.35)], surface: 'trunk' }, 12))).flat(),
    ...[-2.2, 2.2].map((x) => rod(0.13, 0.16, DECK, DARK, { at: [x, DECK / 2 - 0.05, PORCH - 0.3], surface: 'trunk' }, 10)),
    box(LONG * 2, 0.14, DEEP * 2, '#8a6846', { at: [0, DECK - 0.07, 0], surface: 'planks' }), box(5, 0.14, PORCH - DEEP, '#8f6c48', { at: [0, DECK - 0.07, (PORCH + DEEP) / 2], surface: 'planks' }), ...[-1, 1].map((k) => rod(0.12, 0.12, LONG * 2 + 0.5, DARK, { at: [0, DECK - 0.24, k * (DEEP - 0.35)], turn: [0, 0, Math.PI / 2], surface: 'trunk' }, 9)),
    // Walls of woven bamboo that lean out a little, with a door in the middle of the front
    ...[-1, 1].map((k) => wallAt((k * (LONG + 1.1)) / 2, DEEP - 0.1, LONG - 1.1, false)), wallAt(0, -DEEP + 0.1, LONG * 2, false), ...[-1, 1].map((k) => wallAt(k * (LONG - 0.1), 0, DEEP * 2, true)), ...[-1.15, 1.15].map((x) => box(0.16, 2.6, 0.16, DARK, { at: [x, DECK + 1.3, DEEP], surface: 'trunk' })),
    loft(outer, THATCH[0]!, { surface: 'rice' }), loft(blade(0.2).map((row) => row.slice().reverse()), '#5f4c33', { surface: 'rice' }), ...outer[0]!.slice(1).map((to, i) => beam([outer[0]![i]![0], outer[0]![i]![1] - 0.05, outer[0]![i]![2]], [to[0], to[1] - 0.05, to[2]], 0.24, THATCH[1]!)),
    // Bands of pale bamboo hold the thatch, and a pattern of diamonds runs along below the ridge
    ...[-1, 1].flatMap((k) => [0.27, 0.55, 0.77, 0.95].flatMap((t) => range(7, (i) => beam(at(t, i / 7, k), at(t, (i + 1) / 7, k), 0.07, PALE)))), ...[-1, 1].flatMap((k) => range(7, (i) => [beam(at(0.77, i / 7, k), at(0.95, (i + 1) / 7, k), 0.06, i % 2 ? PALE : '#8a3a2a'), beam(at(0.95, i / 7, k), at(0.77, (i + 1) / 7, k), 0.06, i % 2 ? PALE : '#8a3a2a')])).flat(),
    // The crest: crossed staves between two rails
    ...range(20, (i) => { const x = -6.6 + i * 0.66, y = RIDGE + 0.65 * (x / 7) ** 2; return [beam([x, y, 0], [x + 0.66, y + 0.75, 0], 0.045, PALE), beam([x + 0.66, y, 0], [x, y + 0.75, 0], 0.045, PALE), beam([x, y + 0.75, 0], [x + 0.66, y + 0.75, 0], 0.06, DARK)] }).flat(), ...[-1, 1].map((k) => rod(0.02, 0.05, 1.9, DARK, { at: [k * 6.75, RIDGE + 1.4, 0], turn: [0, 0, -k * 0.16] }, 7)),
    // A stair cut from one log on each side, and a wide one between them
    ...range(8, (i) => box(2, 0.09, 0.36, '#8d6a48', { at: [0, ((i + 0.6) / 8) * DECK, FOOT - ((i + 0.5) / 8) * (FOOT - PORCH)], surface: 'planks' })), ...[-1.05, 1.05].map((x) => beam([x, 0, FOOT + 0.1], [x, DECK + 0.05, PORCH - 0.05], 0.16, DARK)),
    ...[-1, 1].flatMap((k) => [0.5, 0.95].map((y) => beam([k * 2.45, DECK + y, DEEP + 0.2], [k * 2.45, DECK + y, PORCH - 0.05], 0.06, BAMBOO))), ...[-1, 1].flatMap((k) => [0.5, 0.95].map((y) => beam([k * 2.45, DECK + y, PORCH - 0.08], [k * 1.2, DECK + y, PORCH - 0.08], 0.06, BAMBOO))), ...[-2.45, -1.2, 1.2, 2.45].map((x) => rod(0.05, 0.05, 1.05, DARK, { at: [x, DECK + 0.52, PORCH - 0.08] }, 8)),
    ...inside(),
  ]
}
/** Gongs on the back wall, jars of rice wine, the drum, and a hearth that never goes quite cold. */
const inside = (): BufferGeometry[] => [
  ...[0.46, 0.4, 0.34, 0.29, 0.25, 0.21].flatMap((r, i) => move(gong(r, [0, 0, 0], i < 3), { at: [-2.6 + i * 0.92, DECK + 1.15, -DEEP + 0.34], turn: [0, -Math.PI / 2, 0] })), beam([-3.2, DECK + 1.7, -DEEP + 0.3], [2.6, DECK + 1.7, -DEEP + 0.3], 0.08, DARK),
  ...range(5, (i) => jar([LONG - 0.7, DECK, -2 + i * 0.75], ['#4a3a2a', '#5b4026', '#3a3f35'][i % 3], i % 2 === 0)).flat(),
  rod(0.46, 0.46, 1.1, '#6a4a2e', { at: [-LONG + 0.9, DECK + 0.64, 0.6], turn: [Math.PI / 2, 0, 0], surface: 'planks' }, 24), ...[-1, 1].map((k) => rod(0.47, 0.47, 0.03, '#d9c7a0', { at: [-LONG + 0.9, DECK + 0.64, 0.6 + k * 0.56], turn: [Math.PI / 2, 0, 0] }, 24)), box(0.7, 0.2, 0.9, DARK, { at: [-LONG + 0.9, DECK + 0.1, 0.6], surface: 'trunk' }),
  box(1.5, 0.1, 1.5, '#5a4636', { at: [2.4, DECK + 0.05, 0], surface: 'planks' }), box(1.3, 0.03, 1.3, '#7d766c', { at: [2.4, DECK + 0.11, 0], surface: 'concrete' }), ...range(3, (i) => ball(0.12, '#6a645c', { at: [2.4 + Math.cos(i * 2.1) * 0.27, DECK + 0.18, Math.sin(i * 2.1) * 0.27] }, 8)), ball(0.17, '#e8622a', { at: [2.4, DECK + 0.1, 0], scale: [1, 0.35, 1], surface: 'lamp' }, 8),
]

// ——— Houses of the village ———
export const HOME = { long: 7.2, deep: 4.8, deck: 1.35, porch: 1.5 }
/** A house on stilts of planks. The front looks to +z, with a gallery and a stair at its left end. */
export function stiltHouse(seed: number): BufferGeometry[] {
  const { long, deep, deck, porch } = HOME, top = deck + 2.15, back = -deep, ridge = top + 1.75, thatched = seed % 3 !== 1, half = long / 2, wall = ['#7d5b3c', '#86643f', '#6f5138'][seed % 3]!
  const slope = (k: 1 | -1) => { const middle = (-porch + back) / 2 + 0.75, reach = (deep - porch) / 2 + (k > 0 ? 2.1 : 0.9), rise = Math.atan2(ridge - top + 0.35, reach); return box(long + 1.2, thatched ? 0.22 : 0.07, Math.hypot(reach, ridge - top + 0.35) + 0.15, thatched ? THATCH[seed % 3]! : '#7a4a3c', { at: [0, (ridge + top - 0.35) / 2, middle - 0.75 + (k * reach) / 2], turn: [k * rise, 0, 0], surface: thatched ? 'rice' : 'roof' }) }
  return [
    ...range(4, (i) => [-0.12, -porch, back + 0.12].map((z) => rod(0.1, 0.12, z === -0.12 ? top : deck, DARK, { at: [-half + 0.15 + (i * (long - 0.3)) / 3, (z === -0.12 ? top : deck) / 2 - 0.05, z], surface: 'trunk' }, 8))).flat(), box(long, 0.1, deep, '#8a6846', { at: [0, deck - 0.05, back / 2], surface: 'planks' }),
    box(long, top - deck, 0.07, wall, { at: [0, (top + deck) / 2, back + 0.05], surface: 'planks' }), ...[-1, 1].map((k) => box(0.07, top - deck, deep - porch, wall, { at: [k * (half - 0.05), (top + deck) / 2, (back - porch) / 2], surface: 'planks' })), box(long, top - deck, 0.07, wall, { at: [0, (top + deck) / 2, -porch], surface: 'planks' }),
    box(0.95, 1.8, 0.05, DARK, { at: [-0.9, deck + 0.9, -porch + 0.05], surface: 'planks' }), ...[1.6].map((x) => box(0.9, 0.75, 0.05, '#2c211a', { at: [x, deck + 1.25, -porch + 0.05] })), ...[-1, 1].map((k) => box(0.44, 0.75, 0.04, PLANK, { at: [1.6 + k * 0.68, deck + 1.25, -porch + 0.09], turn: [0, -k * 0.3, 0], surface: 'planks' })),
    slope(1), slope(-1), rod(0.12, 0.12, long + 1.3, THATCH[(seed + 1) % 3]!, { at: [0, ridge + 0.02, (back - porch) / 2], turn: [0, 0, Math.PI / 2] }, 8),
    ...[-1, 1].map((k) => loft([[[k * (half - 0.05), top, -porch + 0.05], [k * (half - 0.05), top, back - 0.05]].map((p) => p as Vec3), [[k * (half - 0.05), ridge - 0.1, (back - porch) / 2 + 0.05], [k * (half - 0.05), ridge - 0.1, (back - porch) / 2 - 0.05]].map((p) => p as Vec3)].map((row) => (k > 0 ? row : row.slice().reverse())), wall, { surface: 'planks' })),
    ...[0.45, 0.85].map((y) => beam([-half + 1.15, deck + y, -0.1], [half - 0.1, deck + y, -0.1], 0.05, BAMBOO)), ...range(6, (i) => box(0.8, 0.07, 0.28, '#8d6a48', { at: [-half + 0.6, ((i + 0.6) / 6) * deck, 1.7 - ((i + 0.5) / 6) * 1.7], surface: 'planks' })), ...[-0.42, 0.42].map((x) => beam([-half + 0.6 + x, 0, 1.75], [-half + 0.6 + x, deck, 0], 0.09, DARK)),
    // Firewood in the shade below, and a gourd by the door
    ...range(15, (i) => rod(0.07, 0.07, 1, '#8a6a48', { at: [half - 0.8 - (i % 5) * 0.16, 0.09 + Math.floor(i / 5) * 0.15, back / 2], turn: [Math.PI / 2, 0, 0], surface: 'bark' }, 6)), turned([[0.1, 0], [0.16, 0.12], [0.1, 0.27], [0.04, 0.36], [0.05, 0.42], [0, 0.42]], '#a8763a', { at: [0.1, deck, -porch + 0.3] }, 12),
  ]
}

/** The pole of the feasts: a bamboo as tall as a house, bent at the tip under tassels and little plates of wood that knock together in the wind. */
export const pole = (): BufferGeometry[] => [
  ...range(9, (i) => { const y = i * 1.15, lean = 0.012 * i * i; return beam([lean, y, 0], [0.012 * (i + 1) ** 2, y + 1.15, 0], 0.13 - i * 0.011, i % 2 ? '#b8954f' : '#a5824a') }), ...range(4, (i) => rod(0.24 - i * 0.03, 0.24 - i * 0.03, 0.05, i % 2 ? '#8a2f24' : '#1f2230', { at: [0.012 * (2.2 + i * 1.6) ** 2, 2.5 + i * 1.84, 0] }, 14)),
  ...range(5, (i) => { const x = 1 + i * 0.16, y = 10.3 - i * 0.16; return [rod(0.006, 0.006, 0.7 + (i % 3) * 0.3, '#e9dcc0', { at: [x, y - 0.4 - (i % 3) * 0.15, 0] }, 4), box(0.16, 0.24, 0.015, i % 2 ? '#a8763a' : '#8a2f24', { at: [x, y - 0.86 - (i % 3) * 0.3, 0], turn: [0, i, 0] })] }).flat(),
  ...range(6, (i) => { const a = i * 1.05; return rod(0.07, 0.09, 1.1, DARK, { at: [Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3], surface: 'trunk' }, 7) }), ...range(3, (i) => jar([Math.cos(i * 0.9 + 2) * 0.95, 0, Math.sin(i * 0.9 + 2) * 0.95], ['#4a3a2a', '#5b4026', '#3a3f35'][i], i === 1)).flat(),
]

/** Shows those who want to fly where the wind comes from. */
export const windsock = (): BufferGeometry[] => [rod(0.03, 0.04, 3.4, '#d9d6cc', { at: [0, 1.7, 0] }, 8), ...range(4, (i) => rod(0.2 - i * 0.035, 0.235 - i * 0.035, 0.42, i % 2 ? '#f3f0e8' : '#e2622a', { at: [0.24 + i * 0.4, 3.2 - i * i * 0.04, 0.1 * i], turn: [0, -0.25, -Math.PI / 2 - 0.1 * i] }, 12))]

/** A heap of what grows in the ash of the old volcano. */
export const harvest = (at: Vec3): BufferGeometry[] => [...range(16, (i) => ball(0.09 + (i % 3) * 0.015, i % 2 ? '#a8506a' : '#8f4258', { at: [at[0] + Math.cos(i * 2.4) * 0.26 * Math.sqrt((i % 8) / 8), at[1] + 0.08 + Math.floor(i / 8) * 0.13, at[2] + Math.sin(i * 2.4) * 0.26 * Math.sqrt((i % 8) / 8)], scale: [1.7, 0.9, 0.9], turn: [0, i * 1.9, 0] }, 9)), ...range(4, (i) => [ball(0.24, i % 2 ? '#c8752c' : '#b5682a', { at: [at[0] + 0.75 + (i % 2) * 0.46, at[1] + 0.16, at[2] - 0.2 + Math.floor(i / 2) * 0.46], scale: [1, 0.7, 1] }, 14), cone(0.03, 0.1, '#6a7a3a', { at: [at[0] + 0.75 + (i % 2) * 0.46, at[1] + 0.36, at[2] - 0.2 + Math.floor(i / 2) * 0.46] }, 6)]).flat()]

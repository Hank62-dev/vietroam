import type { BufferGeometry } from 'three'
import { ball, blob, box, cone, frustum, move, ring, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boulder } from '@/shared/nature/models/boulder'
import { beam, chance, range } from '@/shared/nature/models/build'
import { curvedRoof, GOLD, LACQUER, LIME, STONE } from '@/shared/nature/models/temple'

const OLD = '#b9ae94', GAP = '#191713', RED = '#b3261e', BRICK = '#a4583c'

/** Pointed arches on a wall that looks to +z. */
const arches = (count: number, wide: number, high: number, foot: number, z: number, w: number): BufferGeometry[] => range(count, (i) => { const x = ((i + 0.5) / count - 0.5) * w; return [box(wide, high, 0.12, GAP, { at: [x, foot + high / 2, z] }), rod(wide / 2, wide / 2, 0.12, GAP, { at: [x, foot + high, z], turn: [Math.PI / 2, 0, 0] }, 14), ring(wide / 2 + 0.06, 0.05, OLD, { at: [x, foot + high, z + 0.05] }, 14, Math.PI)] }).flat()
const aroundWalls = (w: number, d: number, long: number, short: number, wide: number, high: number, foot: number) => [...arches(long, wide, high, foot, d / 2, w), ...move(arches(long, wide, high, foot, d / 2, w), { turn: [0, Math.PI, 0] }), ...move(arches(short, wide, high, foot, w / 2, d), { turn: [0, Math.PI / 2, 0] }), ...move(arches(short, wide, high, foot, w / 2, d), { turn: [0, -Math.PI / 2, 0] })]

/** Tháp Rùa, 8.8 m high: arches below, a smaller storey above, a chamber with round windows and a little roof. */
export const turtleTower = (): BufferGeometry[] => [
  box(8.2, 0.8, 6.4, STONE, { at: [0, 0.2, 0], surface: 'stone' }), box(7.2, 0.3, 5.4, STONE, { at: [0, 0.75, 0], surface: 'concrete' }),
  box(6.28, 2.9, 4.54, OLD, { at: [0, 2.3, 0], surface: 'plaster' }), ...aroundWalls(6.28, 4.54, 3, 2, 0.98, 1.35, 0.95), box(6.7, 0.2, 4.95, OLD, { at: [0, 3.82, 0], surface: 'plaster' }),
  box(4.8, 2.3, 3.64, OLD, { at: [0, 4.95, 0], surface: 'plaster' }), ...aroundWalls(4.8, 3.64, 3, 2, 0.75, 1.0, 4.15), box(5.15, 0.18, 4, OLD, { at: [0, 6.15, 0], surface: 'plaster' }),
  box(2.97, 1.35, 1.9, OLD, { at: [0, 6.9, 0], surface: 'plaster' }), ...[-1, 1].map((k) => rod(0.34, 0.34, 0.06, GAP, { at: [0, 6.95, k * 0.96], turn: [Math.PI / 2, 0, 0] }, 16)),
  ...move(curvedRoof(3.5, 2.5, 0.95, { tile: '#7d7264', curl: 0.34, ornament: '#a89c80' }), { at: [0, 7.5, 0] }), ...[[-3.2, -2.3], [3.2, 2.3], [-2.6, 2.4]].map(([x, z], i) => blob(0.5, '#4f6b38', { at: [x!, 4 + i * 0.1, z!], scale: [1, 0.35, 1], surface: 'leaves' })),
]

/** Middle line of Thê Húc bridge. */
export const BRIDGE: Vec3[] = range(17, (i): Vec3 => { const t = i / 16; return [47 - 35.5 * t, 1.36 + 1.55 * Math.sin(Math.PI * t), -58 - 3 * t] })
/** Red wood on sixteen pairs of posts. */
export function redBridge(): BufferGeometry[] {
  const WIDE = 2.6, at = (i: number, side: number, up: number): Vec3 => { const [x, y, z] = BRIDGE[i]!; return [x + 0.084 * side, y + up, z + side] }
  return BRIDGE.slice(1).flatMap((_, i) => {
    const a = BRIDGE[i]!, b = BRIDGE[i + 1]!, mid: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05, (a[2] + b[2]) / 2]
    return [
      box(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.04, 0.1, WIDE, '#8a3a26', { at: mid, turn: [0, 0.084, Math.atan2(a[1] - b[1], a[0] - b[0])], surface: 'planks' }),
      ...[-1, 1].flatMap((k) => { const s = (k * WIDE) / 2; return [
        rod(0.11, 0.13, a[1] + 2.4, RED, { at: [a[0], (a[1] - 2.4) / 2, a[2] + s * 0.86] }, 9), rod(0.07, 0.07, 1.1, RED, { at: at(i, s, 0.5) }, 8), ball(0.09, GOLD, { at: at(i, s, 1.1) }, 7),
        beam(at(i, s, 0.98), at(i + 1, s, 0.98), 0.08, RED), beam(at(i, s, 0.62), at(i + 1, s, 0.62), 0.05, RED), beam(at(i, s, 0.22), at(i + 1, s, 0.22), 0.05, RED), beam(at(i, s, -0.16), at(i + 1, s, -0.16), 0.2, RED), ...range(3, (n) => { const t = (n + 1) / 4, [p, q] = [at(i, s, 0.62), at(i + 1, s, 0.98)]; return beam([p[0] + (q[0] - p[0]) * t, p[1] + (b[1] - a[1]) * t, p[2] + (q[2] - p[2]) * t], [p[0] + (q[0] - p[0]) * t, p[1] + 0.36 + (b[1] - a[1]) * t, p[2] + (q[2] - p[2]) * t], 0.04, RED) }),
      ] }), beam([a[0], a[1] - 0.25, a[2] - WIDE / 2], [a[0], a[1] - 0.25, a[2] + WIDE / 2], 0.16, RED),
    ]
  })
}

/** Tháp Bút: a square tower on a pile of rocks, with a brush at its tip. */
export const penTower = (): BufferGeometry[] => [
  ...range(16, (i) => { const a = i * 2.4, out = 2.9 * Math.sqrt((i + 0.5) / 16), size = 1.5 - out * 0.2 + chance(i) * 0.5; return boulder(size, i, ['#8f897a', '#7d786c', '#9a9484'][i % 3]!, { at: [Math.cos(a) * out, 2.6 - out * 0.85 + chance(i + 4) * 0.4, Math.sin(a) * out], turn: [0, i * 2, 0], scale: [1, 1.25, 1] }, 4) }),
  ...range(5, (i) => { const w = 2 - i * 0.24, y = 3.6 + i * 1.62; return [box(w, 1.5, w, OLD, { at: [0, y + 0.75, 0], surface: 'plaster' }), box(w + 0.34, 0.14, w + 0.34, OLD, { at: [0, y + 1.55, 0], surface: 'plaster' }), box(w * 0.3, 0.7, w + 0.03, '#6f6652', { at: [0, y + 0.75, 0] }), box(w + 0.03, 0.7, w * 0.3, '#6f6652', { at: [0, y + 0.75, 0] })] }).flat(),
  turned([[0.5, 0], [0.36, 0.3], [0.3, 0.9], [0.42, 1.3], [0.3, 1.9], [0.02, 2.7]], '#a89c80', { at: [0, 11.7, 0], surface: 'concrete' }, 14),
]

/** Khuê Văn Các: a red pavilion with round windows and two roofs on four square pillars. Its front looks to +z. */
export function constellationPavilion(): BufferGeometry[] {
  const sun = (z: number) => [rod(0.78, 0.78, 0.1, '#3a1a12', { at: [0, 6.65, z], turn: [Math.PI / 2, 0, 0] }, 26), ring(0.8, 0.08, GOLD, { at: [0, 6.65, z + 0.05] }, 28), ...range(8, (i) => { const a = (i / 8) * Math.PI * 2; return beam([Math.cos(a) * 0.86, 6.65 + Math.sin(a) * 0.86, z + 0.06], [Math.cos(a) * (i % 2 ? 1.45 : 1.15), 6.65 + Math.sin(a) * (i % 2 ? 1.3 : 1.12), z + 0.06], 0.07, GOLD) }), ...range(7, (i) => beam([-0.66 + i * 0.22, 6.65 - 0.7 * Math.cos((i - 3) * 0.42), z + 0.07], [-0.66 + i * 0.22, 6.65 + 0.7 * Math.cos((i - 3) * 0.42), z + 0.07], 0.035, RED))]
  return [
    box(8.4, 0.5, 8.4, STONE, { at: [0, 0.25, 0], surface: 'stone' }), box(9.6, 0.25, 9.6, STONE, { at: [0, 0.12, 0], surface: 'concrete' }),
    ...[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [box(1.05, 4.4, 1.05, LIME, { at: [a * 2.6, 2.7, b * 2.6], surface: 'plaster' }), box(1.25, 0.3, 1.25, '#cfc2a4', { at: [a * 2.6, 0.65, b * 2.6] }), box(1.25, 0.2, 1.25, '#cfc2a4', { at: [a * 2.6, 4.75, b * 2.6] }), ...[-1, 1].map((k) => box(0.55, 2.4, 0.04, '#cdbf9c', { at: [a * 2.6, 2.8, b * 2.6 + k * 0.54] }))])),
    box(6.6, 0.3, 6.6, LACQUER, { at: [0, 5, 0], surface: 'planks' }), ...[0, 1, 2, 3].flatMap((k) => move([box(4.6, 3, 0.14, RED, { at: [0, 6.6, 2.3], surface: 'planks' }), box(6.6, 0.07, 0.07, RED, { at: [0, 5.9, 3.2] }), ...range(12, (i) => box(0.05, 0.75, 0.05, RED, { at: [-3.2 + i * 0.58, 5.5, 3.2] })), ...sun(2.34)], { turn: [0, (k * Math.PI) / 2, 0] })), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.16, 0.18, 3.4, LACQUER, { at: [a * 2.35, 6.8, b * 2.35] }, 10))),
    ...move(curvedRoof(7.6, 7.6, 1.5, { tile: BRICK, ridge: 4.2, curl: 0.5, ornament: null }), { at: [0, 7.7, 0] }), box(4.4, 0.75, 4.4, LACQUER, { at: [0, 9.35, 0], surface: 'planks' }), ...move(curvedRoof(6, 6, 2, { tile: BRICK, ridge: 2.6, curl: 0.5 }), { at: [0, 9.65, 0] }),
  ]
}

/** A stone with the names of doctors on the back of a tortoise. It looks to +z. */
export const stele = (seed: number): BufferGeometry[] => [
  ball(0.72, '#8c8778', { at: [0, 0.3, 0], scale: [0.95, 0.52, 1.2], surface: 'concrete' }, 14), ball(0.2, '#8c8778', { at: [0, 0.42, 0.98], scale: [1, 0.9, 1.3], surface: 'concrete' }, 9), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => ball(0.2, '#7d786a', { at: [a * 0.6, 0.12, b * 0.55], scale: [1, 0.6, 1.3] }, 7))),
  box(1.02, 1.35 + chance(seed) * 0.2, 0.2, '#77746a', { at: [0, 1.2, 0], surface: 'concrete' }), rod(0.51, 0.51, 0.2, '#77746a', { at: [0, 1.87 + chance(seed) * 0.1, 0], turn: [Math.PI / 2, 0, 0], surface: 'concrete' }, 18), box(0.84, 1.05, 0.215, '#69665d', { at: [0, 1.2, 0] }), ...range(7, (i) => box(0.76, 0.02, 0.225, '#8d897c', { at: [0, 0.78 + i * 0.14, 0] })),
]
/** Long open roof over a row of stones. */
export const steleHouse = (long: number): BufferGeometry[] => [box(3.4, 0.3, long, STONE, { at: [0, 0.15, 0], surface: 'concrete' }), ...range(Math.round(long / 3) + 1, (i) => { const count = Math.round(long / 3); return [-1.4, 1.4].map((x) => rod(0.1, 0.12, 2.7, LACQUER, { at: [x, 1.6, -long / 2 + 0.3 + ((long - 0.6) * i) / count] }, 8)) }).flat(), frustum(4.6, long + 1, 0.3, long + 1, 1.3, BRICK, { at: [0, 2.9, 0], surface: 'roof' }), box(3, 0.16, long, LACQUER, { at: [0, 2.85, 0] })]

/** A calligrapher's place: a mat, a low table, red paper with a big brush stroke, ink and brushes. */
export const calligraphy = (at: Vec3, turn: number): BufferGeometry[] => move([
  box(2.4, 0.02, 1.9, '#c9a96a', { at: [0, 0.02, 0.2], surface: 'planks' }), box(1.3, 0.05, 0.62, '#7a2a20', { at: [0, 0.36, 0] }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.06, 0.34, 0.06, '#5a1f18', { at: [a * 0.58, 0.18, b * 0.24] }))), box(0.42, 0.006, 0.55, '#c8302a', { at: [0.05, 0.39, 0] }), box(0.2, 0.05, 0.13, '#1c1c1c', { at: [0.45, 0.41, 0.05] }), rod(0.045, 0.04, 0.12, '#e8e4da', { at: [-0.45, 0.45, 0.05] }, 10), ...range(4, (i) => rod(0.007, 0.007, 0.26, '#8a5a34', { at: [-0.45 + i * 0.012, 0.58, 0.05], turn: [0.12 * Math.sin(i), 0, 0.12 * Math.cos(i)] }, 5)),
  ...[-1, 1].map((k) => rod(0.02, 0.02, 1.9, '#6a4426', { at: [k * 1.3, 0.95, 0.95] }, 5)), rod(0.012, 0.012, 2.6, '#6a4426', { at: [0, 1.86, 0.95], turn: [0, 0, Math.PI / 2] }, 5),
  ...range(5, (i) => { const x = -1 + i * 0.5; return [box(0.36, 0.95, 0.012, i % 2 ? '#f0e4c4' : '#c8302a', { at: [x, 1.36, 0.95] }), ...range(4, (k) => box(0.05 + chance(i * 9 + k) * 0.13, 0.035, 0.02, '#17120e', { at: [x + (chance(i * 5 + k) - 0.5) * 0.1, 1.2 + k * 0.1, 0.95], turn: [0, 0, (chance(i + k * 7) - 0.5) * 1.6] })), rod(0.016, 0.016, 0.4, '#8a5a34', { at: [x, 0.87, 0.95], turn: [0, 0, Math.PI / 2] }, 5)] }).flat(),
], { at, turn: [0, turn, 0] })
/** Cones of incense and flowers in front of the altar are left out: only the big burner stands in the yard. */
export const burner = (at: Vec3): BufferGeometry[] => move([rod(0.5, 0.36, 0.5, '#6b6356', { at: [0, 0.75, 0], surface: 'concrete' }, 18), rod(0.62, 0.62, 0.1, '#6b6356', { at: [0, 1.02, 0] }, 18), rod(0.3, 0.4, 0.5, '#8f8778', { at: [0, 0.25, 0] }, 14), ...range(9, (i) => rod(0.012, 0.012, 0.42, '#b3402c', { at: [Math.cos(i * 2.4) * 0.22, 1.26, Math.sin(i * 2.4) * 0.22] }, 5)), cone(0.02, 0.02, '#333333', { at: [0, 1, 0] }, 4)], { at })

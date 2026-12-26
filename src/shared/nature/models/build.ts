import type { BufferGeometry } from 'three'
import { box, move, rod, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

export const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
/** The same number between 0 and 1 for the same place in a row, every time. */
export const chance = (i: number) => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s) }
const WOOD = '#6f4f36'

/** A straight beam between two places. */
export function beam(a: Vec3, b: Vec3, thick: number, color: string): BufferGeometry {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], flat = Math.hypot(dx, dz)
  return box(Math.hypot(flat, dy), thick, thick, color, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], turn: [0, Math.atan2(-dz, dx), Math.atan2(dy, flat)] })
}
/** Posts with two rails along a line. */
export function railing(a: Vec3, b: Vec3, color = WOOD, step = 2.2): BufferGeometry[] {
  const count = Math.max(Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / step), 1), up = ([x, y, z]: Vec3, h: number): Vec3 => [x, y + h, z]
  return [...range(count + 1, (i) => { const t = i / count; return rod(0.05, 0.06, 1.02, color, { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.51, a[2] + (b[2] - a[2]) * t] }, 6) }), beam(up(a, 0.98), up(b, 0.98), 0.08, color), beam(up(a, 0.52), up(b, 0.52), 0.05, color)]
}

/** A slanted panel on two legs, as at every sight. */
export const infoBoards = (spots: readonly { at: Vec3; turn: number }[]): BufferGeometry[] => spots.flatMap(({ at, turn }) => move([
  ...[-0.42, 0.42].map((x) => rod(0.04, 0.045, 1.1, WOOD, { at: [x, 0.55, 0.08] }, 7)), box(1.14, 0.78, 0.05, '#5b4632', { at: [0, 1.2, 0], turn: [0.5, 0, 0] }), box(1.02, 0.66, 0.02, '#f3e9d0', { at: [0, 1.215, -0.03], turn: [0.5, 0, 0] }),
  // What is on the panel lies in its slope: a picture with hills, water and a boat, a heading, and lines of text
  ...move([
    box(0.5, 0.36, 0.006, '#a9cbd0', { at: [-0.22, 0.05, 0] }), ...[[-0.36, 0.09, 0.2, '#7f9d86'], [-0.2, 0.1, 0.24, '#5f8468'], [-0.07, 0.08, 0.16, '#86a58c']].map(([x, y, w, color], i) => slab([[-(w as number) / 2, -0.06], [(w as number) / 2, -0.06], [(w as number) * 0.16, 0.07], [-(w as number) * 0.12, 0.05]], 0.004, color as string, { at: [x as number, y as number, -0.004 - i * 0.002] })), box(0.5, 0.17, 0.006, '#4f8794', { at: [-0.22, -0.045, -0.008] }), slab([[-0.07, 0.012], [0.07, 0.012], [0.045, -0.018], [-0.045, -0.018]], 0.004, '#6b3f26', { at: [-0.16, -0.05, -0.013] }), slab([[0, 0], [0.055, 0.01], [0.005, 0.1]], 0.004, '#e9dcc0', { at: [-0.165, -0.035, -0.013] }), box(0.52, 0.012, 0.008, '#8a2f24', { at: [-0.22, -0.142, -0.006] }),
    box(0.36, 0.05, 0.006, '#8a2f24', { at: [0.27, 0.2, 0] }), ...range(9, (i) => box(0.36 * (i % 4 === 3 ? 0.55 : 0.88 + chance(i) * 0.12), 0.013, 0.005, '#6b5a48', { at: [0.27 - (i % 4 === 3 ? 0.08 : 0), 0.13 - i * 0.034, 0] })), ...range(3, (i) => box(0.13, 0.075, 0.006, ['#c98b4a', '#7d9a6a', '#b9695a'][i]!, { at: [-0.4 + i * 0.18, -0.225, 0] })), rod(0.035, 0.035, 0.006, '#b0402f', { at: [0.38, -0.235, 0], turn: [Math.PI / 2, 0, 0] }, 16),
  ], { at: [0, 1.215, -0.043], turn: [0.5, 0, 0] }), box(1.3, 0.05, 0.5, '#7a4a33', { at: [0, 1.66, 0.12], turn: [0.2, 0, 0] }),
], { at, turn: [0, turn, 0] }))

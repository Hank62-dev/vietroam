import type { BufferGeometry } from 'three'
import { box, move, rod } from '@/shared/lib/mesh-kit'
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
  box(0.5, 0.3, 0.012, '#7fa0a4', { at: [-0.2, 1.25, -0.022], turn: [0.5, 0, 0] }), ...range(5, (i) => box(0.36, 0.018, 0.012, '#6b5a48', { at: [0.28, 1.36 - i * 0.055, 0.045 - i * 0.03], turn: [0.5, 0, 0] })), box(1.3, 0.05, 0.5, '#7a4a33', { at: [0, 1.66, 0.12], turn: [0.2, 0, 0] }),
], { at, turn: [0, turn, 0] }))

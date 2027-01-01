import type { BufferGeometry } from 'three'
import { loft, rod, soft } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { range } from './build'

/** Length of a sand board, and how high one sits on it. */
export const BOARD = { long: 1.24, seat: 0.05 }
/** A board of plastic for sliding down a dune, its nose bent up. It points to -z, the sand is at y = 0. */
export const sled = (color: string): BufferGeometry[] => {
  const half = 0.22, rows = range(11, (i): Vec3[] => { const t = i / 10, z = BOARD.long * (0.5 - t), nose = Math.max(t - 0.76, 0) / 0.24, y = 0.02 + 0.2 * nose * nose, w = half * (1 - 0.34 * nose ** 2); return [[-w, y + 0.05, z], [-w * 0.9, y, z], [w * 0.9, y, z], [w, y + 0.05, z], [w * 0.88, y + 0.028, z], [-w * 0.88, y + 0.028, z], [-w, y + 0.05, z]] })
  return [loft(rows, color), loft(rows.toReversed(), color), ...[-1, 1].map((k) => rod(0.007, 0.007, 0.5, '#e8e2d0', { at: [k * 0.1, 0.33, -0.42], turn: [0.62, 0, k * 0.28] }, 5)), soft(0.07, 0.026, 0.026, '#3a2a20', { at: [0, 0.52, -0.28] })]
}
export const BOARDS = ['#d9482c', '#2f7fae', '#e0a02c', '#3f8f5c', '#b8407a'] as const

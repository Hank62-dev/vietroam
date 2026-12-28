import type { BufferGeometry } from 'three'
import { box, loft, type Surface } from '@/shared/lib/mesh-kit'
import type { Block, Vec3 } from '@/shared/lib/world'
import { railing } from '@/shared/nature/models/build'

const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
export const solid = (position: Vec3, size: Vec3, color: string, more: Partial<Block> = {}): Block => ({ shape: 'box', position, size, color, surface: 'planks', ...more })
/** Something to bump into that is drawn elsewhere, or not at all. */
export const wall = (position: Vec3, size: Vec3, turn = 0): Block => ({ shape: 'box', position, size, color: '#000000', hidden: true, rotation: [0, turn, 0] })
/** The masonry between the ways through of `threeGates`, for a gate `w` wide. */
export const gateLegs = (w: number, [x, y, z]: Vec3, { turn = 0, scale = 1, deep = 2, high = 5 }: { turn?: number; scale?: number; deep?: number; high?: number } = {}): Block[] => {
  const mid = w * 0.34, side = (w - mid) / 2, legs = [[mid / 4, mid / 2 + side / 4], [mid / 2 + (side * 3) / 4, w / 2 + 0.21]] as const
  return [-1, 1].flatMap((k) => legs.map(([from, to]) => { const out = (k * (from + to) * scale) / 2; return wall([x + Math.cos(turn) * out, y, z - Math.sin(turn) * out], [(to - from) * scale, high, deep], turn) }))
}
export const post = (position: Vec3, wide: number, high: number): Block => ({ shape: 'cylinder', position, size: [wide, high, wide], color: '#000000', hidden: true })

const legsOf = (points: readonly Vec3[]) => points.slice(1).map((to, i) => { const from = points[i]!, dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2]; return { from, to, dx, dy, dz, flat: Math.hypot(dx, dz), yaw: Math.atan2(-dz, dx) } })
/** What one really walks on under drawn steps: slopes whose top face passes through both ends. */
export const slopes = (points: readonly Vec3[], wide: number): Block[] => legsOf(points).map(({ from, to, dx, dy, dz, flat, yaw }): Block => {
  const long = Math.hypot(flat, dy), back = dy / long
  return { shape: 'box', position: [(from[0] + to[0]) / 2 + (dx / flat) * back * 0.15, (from[1] + to[1]) / 2 - (flat / long) * 0.15 - 0.15 + 0.03, (from[2] + to[2]) / 2 + (dz / flat) * back * 0.15], size: [long, 0.3, wide], color: '#000000', hidden: true, rotation: [0, yaw, Math.atan2(dy, flat)] }
})
/** What is left of a strip from `from` to `to` once the steps down to the boats, `half` metres to both sides of each, are cut out. */
export function stretches(from: number, to: number, stops: readonly number[], half = 2.05): [from: number, to: number][] {
  const cuts = [from, ...stops.filter((x) => x > from && x < to).sort((a, b) => a - b).flatMap((x) => [x - half, x + half]), to]
  return range(cuts.length / 2, (i) => [cuts[i * 2]!, cuts[i * 2 + 1]!])
}
/** Steps of stone along points, with level ground where two points are at the same height. */
export function steps(points: readonly Vec3[], wide: number, color: string, { rail, surface = 'concrete' }: { rail?: string; surface?: Surface } = {}): BufferGeometry[] {
  const legs = legsOf(points)
  // A landing reaches as far over its ends as the corner needs, and no farther: it would hang over the steps below.
  const corner = (i: number, k: number) => { const a = legs[i]!, b = legs[k]; if (!b) return 0.1; const turn = Math.abs(Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz)); return 0.12 + (wide / 2) * Math.tan(Math.min(turn, Math.PI / 2) / 2) }
  return legs.flatMap(({ from, dx, dy, dz, flat, yaw }, i) => {
    if (Math.abs(dy) < 0.1) { const start = corner(i, i - 1), end = corner(i, i + 1), share = (flat + end - start) / 2 / flat; return [box(flat + start + end, 0.3, wide, color, { at: [from[0] + dx * share, from[1] - 0.12, from[2] + dz * share], turn: [0, yaw, 0], surface })] }
    const count = Math.max(Math.round(Math.abs(dy) / 0.17), 1), side = (aside: number, t: number): Vec3 => [from[0] + dx * t - (dz / flat) * aside, from[1] + dy * t, from[2] + dz * t + (dx / flat) * aside]
    return [
      ...range(count, (i) => box(flat / count + 0.12, 0.34, wide, color, { at: [from[0] + (dx * (i + 0.5)) / count, from[1] + (dy * (i + 0.5)) / count - 0.13, from[2] + (dz * (i + 0.5)) / count], turn: [0, yaw, 0], surface })),
      ...(rail ? [-1, 1].flatMap((k) => railing(side((k * wide) / 2, 0.02), side((k * wide) / 2, 0.98), rail, 2.6)) : []),
    ]
  })
}
/** A strip that lies on the ground along points, as a road or a path. */
export function ribbon(points: readonly Vec3[], wide: number, color: string, surface: Surface, up = 0.05, height?: (x: number, z: number) => number): BufferGeometry {
  const rows = points.map((at, i): Vec3[] => {
    const a = points[Math.max(i - 1, 0)]!, b = points[Math.min(i + 1, points.length - 1)]!, long = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / long, nz = (b[0] - a[0]) / long
    return range(5, (k): Vec3 => { const aside = (k / 4 - 0.5) * wide, x = at[0] + nx * aside, z = at[2] + nz * aside; return [x, (height ? height(x, z) : at[1]) + up, z] })
  })
  return loft(rows, color, { surface })
}
/** A trodden path on a steep slope: worn in the middle, uneven at the sides, with banks that reach down to the ground however far that falls away. */
export function track(points: readonly Vec3[], wide: number, color: string, surface: Surface, bank = 1.6): BufferGeometry {
  const rows = points.map((at, i): Vec3[] => {
    const a = points[Math.max(i - 1, 0)]!, b = points[Math.min(i + 1, points.length - 1)]!, long = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / long, nz = (b[0] - a[0]) / long
    const ragged = (side: number) => 0.16 * Math.sin(i * 1.9 + side * 2.3) + 0.12 * Math.sin(i * 0.83 + side)
    return ([[-1, 0.62, -bank], [-1, 0.14, -0.12], [-1, 0, 0.05], [-1, -wide / 4, 0.02], [1, -wide / 4, 0.02], [1, 0, 0.05], [1, 0.14, -0.12], [1, 0.62, -bank]] as const).map(([side, out, up]): Vec3 => { const aside = side * (wide / 2 + out + ragged(side)); return [at[0] + nx * aside, at[1] + up, at[2] + nz * aside] })
  })
  return loft(rows, color, { surface })
}
/** More points along the same line, `step` metres apart. */
export const dense = (points: readonly Vec3[], step: number): Vec3[] => [...legsOf(points).flatMap(({ from, dx, dy, dz, flat }) => { const count = Math.max(Math.round(flat / step), 1); return range(count, (i): Vec3 => [from[0] + (dx * i) / count, from[1] + (dy * i) / count, from[2] + (dz * i) / count]) }), points.at(-1)!]

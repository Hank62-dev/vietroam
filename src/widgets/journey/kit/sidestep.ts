import type { Block, Vec3 } from '@/shared/lib/world'

/** Metres between the middles of two people who pass each other. */
export const ROOM = 0.78
/** Something in the way: how far it lies to the right of the line one walks on, and how far one has to stay from its middle. */
export interface Hurdle { side: number; room: number }

/**
 * How far to the right of the line somebody walks who would otherwise bump into something: through the gap that needs the
 * smallest step, but never further out than `reach`, where the way ends. Null if there is none.
 */
export function sidestep(own: number, hurdles: readonly Hurdle[], reach: number): number | null {
  const free = (side: number) => hurdles.every((one) => Math.abs(one.side - side) >= one.room - 1e-6)
  if (free(own)) return own
  const gaps = hurdles.flatMap(({ side, room }) => [side - room, side + room]).filter((side) => Math.abs(side) <= reach && free(side)).sort((a, b) => Math.abs(a - own) - Math.abs(b - own))
  return gaps[0] ?? null
}

/** Something that always stands beside a way: from where to where along it, in metres from its beginning. */
export interface Fixture extends Hurdle { from: number; to: number }

/** What stands on a way: people, benches, boards, lamp posts. */
export function fixturesOf(points: readonly Vec3[], reach: number, people: readonly Vec3[], blocks: readonly Block[]): Fixture[] {
  const found: Fixture[] = []
  let gone = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!, long = Math.hypot(b[0] - a[0], b[2] - a[2]), fx = (b[0] - a[0]) / long, fz = (b[2] - a[2]) / long
    const add = ([x, y, z]: Vec3, high: number, halfAlong: number, halfAcross: number, room: number) => {
      const dx = x - a[0], dz = z - a[2], along = dx * fx + dz * fz, side = fx * dz - fz * dx, floor = a[1] + ((b[1] - a[1]) * Math.min(Math.max(along, 0), long)) / long
      if (along < -halfAlong || along > long + halfAlong || Math.abs(side) - halfAcross > reach + 0.3 || y > floor + 1.6 || y + high < floor + 0.35) return
      found.push({ from: gone + along - halfAlong, to: gone + along + halfAlong, side, room: halfAcross + room })
    }
    for (const at of people) add(at, 1.7, 0.2, 0, 0.7)
    for (const { position, size: [w, h, d], rotation } of blocks) {
      if (Math.max(w, d) > 3 || h < 0.35) continue
      // How the box, turned as it is, looks along the way and across it.
      const turn = rotation?.[1] ?? 0, cos = Math.cos(turn), sin = Math.sin(turn), along = (Math.abs(cos * fx - sin * fz) * w + Math.abs(sin * fx + cos * fz) * d) / 2, across = (Math.abs(cos * fz + sin * fx) * w + Math.abs(sin * fz - cos * fx) * d) / 2
      add(position, h, along, across, 0.34)
    }
    gone += long
  }
  return found
}

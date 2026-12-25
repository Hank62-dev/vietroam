import type { Hammock } from '@/entities/item'
import { PALMS } from './palms'
import { groundHeight, riverInside, shoreZ } from './terrain'
import { onVenue } from './venues'

/** Dry sand, where one may dig, chop driftwood and light a fire. */
export function onSand(x: number, z: number) {
  const inland = z - shoreZ(x)
  return inland > 2 && inland < 26 && riverInside(x, z) < -4 && !onVenue(x, z)
}

const NEAREST = 3.5, FARTHEST = 14
/** A hammock between the two palms that the player stands between, or null when there is no such pair. */
export function hammockAt(x: number, z: number): Hammock | null {
  const near = PALMS.filter(({ position: [px, , pz] }) => Math.hypot(px - x, pz - z) < 11)
  let best: Hammock | null = null, closest = 6
  for (const [i, { position: a }] of near.entries()) for (const { position: b } of near.slice(i + 1)) {
    const apart = Math.hypot(a[0] - b[0], a[2] - b[2]), mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, away = Math.hypot(mx - x, mz - z)
    if (apart < NEAREST || apart > FARTHEST || away >= closest || onVenue(mx, mz)) continue
    closest = away
    // From the left to the right for someone who looks at the sea.
    const [left, right] = a[0] < b[0] ? [a, b] : [b, a]
    best = { from: [left[0], left[1] + 0.15, left[2]], to: [right[0], right[1] + 0.15, right[2]], middle: [mx, groundHeight(mx, mz), mz], yaw: Math.atan2(left[2] - right[2], right[0] - left[0]) }
  }
  return best
}

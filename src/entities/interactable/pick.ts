import type { Vec3 } from '@/shared/lib/world'
import type { Interactable } from './model'

const REACH_HEIGHT = 2.5

/** Of the things within reach, the closest one, with a preference for what the player is looking at. */
export function pickTarget(targets: readonly Interactable[], feet: Readonly<Vec3>, yaw: number): Interactable | null {
  let best: Interactable | null = null, lowest = Infinity
  for (const target of targets) {
    const dx = target.position[0] - feet[0], dz = target.position[2] - feet[2], away = Math.hypot(dx, dz)
    if (away > target.radius || Math.abs(target.position[1] - feet[1]) > REACH_HEIGHT) continue
    const facing = away < 0.01 ? 1 : (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / away
    const cost = away * (1.6 - facing)
    if (cost < lowest) { lowest = cost; best = target }
  }
  return best
}

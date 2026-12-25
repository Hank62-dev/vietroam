import type { CharacterWorld } from '@/entities/physics'
import type { Bike, Obstacle } from '@/entities/player'
import { clamp, easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'

/** `throttle` from -1 (brake, then backwards) to 1, `steer` from -1 (left) to 1. */
export interface RideInput { throttle: number; steer: number; fast: boolean }

const TOP = 11.5, FAST = 17, BACKWARDS = 1.7, GRAVITY = 9.8, SUBSTEP = 1 / 60
/** A motorbike does not go deeper into the sea than this. */
const WET = -0.3
/** Room for player and bike beside something that moves. */
const ELBOW = 0.4

/** Keeps the feet out of vehicles. Returns whether there was one. */
export function stepAside(world: CharacterWorld, feet: Vec3, obstacles: readonly Obstacle[]) {
  let touched = false
  for (const { x, z, halfX, halfZ } of obstacles) {
    const dx = feet[0] - x, dz = feet[2] - z, inX = halfX + ELBOW - Math.abs(dx), inZ = halfZ + ELBOW - Math.abs(dz)
    if (inX <= 0 || inZ <= 0) continue
    touched = true
    world.move(feet, inX < inZ ? [Math.sign(dx || 1) * inX, 0, 0] : [0, 0, Math.sign(dz || 1) * inZ])
  }
  return touched
}

/** Drives the bike over the ground: faster means wider turns, and more lean. */
export function rideBike(world: CharacterWorld, bike: Bike, { throttle, steer, fast }: RideInput, obstacles: readonly Obstacle[], delta: number) {
  const count = Math.ceil(delta / SUBSTEP - 1e-6), dt = delta / Math.max(count, 1), before: Vec3 = [0, 0, 0]
  for (let i = 0; i < count; i++) {
    const top = fast ? FAST : TOP, v = bike.speed
    if (throttle > 0.05) bike.speed += (v < 0 ? 9 : v > top ? -2.5 : 5.2 * throttle * (1.08 - v / top)) * dt
    else if (throttle < -0.05) bike.speed = v > 0.2 ? Math.max(v - 10 * dt, 0) : Math.max(v - 2.5 * dt, -BACKWARDS)
    else bike.speed = Math.sign(v) * Math.max(Math.abs(v) - (0.7 + 0.05 * Math.abs(v)) * dt, 0)

    // At walking pace the bar sets the turn, at speed the grip of the tyres does.
    const turn = -steer * Math.sign(bike.speed) * Math.min(Math.abs(bike.speed) / 2.3, (GRAVITY * 0.62) / Math.max(Math.abs(bike.speed), 1))
    bike.yaw += turn * dt
    bike.lean += (Math.atan((bike.speed * turn) / GRAVITY) * 0.95 - bike.lean) * easeShare(7, dt)

    for (const k of [0, 1, 2] as const) before[k] = bike.position[k]
    const step = bike.speed * dt, dx = -Math.sin(bike.yaw) * step, dz = -Math.cos(bike.yaw) * step
    const { moved, grounded } = world.move(bike.position, [dx, -0.05 - (Math.abs(bike.speed) + 3) * dt * 0.5, dz])
    let went = Math.hypot(moved[0], moved[2])
    if (Math.abs(step) > 0.002 && went < Math.abs(step) * 0.8) {
      // The edge between two triangles of the road can hold the wheels for a moment: over it, without the push downwards.
      const again = world.move(bike.position, [dx - moved[0], 0.03, dz - moved[2]]).moved
      went = Math.hypot(moved[0] + again[0], moved[2] + again[2])
    }
    if (bike.position[1] < WET) {
      for (const k of [0, 1, 2] as const) bike.position[k] = before[k]
      bike.speed *= -0.2
    }
    bike.blocked = Math.abs(step) > 0.002 && went < Math.abs(step) * 0.6 ? bike.blocked + dt : 0
    if (bike.blocked > 0.06) bike.speed *= 0.72
    if (stepAside(world, bike.position, obstacles)) bike.speed *= 0.6
    if (went > 0.004) bike.pitch += ((grounded ? clamp(Math.atan2(moved[1], went) * Math.sign(bike.speed), -0.45, 0.45) : -0.1) - bike.pitch) * easeShare(6, dt)
    bike.rolled += step
  }
}

/** The ground beside the bike, on the side of the stand. */
export function besideBike(world: CharacterWorld, { position, yaw }: Bike): Vec3 {
  const at = (side: number) => { const feet: Vec3 = [position[0], position[1] + 0.05, position[2]]; world.move(feet, [-Math.cos(yaw) * side, 0.02, Math.sin(yaw) * side]); return feet }
  const away = (feet: Vec3) => Math.hypot(feet[0] - position[0], feet[2] - position[2]), left = at(0.85)
  if (away(left) > 0.6) return left
  const right = at(-0.85)
  return away(right) > away(left) ? right : left
}

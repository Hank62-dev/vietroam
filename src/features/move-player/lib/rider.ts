import type { CharacterWorld } from '@/entities/physics'
import type { Bike, Body, Obstacle } from '@/entities/player'
import { clamp, easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'

/** `throttle` from -1 (brake, then backwards) to 1, `steer` from -1 (left) to 1. */
export interface RideInput { throttle: number; steer: number; fast: boolean }

/** How quickly a lean follows the turn, and how far the front wheel turns at walking pace. */
const BALANCE = 8.5, LOCK = 0.55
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

/** How close two people come to each other, and how fast one is moved aside, in m/s: slower than anybody walks, so that a crowd in a narrow lane never locks somebody in. */
const NEAR = 0.46, YIELD = 1.5
/** Slides the feet around people instead of through them. */
export function squeezePast(world: CharacterWorld, feet: Vec3, bodies: readonly Body[], delta: number) {
  for (const { x, y, z } of bodies) {
    const dx = feet[0] - x, dz = feet[2] - z, away = Math.hypot(dx, dz), deep = NEAR - away
    if (deep <= 0 || Math.abs(feet[1] - y) > 1.3) continue
    // Straight into somebody's back: to their right, as one does.
    const [nx, nz] = away > 0.04 ? [dx / away, dz / away] : [1, 0], turn = 0.6, step = Math.min(deep, YIELD * delta)
    world.move(feet, [(nx - nz * turn) * step, 0, (nz + nx * turn) * step])
  }
}

/** Drives the bike over the ground: faster means wider turns, and more lean. */
export function rideBike(world: CharacterWorld, bike: Bike, { throttle, steer, fast }: RideInput, obstacles: readonly Obstacle[], delta: number) {
  const count = Math.ceil(delta / SUBSTEP - 1e-6), dt = delta / Math.max(count, 1), began = bike.speed, before: Vec3 = [0, 0, 0]
  for (let i = 0; i < count; i++) {
    const top = fast ? FAST : TOP, v = bike.speed
    bike.gas += (throttle - bike.gas) * easeShare(9, dt)
    bike.bar += (-steer - bike.bar) * easeShare(steer === 0 ? 7 : 10, dt)
    if (bike.gas > 0.05) bike.speed += (v < 0 ? 9 : v > top ? -2.5 : 5.2 * bike.gas * (1.08 - v / top)) * dt
    else if (bike.gas < -0.05) bike.speed = v > 0.2 ? Math.max(v + 10 * bike.gas * dt, 0) : Math.max(v + 2.5 * bike.gas * dt, -BACKWARDS)
    else bike.speed = Math.sign(v) * Math.max(Math.abs(v) - (0.7 + 0.05 * Math.abs(v)) * dt, 0)

    // At walking pace the bar sets the turn, at speed the grip of the tyres does.
    const pace = Math.abs(bike.speed), slow = pace / 2.3, quick = (GRAVITY * 0.62) / Math.max(pace, 1)
    const turn = bike.bar * Math.sign(bike.speed) * (slow > 0.001 ? (slow ** -4 + quick ** -4) ** -0.25 : 0)
    bike.yaw += turn * dt
    // At a stop the weight goes over to the leg that stands. The lean itself swings in softly, and never too far.
    bike.foot += ((pace < 0.9 && bike.gas < 0.2 ? 1 : 0) - bike.foot) * easeShare(7, dt)
    bike.leaning += ((Math.atan((bike.speed * turn) / GRAVITY) * 0.95 + 0.07 * bike.foot - bike.lean) * BALANCE * BALANCE - 2 * BALANCE * bike.leaning) * dt
    bike.lean += bike.leaning * dt
    bike.steer += ((bike.bar * LOCK) / (1 + (pace / 3.5) ** 2) + 0.12 * bike.foot - bike.steer) * easeShare(9, dt)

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
  bike.nod += (clamp((bike.speed - began) / Math.max(delta, 0.001), -11, 6) * 0.0065 - bike.nod) * easeShare(6, delta)
}

/** The ground beside the bike, on the side of the stand. */
export function besideBike(world: CharacterWorld, { position, yaw }: Bike): Vec3 {
  const at = (side: number) => { const feet: Vec3 = [position[0], position[1] + 0.05, position[2]]; world.move(feet, [-Math.cos(yaw) * side, 0.02, Math.sin(yaw) * side]); return feet }
  const away = (feet: Vec3) => Math.hypot(feet[0] - position[0], feet[2] - position[2]), left = at(0.85)
  if (away(left) > 0.6) return left
  const right = at(-0.85)
  return away(right) > away(left) ? right : left
}

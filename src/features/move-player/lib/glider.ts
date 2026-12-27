import type { CharacterWorld } from '@/entities/physics'
import { PLAYER } from '@/shared/config/player'
import { clamp, easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'

export interface GlideInput {
  /** -1 left to 1 right. */
  steer: number
  /** 1 dives and gets fast, -1 brakes and floats. */
  push: number
}
export interface Glide {
  readonly feet: Vec3
  yaw: number
  /** Metres per second ahead, and upwards. */
  speed: number
  climb: number
  /** How far it leans into the turn, and how much of the wing is filled, 0 to 1. */
  bank: number
  open: number
  /** Metres flown, and seconds in the air. */
  far: number
  time: number
}

const SUBSTEP = 1 / 60, TRIM = { speed: 8.6, sink: 1.35 }, DIVE = { speed: 13.5, sink: 3.4 }, FLOAT = { speed: 6, sink: 1.05 }
/** Radians per second at full lean, and how far that is. */
const TURN = 0.95, LEAN = 0.62
/** Below this many metres the wing is flared by itself, so that everybody lands softly. */
const FLARE = 3.2
/** Seconds in which nobody can touch down: the run at the start goes over the edge first. */
const START = 1.1

export const startGlide = (feet: Vec3, yaw: number): Glide => ({ feet, yaw, speed: 3.5, climb: 3.4, bank: 0, open: 0, far: 0, time: 0 })

/** Flies on, and says how it ends: `land` with the feet on the ground, `water` in the lake. */
export function fly(world: CharacterWorld, glide: Glide, { steer, push }: GlideInput, delta: number): 'land' | 'water' | null {
  const count = Math.ceil(delta / SUBSTEP - 1e-6), dt = delta / Math.max(count, 1), { feet } = glide
  for (let i = 0; i < count; i++) {
    glide.time += dt
    glide.open += (1 - glide.open) * easeShare(2.6, dt)
    // At the end of the page the wind takes the wing around.
    const outside = world.atEdge(feet[0], feet[2]), wish = outside ? 1 : clamp(steer, -1, 1), pull = clamp(push, -1, 1), style = pull > 0 ? DIVE : FLOAT, share = Math.abs(pull), low = world.floor(feet[0], feet[1] + 0.3, feet[2], FLARE + 0.3) !== null && glide.time > START * 2
    const speed = (TRIM.speed + (style.speed - TRIM.speed) * share) * (low ? 0.72 : 1), sink = (TRIM.sink + (style.sink - TRIM.sink) * share) * (low ? 0.7 : 1) + 0.9 * Math.abs(glide.bank)
    glide.bank += (wish * LEAN - glide.bank) * easeShare(2.2, dt)
    glide.yaw -= (glide.bank / LEAN) * TURN * dt
    glide.speed += (speed - glide.speed) * easeShare(1.3, dt)
    glide.climb += (-sink - glide.climb) * easeShare(1.1, dt)
    const dx = -Math.sin(glide.yaw) * glide.speed * dt, dz = -Math.cos(glide.yaw) * glide.speed * dt, { moved, grounded } = world.move(feet, [dx, glide.climb * dt, dz]), went = Math.hypot(moved[0], moved[2])
    glide.far += went
    // Against a wall or a trunk the wing loses its wind.
    if (!outside && went < glide.speed * dt * 0.5) glide.speed *= 0.9
    if (glide.time < START) { if (grounded && glide.climb < 1.5) glide.climb = 1.5; continue }
    if (feet[1] < -PLAYER.swimDepth * 0.6) return 'water'
    if (grounded || (glide.speed < 1.2 && glide.time > START + 1)) return 'land'
  }
  return null
}

import type { CharacterWorld } from '@/entities/physics'
import { PLAYER } from '@/shared/config/player'
import { clamp, easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'

export interface SledInput {
  /** -1 left to 1 right. */
  steer: number
  /** 1 leans forward and gets fast, -1 digs the heels into the sand. */
  push: number
}
export interface Slide {
  readonly feet: Vec3
  yaw: number
  /** Metres per second along the ground. */
  speed: number
  fall: number
  /** How steep it goes down ahead, and how far the board leans into the turn, in radians. */
  slope: number
  bank: number
  far: number
  time: number
}

const SUBSTEP = 1 / 60, G = 9.8
/** Friction of waxed plastic on dry sand, and what air and sand take away at speed. */
const RUB = 0.2, LEANT = 0.15, DRAG = 0.011, HEELS = 5.5
const TURN = 1.15, LEAN = 0.34
/** Seconds in which nobody comes to a stop: the push at the start. */
const START = 1.4

export const startSlide = (feet: Vec3, yaw: number): Slide => ({ feet, yaw, speed: 2, fall: 0, slope: 0, bank: 0, far: 0, time: 0 })

/** Slides on, and says how it ends: `stop` where the sand gets flat, `water` in the sea. */
export function slide(world: CharacterWorld, run: Slide, { steer, push }: SledInput, delta: number): 'stop' | 'water' | null {
  const count = Math.ceil(delta / SUBSTEP - 1e-6), dt = delta / Math.max(count, 1), { feet } = run
  const ground = (x: number, z: number) => world.floor(x, feet[1] + 0.6, z, 2.4) ?? feet[1]
  for (let i = 0; i < count; i++) {
    run.time += dt
    const sin = Math.sin(run.yaw), cos = Math.cos(run.yaw), [x, , z] = feet, R = 0.5
    const down = (ground(x + sin * R, z + cos * R) - ground(x - sin * R, z - cos * R)) / (2 * R), aside = (ground(x - cos * R, z + sin * R) - ground(x + cos * R, z - sin * R)) / (2 * R)
    run.slope += (Math.atan(down) - run.slope) * easeShare(9, dt)
    const wish = world.atEdge(x, z) ? 1 : clamp(steer, -1, 1), pull = clamp(push, -1, 1)
    run.bank += (wish * LEAN - run.bank) * easeShare(5, dt)
    // The board follows the hands, and a little by itself the steepest way down.
    run.yaw -= ((run.bank / LEAN) * TURN * clamp(run.speed / 4, 0.25, 1) + clamp(aside, -0.7, 0.7) * 0.5) * dt
    const steep = Math.atan(down), gain = G * (Math.sin(steep) - (pull > 0 ? RUB + (LEANT - RUB) * pull : RUB) * Math.cos(steep)) - DRAG * run.speed ** 2 - Math.max(-pull, 0) * HEELS - Math.abs(run.bank) * 1.6
    run.speed = Math.max(run.speed + gain * dt, 0)
    const step = run.speed * Math.cos(steep) * dt, { moved, grounded } = world.move(feet, [-Math.sin(run.yaw) * step, grip(run, down) * dt, -Math.cos(run.yaw) * step]), went = Math.hypot(moved[0], moved[2])
    run.fall = grounded ? 0 : run.fall - PLAYER.gravity * dt
    run.far += went
    if (run.time > 0.3 && went < step * 0.5) run.speed *= 0.86
    if (feet[1] < -0.15) return 'water'
    if (run.time > START && run.speed < 0.45) return 'stop'
  }
  return null
}
/** Metres per second downwards: with the slope, and a little more, so that the board stays on the sand. */
const grip = ({ fall, speed }: Slide, down: number) => (fall < 0 ? fall : 0) - Math.max(down, 0) * speed - 1.2

import type { Seat } from '@/entities/player'
import { clamp, smoothstep } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'

/** Strolling to a seat nearby, stepping out when it is further away. */
const PACE = { stroll: 1.5, brisk: 3 }, WALK_SECONDS = 2.4, SIT_SECONDS = 0.75, TURN_SECONDS = 0.35
/** Room that a bench or a chair takes, from its middle. */
const BESIDE = 1.25, FRONT = 0.62, CHAIR_SIDE = 0.62
/** The body rests a little in front of the middle of the seat. */
const FORWARD = 0.06

export interface Pose { position: Vec3; yaw: number; speed: number; seated: boolean }

/** Walks around the seat to its front, turns, and sits down; and the same back up again. */
export function createSitting(seat: Seat, from: Readonly<Vec3>, facing: number) {
  const sin = Math.sin(seat.yaw), cos = Math.cos(seat.yaw), [sx, sy, sz] = seat.position
  /** `right` and `ahead` as seen by whoever sits. */
  const world = (right: number, ahead: number): Vec3 => [sx + right * cos - ahead * sin, sy, sz - right * sin - ahead * cos]
  const dx = from[0] - sx, dz = from[2] - sz, right = dx * cos - dz * sin, ahead = -dx * sin - dz * cos
  const entry = seat.side ? world(seat.side * CHAIR_SIDE, 0) : world(0, FRONT), rest = world(0, FORWARD)

  const way: Vec3[] = [[...from]]
  if (seat.side) {
    // Around the back of the chair, when coming from the other side.
    if (right * seat.side < 0.3) way.push(world(clamp(right, -1, 1), -0.8), world(seat.side * CHAIR_SIDE, -0.8))
  } else if (ahead < FRONT * 0.7) {
    const end = right < 0 ? -BESIDE : BESIDE
    way.push(world(end, Math.min(ahead, 0)), world(end, FRONT))
  }
  way.push(entry)

  const pace = clamp(way.slice(1).reduce((sum, [x, , z], i) => sum + Math.hypot(x - way[i]![0], z - way[i]![2]), 0) / WALK_SECONDS, PACE.stroll, PACE.brisk)
  let leg = 0, along = 0, turned = 0, down = 0, rising = false, yaw = facing
  const position: Vec3 = [...from]
  const face = (to: number, share: number) => { const turn = to - yaw; yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * share }

  return {
    entry,
    rise() { rising = true },
    get done() { return rising && down <= 0 },
    step(delta: number): Pose {
      let speed = 0
      if (!rising && leg < way.length - 1) {
        const a = way[leg]!, b = way[leg + 1]!, long = Math.hypot(b[0] - a[0], b[2] - a[2])
        along += delta * pace
        speed = pace
        const share = long < 0.01 ? 1 : clamp(along / long, 0, 1)
        for (const i of [0, 1, 2] as const) position[i] = a[i] + (b[i] - a[i]) * share
        if (long > 0.05) face(Math.atan2(a[0] - b[0], a[2] - b[2]), 1 - Math.exp(-delta * 10))
        if (share >= 1) { leg++; along = 0 }
      } else if (!rising && turned < 1) {
        turned = Math.min(turned + delta / TURN_SECONDS, 1)
        face(seat.yaw, 1 - Math.exp(-delta * 12))
      } else {
        face(seat.yaw, 1 - Math.exp(-delta * 12))
        down = clamp(down + ((rising ? -1 : 1) * delta) / SIT_SECONDS, 0, 1)
        const share = smoothstep(0, 1, down)
        if (down > 0 || rising) for (const i of [0, 1, 2] as const) position[i] = entry[i] + (rest[i] - entry[i]) * share
      }
      return { position, yaw, speed, seated: !rising && turned >= 1 }
    },
  }
}
export type Sitting = ReturnType<typeof createSitting>

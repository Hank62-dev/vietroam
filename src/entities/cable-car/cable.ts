import { CatmullRomCurve3, Vector3 } from 'three'
import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'

// Every cabin runs on the same timetable, shifted by an equal share of the period. Nothing is added up
// from frame to frame, so cabins can never drift into each other.

export const CABINS = 10
const RIDE = 68, DWELL = 12
export const PERIOD = 2 * (RIDE + DWELL)
/** Seconds spent speeding up, and again slowing down. */
const EASE = 12

export const GONDOLA = {
  width: 2.3, length: 2.9, height: 2.4,
  /** From the rope down to the floor. */
  hang: 4.5,
}

/** 0 is where the line starts, 1 the far end. */
export type Station = 0 | 1

export interface CableEnd {
  /** Middle of the turning circle, at floor height of the platform. */
  turn: Vec3
}

const mod = (value: number, by: number) => ((value % by) + by) % by

export const cabinPhase = (cabin: number, time: number) => mod(time + (cabin * PERIOD) / CABINS, PERIOD)

/** Speeds up evenly, holds, slows down evenly. From 0 to 1 in both. */
function glide(share: number) {
  const ease = EASE / RIDE, top = 1 / (1 - ease)
  if (share < ease) return (top * share * share) / (2 * ease)
  if (share > 1 - ease) return 1 - (top * (1 - share) ** 2) / (2 * ease)
  return top * (share - ease / 2)
}

/** How far around the loop a cabin is: 0 at the first station, 0.5 at the second. */
export function around(phase: number) {
  const half = RIDE + DWELL, way = phase >= half ? 1 : 0, within = phase - way * half
  return way * 0.5 + 0.5 * glide(clamp((within - DWELL) / RIDE, 0, 1))
}

/** Where the cabin is standing still and for how much longer, or null while it is on the way. */
export function docking(phase: number): { station: Station; left: number } | null {
  const half = RIDE + DWELL, way = phase >= half ? 1 : 0, within = phase - way * half
  return within < DWELL ? { station: way, left: DWELL - within } : null
}

/** For someone on board: the station ahead and the seconds until the cabin stands there. */
export function secondsToNextStop(phase: number): { station: Station; seconds: number } {
  const half = RIDE + DWELL, way = phase >= half ? 1 : 0
  return { station: way ? 0 : 1, seconds: half - (phase - way * half) }
}

const LANE = 4, CLIMB = 0.17, CREST = 48

export interface CableLoop {
  /** Middle of the cabin floor. */
  floorAt(phase: number, out: Vector3): Vector3
  /** Direction of travel as a turn around the vertical axis. */
  yawAt(phase: number): number
  /** Height of the rope above the middle of the line, at a share of the way from one turning circle to the other. */
  ropeAt(share: number): Vec3
  /** Points of the whole loop at floor height. */
  path: readonly Vector3[]
}

/** Two parallel lanes joined by a half circle in each station. */
export function createCableLoop([start, end]: [CableEnd, CableEnd]): CableLoop {
  const [ax, ay, az] = start.turn, [bx, by, bz] = end.turn
  const long = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / long, dz = (bz - az) / long
  const ropeAt = (share: number): Vec3 => {
    const near = Math.min(share, 1 - share), rise = smoothstep(0.012, CLIMB, near)
    return [lerp(ax, bx, share), lerp(ay, by, share) + GONDOLA.hang + CREST * rise, lerp(az, bz, share)]
  }
  // (dz, -dx) points to the left of the way out.
  const lane = (share: number, side: number) => {
    const [x, y, z] = ropeAt(share)
    return new Vector3(x + dz * LANE * side, y - GONDOLA.hang, z - dx * LANE * side)
  }
  const bend = ([x, y, z]: Vec3, ahead: number, side: number, angle: number) => {
    const along = Math.cos(angle) * LANE * ahead, across = Math.sin(angle) * LANE * side
    return new Vector3(x + dx * along + dz * across, y, z + dz * along - dx * across)
  }

  const points: Vector3[] = []
  const steps = Math.round(long / 3.2)                               // evenly spaced points keep the speed even
  points.push(bend(start.turn, -1, 1, 0), bend(start.turn, -1, 1, Math.PI / 4))
  for (let i = 0; i <= steps; i++) points.push(lane(i / steps, 1))
  points.push(bend(end.turn, 1, 1, Math.PI / 4), bend(end.turn, 1, 1, 0), bend(end.turn, 1, -1, Math.PI / 4))
  for (let i = steps; i >= 0; i--) points.push(lane(i / steps, -1))
  points.push(bend(start.turn, -1, -1, Math.PI / 4))
  const curve = new CatmullRomCurve3(points, true, 'centripetal')
  curve.arcLengthDivisions = 4000

  const tangent = new Vector3()
  return {
    floorAt: (phase, out) => curve.getPointAt(around(phase) % 1, out),
    yawAt(phase) {
      curve.getTangentAt(around(phase) % 1, tangent)
      return Math.atan2(-tangent.x, -tangent.z)
    },
    ropeAt,
    path: points,
  }
}

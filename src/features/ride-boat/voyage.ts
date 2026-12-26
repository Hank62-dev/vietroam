import { CatmullRomCurve3, Vector3 } from 'three'

export interface Stop { name: string; /** Where the boat lies. */ berth: [x: number, z: number]; /** Where one gets off. */ ashore: { position: [number, number, number]; yaw: number } }
export interface Pose { x: number; z: number; yaw: number; /** On the way back it goes backwards. */ back?: boolean }
export interface Voyage {
  length: number
  /** Metres along the way to each stop. */
  stops: number[]
  /** Where one is; `ahead` is for a car that far in front on the same rails. */
  pose: (along: number, out: Pose, ahead?: number) => void
}

const STEP = 2
/** A round trip on the water through all points. Every berth has to be one of them. A `shuttle` goes from the first berth to the second and back the same way. */
export function createVoyage(points: readonly (readonly [x: number, z: number])[], berths: readonly (readonly [number, number])[], shuttle = false): Voyage {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)), !shuttle, 'centripetal')
  curve.arcLengthDivisions = 1200
  const length = curve.getLength(), count = Math.round(length / STEP), places = Array.from({ length: count }, (_, i) => curve.getPointAt(i / count)), ways = Array.from({ length: count }, (_, i) => curve.getTangentAt(i / count))
  const nearest = ([x, z]: readonly [number, number]) => { let best = 0, away = Infinity; for (const [i, at] of places.entries()) { const d = Math.hypot(at.x - x, at.z - z); if (d < away) { away = d; best = i } } return (best / count) * length }
  const marks = berths.map(nearest), first = marks[0]!, reach = marks[1]! - first
  return {
    length: shuttle ? reach * 2 : length, stops: shuttle ? [0, reach] : marks,
    pose(way, out, ahead = 0) {
      const done = shuttle ? ((way % (reach * 2)) + reach * 2) % (reach * 2) : way, along = (shuttle ? first + (done < reach ? done : reach * 2 - done) : way) + ahead
      out.back = shuttle && done >= reach
      const u = ((((along / length) % 1) + 1) % 1) * count, i = Math.floor(u) % count, k = (i + 1) % count, t = u - Math.floor(u), a = places[i]!, b = places[k]!, from = ways[i]!, to = ways[k]!
      out.x = a.x + (b.x - a.x) * t
      out.z = a.z + (b.z - a.z) * t
      out.yaw = Math.atan2(-(from.z + (to.z - from.z) * t), from.x + (to.x - from.x) * t)
    },
  }
}

export const TOP_SPEED = 7.2
/** Metres per second: off gently, and slower in time before the berth. */
export const paceAt = (speed: number, left: number, delta: number, top = TOP_SPEED) => Math.min(speed + 0.9 * delta, top, 0.25 + Math.sqrt(Math.max(left, 0) * 1.1))

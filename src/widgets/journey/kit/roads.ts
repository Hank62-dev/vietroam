import { CatmullRomCurve3, Vector3 } from 'three'
import { clamp, easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import { chance, range } from '@/shared/nature/models/build'

// Traffic on any number of roads. People drive on the right.

export type Kind = 'bike' | 'car' | 'bus'
export interface Road {
  points: readonly Vec3[]
  /** A ring; otherwise whoever reaches the end comes in again at the start. */
  closed?: boolean
  /** Bends where the points turn. */
  round?: boolean
  bikes: number
  cars?: number
  buses?: number
  /** Metres from the middle of the road at which the kinds drive. */
  lanes?: Partial<Record<Kind, number>>
  /** Everybody goes the same way, on the whole width. */
  oneWay?: boolean
  /** Share of the usual speed. */
  pace?: number
}
export interface Track { points: Vec3[]; lengths: number[]; total: number; closed: boolean }
export interface Vehicle { kind: Kind; road: number; way: 1 | -1; along: number; aside: number; speed: number; rolled: number; lean: number; readonly wish: number; readonly lane: number; readonly paint: string; readonly seed: number; x: number; y: number; z: number; yaw: number; pitch: number }

const LENGTH: Record<Kind, number> = { bike: 1.9, car: 4.2, bus: 10 }, WIDTH: Record<Kind, number> = { bike: 0.8, car: 1.8, bus: 2.5 }
const PAINTS: Record<Kind, string[]> = { bike: ['#b3282d', '#1d2126', '#e4e2da', '#23406b', '#5e6a70', '#7a1d2a', '#d8d2c0', '#2f6d6a'], car: ['#d9dadb', '#22262b', '#8c1f24', '#aeb4b8', '#f0efe9', '#2c4a6e'], bus: ['#1f7a5a', '#c7402e'] }

/** Points along a curve that goes through the given ones. */
export const bend = (points: readonly Vec3[], step = 3, closed = false): Vec3[] => { const curve = new CatmullRomCurve3(points.map((at) => new Vector3(...at)), closed, 'centripetal'), count = Math.round(curve.getLength() / step); return curve.getSpacedPoints(count).map(({ x, y, z }): Vec3 => [x, y, z]) }

export function trackOf({ points, closed = false, round = false }: Road): Track {
  const all = round ? bend(points, 2.5, closed) : [...points, ...(closed ? [points[0]!] : [])], lengths = all.slice(1).map((to, i) => Math.hypot(to[0] - all[i]![0], to[2] - all[i]![2]))
  return { points: all, lengths, total: lengths.reduce((sum, long) => sum + long, 0), closed }
}

/** Where one is on a track, `aside` metres to the right of its middle as seen in its own direction. */
export function placeOn({ points, lengths, total }: Track, along: number, aside: number, out: { x: number; y: number; z: number; yaw: number; pitch: number }) {
  let left = ((along % total) + total) % total, i = 0
  while (i < lengths.length - 1 && left > lengths[i]!) left -= lengths[i++]!
  const a = points[i]!, b = points[i + 1]!, long = lengths[i]!, t = left / long, dx = (b[0] - a[0]) / long, dz = (b[2] - a[2]) / long
  out.x = a[0] + dx * left - dz * aside; out.y = a[1] + (b[1] - a[1]) * t; out.z = a[2] + dz * left + dx * aside
  out.yaw = Math.atan2(-dx, -dz); out.pitch = Math.atan2(b[1] - a[1], long)
}

export function createTraffic(roads: readonly Road[], share = 1): Vehicle[] {
  return roads.flatMap((road, r) => {
    const { total } = trackOf(road), { bikes, cars = 0, buses = 0, lanes = {}, oneWay = false, pace = 1 } = road, where = { bike: 3.4, car: 1.75, bus: 1.9, ...lanes }
    return ([['bus', buses], ['car', cars], ['bike', bikes]] as const).flatMap(([kind, most]) => { const count = Math.ceil(most * share); return range(count, (i): Vehicle => {
      const seed = i * 7 + kind.length * 31 + r * 101, way = oneWay || i % 2 ? 1 : -1, lane = oneWay ? (chance(seed + 2) * 2 - 1) * where[kind] : where[kind] + (kind === 'bike' ? (chance(seed + 2) - 0.5) * Math.min(1.1, where.bike * 0.4) : 0), wish = (kind === 'bike' ? 8 : kind === 'car' ? 9.5 : 7.5) * (0.85 + chance(seed + 1) * 0.3) * pace
      return { kind, road: r, way, along: ((i + 0.6 * chance(seed)) / count) * total, aside: lane, speed: wish * 0.8, rolled: 0, lean: 0, wish, lane, paint: PAINTS[kind][Math.floor(chance(seed + 3) * PAINTS[kind].length)]!, seed, x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }
    }) })
  })
}

/** Everyone keeps a distance to whoever is in front, slows down in bends, and stops for people on the road. */
export function stepTraffic(all: Vehicle[], tracks: readonly Track[], people: readonly { x: number; z: number; /** Velocity, for someone who drives. */ vx?: number; vz?: number }[], delta: number) {
  for (const vehicle of all) {
    const { kind, way, road } = vehicle, track = tracks[road]!, nose = LENGTH[kind] / 2
    let room = Infinity, slow = Infinity
    for (const other of all) {
      if (other === vehicle || other.road !== road || other.way !== way || Math.abs(other.aside - vehicle.aside) > (WIDTH[kind] + WIDTH[other.kind]) / 2 + 0.1) continue
      let ahead = (other.along - vehicle.along) * way
      if (ahead < 0) ahead += track.total
      const free = ahead - nose - LENGTH[other.kind] / 2
      if (ahead < track.total / 2 && free < room) { room = free; slow = other.speed }
    }
    const fx = -Math.sin(vehicle.yaw), fz = -Math.cos(vehicle.yaw)
    for (const { x, z, vx = 0, vz = 0 } of people) {
      const dx = x - vehicle.x, dz = z - vehicle.z, ahead = dx * fx + dz * fz
      if (Math.abs(dx * -fz + dz * fx) < WIDTH[kind] / 2 + 0.75 && ahead > -0.5 && ahead < 40 && ahead - nose < room + 1) { room = ahead - nose - 1; slow = Math.max(vx * fx + vz * fz, 0) }
    }
    const before = vehicle.yaw, wish = vehicle.wish * (1 - 0.45 * clamp(Math.abs(turnAhead(track, vehicle)) * 1.4, 0, 1))
    // As fast as one may go and still stop behind the one in front.
    const free = Math.max(room - 1.5, 0), target = Math.min(wish, room === Infinity ? Infinity : Math.min(slow, wish) + Math.sqrt(2 * 2.2 * free) * 0.8 - (free < 0.3 ? slow : 0))
    if (delta > 0) vehicle.speed = room < 0.3 ? 0 : clamp(target, Math.max(vehicle.speed - 9 * delta, 0), vehicle.speed + 2 * delta)
    vehicle.along += way * vehicle.speed * delta
    if (vehicle.along < 0) vehicle.along += track.total
    if (vehicle.along >= track.total) vehicle.along -= track.total
    vehicle.rolled += vehicle.speed * delta
    vehicle.aside = vehicle.lane + (kind === 'bike' ? Math.sin(vehicle.rolled * 0.045 + vehicle.seed) * Math.min(Math.abs(vehicle.lane) * 0.12, 0.35) : 0)
    placeOn(track, vehicle.along, vehicle.aside * way, vehicle)
    if (way < 0) { vehicle.yaw += Math.PI; vehicle.pitch = -vehicle.pitch }
    // It turns a little later than the road does, and a bike leans into it.
    const turn = Math.atan2(Math.sin(vehicle.yaw - before), Math.cos(vehicle.yaw - before)), eased = delta > 0 && Math.abs(turn) < 1.2 ? turn * easeShare(kind === 'bus' ? 2.5 : 5, delta) : turn
    vehicle.yaw = before + eased
    if (delta > 0 && kind === 'bike') vehicle.lean += (clamp((eased / delta) * vehicle.speed * 0.09, -0.45, 0.45) - vehicle.lean) * easeShare(5, delta)
  }
}
const now = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }
function turnAhead(track: Track, { along, way, yaw }: Vehicle) {
  if (!track.closed && (along + way * 7 > track.total || along + way * 7 < 0)) return 0
  placeOn(track, along + way * 7, 0, now)
  const next = now.yaw + (way < 0 ? Math.PI : 0) - yaw
  return Math.atan2(Math.sin(next), Math.cos(next))
}

/** The share of the traffic that is out at this hour. */
export const busyness = (hour: number) => (hour < 4.5 || hour > 23.5 ? 0.25 : hour < 6 ? 0.6 : 1)
export const isOut = ({ seed }: Vehicle, hour: number) => (seed * 0.317) % 1 < busyness(hour)
export { LENGTH, WIDTH }

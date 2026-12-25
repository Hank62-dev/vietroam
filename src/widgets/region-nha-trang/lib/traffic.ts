import { clamp, easeShare } from '@/shared/lib/math'

// Trần Phú street. People drive on the right: towards +x on the far side of the road, towards -x along the sea.

export type Kind = 'bike' | 'car' | 'bus'
export interface Vehicle {
  kind: Kind
  /** 1 drives towards +x. */
  way: 1 | -1
  x: number
  z: number
  speed: number
  /** Metres driven, for the wheels. */
  rolled: number
  /** Side to side lean of a bike, in radians. */
  lean: number
  /** Still to wait at the bus stop, in seconds. */
  waiting: number
  readonly wish: number
  readonly lane: number
  readonly paint: string
  readonly seed: number
}

export const LENGTH: Record<Kind, number> = { bike: 1.9, car: 4.2, bus: 10 }
const WIDTH: Record<Kind, number> = { bike: 0.8, car: 1.8, bus: 2.5 }
/** The road goes on from here to there; the traffic only exists around the player. */
export const ROAD = { from: -298, to: 378, z: 49 }, AROUND = 170
/** The bus towards -x waits here for a moment. */
export const BUS_STOP = { x: 58, z: 43.9, seconds: 9 }
const LANES: Record<Kind, number> = { bike: 3.5, car: 1.75, bus: 1.9 }

const BIKES = ['#b3282d', '#1d2126', '#e4e2da', '#23406b', '#5e6a70', '#7a1d2a', '#d8d2c0', '#2f6d6a'], CARS = ['#d9dadb', '#22262b', '#8c1f24', '#aeb4b8', '#f0efe9', '#2c4a6e'], BUSES = ['#1f7a5a', '#c7402e']
const chance = (i: number) => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s) }

export function createTraffic(bikes: number, cars: number, buses: number): Vehicle[] {
  const make = (kind: Kind, i: number, count: number, paints: string[]): Vehicle => {
    const seed = i * 7 + kind.length * 31, way = i % 2 ? 1 : -1
    return {
      kind, way, x: ((i + 0.5 * chance(seed)) / count) * AROUND * 2 - AROUND, z: 0, speed: 0, rolled: 0, lean: 0, waiting: 0, seed,
      wish: (kind === 'bike' ? 8 : kind === 'car' ? 9.5 : 7.5) * (0.85 + chance(seed + 1) * 0.3),
      lane: way * (LANES[kind] + (kind === 'bike' ? (chance(seed + 2) - 0.5) * 1.1 : 0)), paint: paints[Math.floor(chance(seed + 3) * paints.length)]!,
    }
  }
  const list = (kind: Kind, count: number, paints: string[]) => Array.from({ length: count }, (_, i) => make(kind, i, count, paints))
  const all = [...list('bus', buses, BUSES), ...list('car', cars, CARS), ...list('bike', bikes, BIKES)]
  for (const vehicle of all) { vehicle.z = ROAD.z + vehicle.lane; vehicle.speed = vehicle.wish }
  return all
}

export interface Walker { x: number; z: number; /** Metres per second towards +x, for someone who drives. */ along?: number }

/** Everyone keeps a distance to whoever is in front, and stops for people on the road. */
export function stepTraffic(all: Vehicle[], people: readonly Walker[], centre: number, delta: number) {
  if (delta <= 0) return
  for (const vehicle of all) {
    const { kind, way } = vehicle, nose = LENGTH[kind] / 2
    let room = Infinity, slow = Infinity
    for (const other of all) {
      if (other === vehicle || other.way !== way || Math.abs(other.z - vehicle.z) > (WIDTH[kind] + WIDTH[other.kind]) / 2 + 0.1) continue
      const ahead = (other.x - vehicle.x) * way
      if (ahead > 0 && ahead - nose - LENGTH[other.kind] / 2 < room) { room = ahead - nose - LENGTH[other.kind] / 2; slow = other.speed }
    }
    for (const { x, z, along = 0 } of people) {
      const ahead = (x - vehicle.x) * way
      if (Math.abs(z - vehicle.z) < WIDTH[kind] / 2 + 0.75 && ahead > -0.5 && ahead - nose < room + 1) { room = ahead - nose - 1; slow = Math.max(along * way, 0) }
    }
    if (kind === 'bus' && way < 0) {
      const left = (BUS_STOP.x - vehicle.x) * way
      if (vehicle.waiting > 0) {
        vehicle.waiting -= delta
        if (vehicle.waiting <= 0) vehicle.waiting = -14                  // and off, without stopping here again
        else { room = 0; slow = 0 }
      } else if (vehicle.waiting < 0) vehicle.waiting = Math.min(vehicle.waiting + delta, 0)
      else if (left > -0.5 && left + 1.5 < room) {
        room = left + 1.5; slow = 0
        if (left < 0.6 && vehicle.speed < 0.5) vehicle.waiting = BUS_STOP.seconds
      }
    }
    // As fast as one may go and still stop behind the one in front.
    const free = Math.max(room - 1.5, 0), target = Math.min(vehicle.wish, room === Infinity ? Infinity : Math.min(slow, vehicle.wish) + Math.sqrt(2 * 2.2 * free) * 0.8 - (free < 0.3 ? slow : 0))
    vehicle.speed = clamp(target, Math.max(vehicle.speed - 9 * delta, 0), vehicle.speed + 2 * delta)
    if (room < 0.3) vehicle.speed = 0

    const sway = kind === 'bike' ? Math.sin(vehicle.rolled * 0.045 + vehicle.seed) * 0.35 : 0, z = ROAD.z + vehicle.lane + sway, drift = (z - vehicle.z) * easeShare(1.2, delta) * Math.min(vehicle.speed / 3, 1)
    vehicle.z += drift
    vehicle.lean += (clamp((-drift / delta) * way * 0.12, -0.2, 0.2) - vehicle.lean) * easeShare(5, delta)
    vehicle.x += way * vehicle.speed * delta
    vehicle.rolled += vehicle.speed * delta

    // Whoever leaves the neighbourhood comes in again at its other end, if there is room.
    const off = vehicle.x - centre
    if (Math.abs(off) > AROUND + 6) {
      const x = centre - Math.sign(off) * AROUND
      if (all.every((other) => other === vehicle || other.way !== way || Math.abs(other.x - x) > (LENGTH[kind] + LENGTH[other.kind]) / 2 + 4)) { vehicle.x = x; vehicle.speed = Math.min(vehicle.speed, vehicle.wish * 0.9) }
    }
  }
}

/** The share of the traffic that is out at this hour. */
export const busyness = (hour: number) => (hour < 4.5 || hour > 23.5 ? 0.25 : hour < 6 ? 0.6 : 1)

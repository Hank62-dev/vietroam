import { Vector3, type Color } from 'three'
import { clamp, lerp } from '@/shared/lib/math'

export interface Daylight {
  /** How far the eye opens. The sky and the sun are computed in real proportions. */
  eye: number
  /** Strength of the moon. */
  moon: number
  day: number
  /** 1 when stars and lamps are out. */
  night: number
  /** Light of the whole sky on a white wall in the shade. */
  red: number; green: number; blue: number
}

type Look = [eye: number, moon: number, day: number, night: number, red: number, green: number, blue: number]
const NIGHT: Look = [2.6, 1.5, 0.13, 1, 0.075, 0.105, 0.17]

/** Only what cannot be computed from the height of the sun: how the eye gets used to the light. */
const KEYS: [hour: number, look: Look][] = [
  [4.4, NIGHT],
  [5.0, [1.6, 0.2, 0.25, 0.65, 0.15, 0.15, 0.22]],
  [5.5, [0.7, 0, 0.5, 0.12, 0.27, 0.23, 0.28]],
  [6.3, [0.34, 0, 0.8, 0, 0.32, 0.32, 0.38]],
  [7.6, [0.185, 0, 1, 0, 0.3, 0.36, 0.45]],
  [12, [0.165, 0, 1, 0, 0.29, 0.37, 0.48]],
  [15.6, [0.185, 0, 1, 0, 0.3, 0.36, 0.45]],
  [17.2, [0.36, 0, 0.82, 0, 0.33, 0.32, 0.37]],
  [18, [0.72, 0, 0.5, 0.15, 0.28, 0.22, 0.27]],
  [18.6, [1.6, 0.1, 0.24, 0.7, 0.15, 0.14, 0.21]],
  [19.4, NIGHT],
]

export const createDaylight = (): Daylight => ({ eye: 1, moon: 0, day: 1, night: 0, red: 0, green: 0, blue: 0 })

/** Blends between the hours without a jump, also over midnight. */
export function daylightAt(hour: number, out: Daylight): Daylight {
  let next = KEYS.findIndex(([at]) => at > hour)
  if (next < 0) next = 0
  const [until, to] = KEYS[next]!, [since, from] = KEYS[(next + KEYS.length - 1) % KEYS.length]!
  const share = clamp(((hour - since + 24) % 24) / ((until - since + 24) % 24), 0, 1), at = (i: number) => lerp(from[i]!, to[i]!, share)
  return Object.assign(out, { eye: at(0), moon: at(1), day: at(2), night: at(3), red: at(4), green: at(5), blue: at(6) })
}

/** Towards the moon, which is up while the sun is down. */
export function moonDirection(hour: number, out: Vector3): Vector3 {
  const angle = (0.1 + (0.8 * ((hour - 18 + 24) % 24)) / 11.8) * Math.PI
  return out.set(-0.5, Math.sin(angle), -Math.cos(angle)).normalize()
}

/** Pale blue, the way the eye sees moonlight. */
export const moonlight = (strength: number, out: Color) => out.setRGB(0.5 * strength, 0.63 * strength, strength)

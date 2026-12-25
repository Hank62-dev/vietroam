import { Vector3, type Color } from 'three'
import { clamp } from '@/shared/lib/math'

// Light that is scattered on its way through the air. The same numbers are used by shaders/sky-map.ts, which paints the sky.

/** Scattering and absorption per metre at sea level, for red, green and blue, and how fast the air gets thinner. */
export const AIR = { rayleigh: [5.802e-6, 13.558e-6, 33.1e-6], rayleighHeight: 8000, haze: 5.5e-6, hazeHeight: 1200, ozone: [0.65e-6, 1.881e-6, 0.085e-6], ozoneDepth: 15000 } as const

/** Sunrise and sunset in Nha Trang, which lies near the equator: they hardly change through the year. */
const SUNRISE = 5.4, SUNSET = 18.1

/** Towards the sun, also when it is below the horizon. It rises over the sea, which lies in the east. */
export function sunDirection(hour: number, out: Vector3): Vector3 {
  const day = SUNSET - SUNRISE, since = (hour - SUNRISE + 24) % 24, angle = since < day ? (since / day) * Math.PI : Math.PI * (1 + (since - day) / (24 - day))
  return out.set(-0.42, Math.sin(angle), -Math.cos(angle)).normalize()
}

/** How many times more air than straight up the light has to cross. */
const airMass = (up: number) => { const degrees = (Math.asin(clamp(up, 0, 1)) * 180) / Math.PI; return 1 / (Math.max(up, 0) + 0.50572 * (degrees + 6.07995) ** -1.6364) }

/** What is left of the sunlight at the ground: white at noon, red and weak at the horizon. */
export function sunlight({ y }: Vector3, out: Color): Color {
  const mass = airMass(y), left = ([0, 1, 2] as const).map((i) => Math.exp(-mass * (AIR.rayleigh[i] * AIR.rayleighHeight + AIR.haze * 1.11 * AIR.hazeHeight + AIR.ozone[i] * AIR.ozoneDepth)))
  // The disc sinks into the sea within two degrees.
  return out.setRGB(left[0]!, left[1]!, left[2]!).multiplyScalar(clamp((y + 0.012) / 0.045, 0, 1))
}

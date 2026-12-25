import { hammockBetween, type Hammock } from '@/entities/item'
import { PALMS } from './palms'
import { groundHeight, riverInside, shoreZ } from './terrain'
import { onVenue } from './venues'

/** Dry sand, where one may dig, chop driftwood and light a fire. */
export function onSand(x: number, z: number) {
  const inland = z - shoreZ(x)
  return inland > 2 && inland < 26 && riverInside(x, z) < -4 && !onVenue(x, z)
}

export const hammockAt = (x: number, z: number): Hammock | null => hammockBetween(PALMS.map(({ position }) => position), x, z, groundHeight, (a, b) => !onVenue(a, b))

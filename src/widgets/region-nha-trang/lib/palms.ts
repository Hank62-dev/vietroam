import { noise2 } from '@/shared/lib/noise'
import { onLotusSquare } from './lotus'
import { PARK_PALMS } from './park'
import { onVenue } from './venues'
import { groundHeight, shoreZ } from './terrain'

export interface PalmSpot { position: [number, number, number]; turn: number; scale: number }

/** Leans over the beach on the right of the title view. */
const FRAMING: PalmSpot = { position: [7, groundHeight(7, 10) - 0.15, 10], turn: 2.6, scale: 1.15 }

/** One palm that frames the title view, then two loose rows behind the beach, always in the same places. */
export function palmSpots(count: number): PalmSpot[] {
  const rows = Array.from({ length: count - 1 }, (_, i): PalmSpot => {
    const row = i % 2, r = (seed: number) => noise2(i * 7.31 + seed, seed * 3.7)
    const x = (i - count / 2) * 8 + (r(1) - 0.5) * 7
    const z = shoreZ(x) + 14 + row * 7 + r(2) * 3
    return { position: [x, groundHeight(x, z) - 0.15, z], turn: r(3) * Math.PI * 2, scale: 0.8 + r(4) * 0.45 }
  })
  return [FRAMING, ...rows.filter(({ position: [x, , z] }) => !onLotusSquare(x, z) && !onVenue(x, z))]
}

export const PALMS: PalmSpot[] = [...palmSpots(44), ...PARK_PALMS]

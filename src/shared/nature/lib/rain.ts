import { hoursUntil } from '@/shared/lib/hours'
import { clamp } from '@/shared/lib/math'

/** From when to when it rains, in hours of the day. Every day anew: a shower is soon over, as a day is only 24 minutes long. */
export type Shower = readonly [from: number, to: number]

/** Hours until a shower is at its strongest, and until everything is dry again. */
const SWELL = 0.16, DRY = 1.6

/** How hard it rains, 0 to 1. */
export const rainAt = (hour: number, showers: readonly Shower[]) => Math.max(0, ...showers.map(([from, to]) => {
  const long = hoursUntil(from, to), since = hoursUntil(from, hour)
  return since > long ? 0 : clamp(Math.min(since, long - since) / SWELL, 0, 1)
}))

/** How wet the ground is, 0 to 1. It dries slowly. */
export const wetAt = (hour: number, showers: readonly Shower[]) => Math.max(0, ...showers.map(([from, to]) => {
  const long = hoursUntil(from, to), since = hoursUntil(from, hour)
  return since <= long ? clamp(since / (SWELL * 2), 0, 1) : clamp(1 - (since - long) / DRY, 0, 1)
}))

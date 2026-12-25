import { hoursUntil, wrapHour } from '@/shared/lib/hours'
import { smoothstep } from '@/shared/lib/math'

/** A whole day passes in 24 minutes. */
const SECONDS_PER_HOUR = 60
/** Seconds it takes to watch the sky race to a chosen hour. */
const SKIP_SECONDS = 5

/** Changes every frame, so it is read inside useFrame and never rendered directly. */
export const dayClock = { hour: 6 }

let skip: { from: number; by: number; time: number } | null = null

export function setHour(hour: number) {
  skip = null
  dayClock.hour = wrapHour(hour)
}

/** Lets time race forward to the given hour. */
export function skipTo(hour: number) {
  skip = { from: dayClock.hour, by: hoursUntil(dayClock.hour, hour), time: 0 }
}

export function advanceDay(delta: number) {
  if (!skip) {
    dayClock.hour = wrapHour(dayClock.hour + delta / SECONDS_PER_HOUR)
    return
  }
  skip.time += delta
  dayClock.hour = wrapHour(skip.from + skip.by * smoothstep(0, SKIP_SECONDS, skip.time))
  if (skip.time >= SKIP_SECONDS) skip = null
}

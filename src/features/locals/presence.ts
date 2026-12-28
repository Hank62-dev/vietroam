import type { Camera } from 'three'
import { dayClock } from '@/entities/time-of-day'
import type { Vec3 } from '@/shared/lib/world'

/** So far away nobody notices whether somebody has just come. */
const UNNOTICED = 42

/** In front of the player's eyes nobody appears out of nowhere or dissolves: they wait until one looks away, unless the hours jump. */
export function createPresence() {
  let there: boolean | null = null, last = NaN
  return (wanted: boolean, camera: Camera, [x, , z]: Vec3): boolean => {
    const { hour } = dayClock, jumped = !(Math.abs(hour - last) < 0.25), { elements } = camera.matrixWorld
    last = hour
    if (wanted !== there) {
      const dx = x - elements[12]!, dz = z - elements[14]!, away = Math.hypot(dx, dz)
      if (there === null || jumped || away > UNNOTICED || -(dx * elements[8]! + dz * elements[10]!) < away * 0.2) there = wanted
    }
    return there!
  }
}

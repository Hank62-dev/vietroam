import type { Vec3 } from '@/shared/lib/world'

/** A place to sit down. */
export interface Seat {
  /** The floor below the middle of the seat. */
  position: Vec3
  /** Where someone who sits there looks. */
  yaw: number
  /** A chair at a table is taken from this side: 1 is the right hand of whoever sits. Without it, from the front. */
  side?: 1 | -1
  /** A hammock: one sits down first, and then lies back. */
  lie?: boolean
  /** What is served here. */
  mealId?: string
  /** Direction and distance of the camera. */
  view: { yaw: number; pitch: number; reach: number }
  /** Where the backpack goes, seen from the seat. */
  pack: Vec3
}

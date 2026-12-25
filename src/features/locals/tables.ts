import type { Seat } from '@/entities/player'
import type { Vec3 } from '@/shared/lib/world'

/** A steel table of a street kitchen with a plastic chair on both sides. */
export interface Table {
  at: Vec3
  /** The stall that serves the player here. */
  foodId?: string
  /** Where the camera stands when the player eats here. */
  view?: number
  /** Colour of the plastic chairs. */
  chairs: string
}

/** From the middle of the table to the middle of a chair. */
const CHAIR = 0.62
export const chairAt = ([x, y, z]: Vec3, side: 1 | -1): Vec3 => [x + side * CHAIR, y, z]

/** The chair of the player at each table that belongs to a stall. */
export const mealSeats = (tables: readonly Table[]): Seat[] => tables.flatMap(({ at, foodId, view }): Seat[] => (foodId ? [{ position: chairAt(at, -1), yaw: -Math.PI / 2, side: 1, mealId: foodId, view: { yaw: view ?? Math.PI + 0.35, pitch: 0.17, reach: 2.7 }, pack: [-0.6, 0, 0.42] }] : []))

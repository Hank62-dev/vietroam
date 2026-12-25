import type { Seat } from '@/entities/player'
import type { Vec3 } from '@/shared/lib/world'
import { BENCHES } from './layout'
import { TABLES } from './tables'
import { VENUE_SEATS } from './venues'

/** On a bench one looks at the sea, from a little behind and beside. The backpack gets a place on the bench. */
export const BENCH_SEATS: Seat[] = [...BENCHES.map((position): Seat => ({ position, yaw: 0, view: { yaw: 0.62, pitch: 0.16, reach: 3.4 }, pack: [0.6, 0.47, 0.17] })), ...VENUE_SEATS]

/** From the middle of the table to the middle of a chair. */
export const CHAIR = 0.62
export const chairAt = ([x, y, z]: Vec3, side: 1 | -1): Vec3 => [x + side * CHAIR, y, z]

/** The chair of the player at each table that belongs to a stall. */
export const MEAL_SEATS: Seat[] = TABLES.flatMap(({ at, foodId, view }): Seat[] => (foodId ? [{ position: chairAt(at, -1), yaw: -Math.PI / 2, side: 1, mealId: foodId, view: { yaw: view ?? Math.PI + 0.35, pitch: 0.17, reach: 2.7 }, pack: [-0.6, 0, 0.42] }] : []))

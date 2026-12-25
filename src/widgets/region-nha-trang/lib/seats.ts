import { mealSeats } from '@/features/locals'
import type { Seat } from '@/entities/player'
import { BENCHES } from './layout'
import { TABLES } from './tables'
import { VENUE_SEATS } from './venues'

/** On a bench one looks at the sea, from a little behind and beside. The backpack gets a place on the bench. */
export const BENCH_SEATS: Seat[] = [...BENCHES.map((position): Seat => ({ position, yaw: 0, view: { yaw: 0.62, pitch: 0.16, reach: 3.4 }, pack: [0.6, 0.47, 0.17] })), ...VENUE_SEATS]

export const MEAL_SEATS = mealSeats(TABLES)

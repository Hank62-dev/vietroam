import type { Seat } from '@/entities/player'
import { mealSeats } from '@/features/locals'
import { BENCHES } from './layout'
import { TABLES } from './tables'

export const BENCH_SEATS: Seat[] = BENCHES.map((position): Seat => ({ position, yaw: 0, view: { yaw: 0.55, pitch: 0.14, reach: 3.4 }, pack: [0.6, 0.47, 0.17] }))
export const MEAL_SEATS = mealSeats(TABLES)

import type { PointLight } from 'three'
import type { Vec3 } from '@/shared/lib/world'
import { GARDENS } from './gardens'
import { CAROUSEL, inPark, WHEEL_AT } from './park'
import { MANDAPA } from '../models/cham'
import { BAR, CAFE } from './venues'
import { ISLAND_PLAZA, TEMPLE_HILL, TOWN } from './terrain'

const PAPER = ['#ff8a3c', '#ff5a4a', '#ffc24d', '#f2744e']

const strings: [from: Vec3, to: Vec3, count: number][] = [
  [[15, TOWN + 3.2, 38.6], [30, TOWN + 3.2, 38.6], 8],
  [[78, TOWN + 3.7, 63], [124, TOWN + 3.7, 63], 20],
]

type Pool = { at: Vec3; power: number; reach: number; color: string; indoors?: boolean }
/** The player's fire. Far below as long as there is none. */
export const FIRE_POOL: Pool = { at: [0, -60, 0], power: 0, reach: 20, color: '#ff8f3f', indoors: true }

/** Places with real light, of which the nearest few shine. `indoors` also by day. */
export const POOLS: Pool[] = [
  ...GARDENS.map(({ at: [x, y, z], radius }): Pool => ({ at: [x, y + radius * 0.42, z + 1], power: 34 + radius * 3, reach: radius * 1.9, color: '#ffcf92' })),
  FIRE_POOL,
  { at: [22, 5, 38.5], power: 26, reach: 26, color: '#ffb765' }, { at: [91, 5.2, 63], power: 40, reach: 26, color: '#ffb765' }, { at: [112, 5.2, 63], power: 40, reach: 26, color: '#ffb765' },
  { at: [CAFE.at[0] + 4, TOWN + 2.7, CAFE.at[2]], power: 34, reach: 20, color: '#ffc078' }, { at: [CAFE.at[0] - 4.5, TOWN + 3.2, CAFE.at[2] - 1], power: 30, reach: 20, color: '#ffc078' },
  { at: [BAR.at[0], BAR.at[1] + 2.7, BAR.at[2] - 2.6], power: 34, reach: 20, color: '#ffb27a' }, { at: [BAR.at[0] - 7, BAR.at[1] + 2.6, BAR.at[2]], power: 30, reach: 18, color: '#ff5fb4' }, { at: [BAR.at[0] + 7, BAR.at[1] + 2.6, BAR.at[2]], power: 30, reach: 18, color: '#4fc4ff' }, { at: [BAR.at[0], BAR.at[1] + 2.6, BAR.at[2] + 24], power: 22, reach: 20, color: '#ffc078' },
  { at: [-60, TOWN + 5, 36], power: 60, reach: 30, color: '#fff0dc' }, { at: [230, TOWN + 9, 64], power: 60, reach: 32, color: '#ffe0b0' },
  { at: [TEMPLE_HILL.x - 3, TOWN + TEMPLE_HILL.height + 3.5, TEMPLE_HILL.z - 10], power: 90, reach: 42, color: '#ffb070' }, { at: [MANDAPA.x, TOWN + 4, MANDAPA.z - 5], power: 34, reach: 24, color: '#ffb070' },
  { at: [381, TOWN + 6.3, 72], power: 30, reach: 28, color: '#ffeccc', indoors: true }, { at: [399, TOWN + 6.3, 72], power: 30, reach: 28, color: '#ffeccc', indoors: true },
  { at: [387, TOWN + 3, 100.6], power: 42, reach: 16, color: '#49a9ff', indoors: true }, { at: [378.6, TOWN + 2.7, 106], power: 32, reach: 15, color: '#5cc0ff', indoors: true }, { at: [390, TOWN + 2.7, 114], power: 32, reach: 15, color: '#5cc0ff', indoors: true }, { at: [401.4, TOWN + 2.7, 106], power: 32, reach: 15, color: '#5cc0ff', indoors: true },
  { at: [ISLAND_PLAZA.x, ISLAND_PLAZA.y + 7, ISLAND_PLAZA.z - 6], power: 60, reach: 38, color: '#ffd9a0' }, { at: [ISLAND_PLAZA.x, ISLAND_PLAZA.y + 8, ISLAND_PLAZA.z - 31], power: 80, reach: 36, color: '#ffc98a' }, { at: [ISLAND_PLAZA.x + 92, ISLAND_PLAZA.y + 8, ISLAND_PLAZA.z - 7], power: 90, reach: 40, color: '#ffc0d0' }, { at: inPark(CAROUSEL.x, CAROUSEL.z + 9.5, 4.6), power: 90, reach: 34, color: '#ffc063' }, { at: inPark(CAROUSEL.x, CAROUSEL.z, 3.6), power: 60, reach: 22, color: '#ffc063' }, { at: inPark(WHEEL_AT.x, WHEEL_AT.z + 8, 7), power: 90, reach: 40, color: '#ff9fc4' }, { at: [ISLAND_PLAZA.x + 150, ISLAND_PLAZA.y + 6, ISLAND_PLAZA.z + 2], power: 70, reach: 38, color: '#7fd4ff' }, { at: [ISLAND_PLAZA.x, ISLAND_PLAZA.y + 9, ISLAND_PLAZA.z + 12], power: 50, reach: 30, color: '#ffe0b0' },
]

/** The few real lights, which wander to the pools around the player. */
export const poolLights: (PointLight | null)[] = []

/** Rows of paper lanterns on strings that sag in the middle. */
export const LANTERNS = strings.flatMap(([from, to, count]) => Array.from({ length: count }, (_, i) => {
  const share = i / (count - 1), sag = Math.sin(((share * count) / 5 % 1) * Math.PI) * 0.45
  return { position: [from[0] + (to[0] - from[0]) * share, from[1] - sag, from[2] + (to[2] - from[2]) * share] as Vec3, color: PAPER[i % PAPER.length]! }
}))

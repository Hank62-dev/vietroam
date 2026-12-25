import type { Vec3 } from '@/shared/lib/world'
import { MANDAPA } from '../models/cham'
import { ISLAND_PLAZA, TEMPLE_HILL, TOWN } from './terrain'

const PAPER = ['#ff8a3c', '#ff5a4a', '#ffc24d', '#f2744e']

const strings: [from: Vec3, to: Vec3, count: number][] = [
  [[15, TOWN + 3.2, 38.6], [30, TOWN + 3.2, 38.6], 8],
  [[78, TOWN + 3.7, 63], [124, TOWN + 3.7, 63], 20],
]

/** Places with real light, of which the nearest few shine. `indoors` also by day. */
export const POOLS: { at: Vec3; power: number; reach: number; color: string; indoors?: boolean }[] = [
  { at: [22, 5, 38.5], power: 26, reach: 26, color: '#ffb765' }, { at: [91, 5.2, 63], power: 40, reach: 26, color: '#ffb765' }, { at: [112, 5.2, 63], power: 40, reach: 26, color: '#ffb765' },
  { at: [-60, TOWN + 5, 26], power: 45, reach: 24, color: '#ffc2c8' }, { at: [230, TOWN + 9, 64], power: 60, reach: 32, color: '#ffe0b0' },
  { at: [TEMPLE_HILL.x - 3, TOWN + TEMPLE_HILL.height + 3.5, TEMPLE_HILL.z - 10], power: 90, reach: 42, color: '#ffb070' }, { at: [MANDAPA.x, TOWN + 4, MANDAPA.z - 5], power: 34, reach: 24, color: '#ffb070' },
  { at: [380, TOWN + 6.5, 77], power: 26, reach: 28, color: '#fff0d4', indoors: true }, { at: [401, TOWN + 6.5, 77], power: 26, reach: 28, color: '#fff0d4', indoors: true },
  { at: [ISLAND_PLAZA.x, ISLAND_PLAZA.y + 7, ISLAND_PLAZA.z - 6], power: 60, reach: 38, color: '#ffd9a0' }, { at: [ISLAND_PLAZA.x + 24, ISLAND_PLAZA.y + 8, ISLAND_PLAZA.z - 40], power: 80, reach: 36, color: '#ffb9d0' }, { at: [ISLAND_PLAZA.x, ISLAND_PLAZA.y + 9, ISLAND_PLAZA.z + 12], power: 50, reach: 30, color: '#ffe0b0' },
]

/** Rows of paper lanterns on strings that sag in the middle. */
export const LANTERNS = strings.flatMap(([from, to, count]) => Array.from({ length: count }, (_, i) => {
  const share = i / (count - 1), sag = Math.sin(((share * count) / 5 % 1) * Math.PI) * 0.45
  return { position: [from[0] + (to[0] - from[0]) * share, from[1] - sag, from[2] + (to[2] - from[2]) * share] as Vec3, color: PAPER[i % PAPER.length]! }
}))

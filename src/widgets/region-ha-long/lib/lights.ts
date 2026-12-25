import { FIRE_POOL } from '@/entities/item'
import type { Pool } from '@/features/daylight'
import { lanternString } from '@/shared/nature/lib/strings'
import { CAVE } from './cave'
import { JETTY, PAVILION, PIER, STALL, VILLAGE, WALK } from './layout'

const { x, y, z } = VILLAGE
export const LANTERNS = [...lanternString([x - 7.6, y + 2.7, z + 5.3], [x + 7.6, y + 2.7, z + 5.3], 10), ...lanternString([x - 7.9, y + 2.7, z - 5], [x - 7.9, y + 2.7, z + 5], 7)]

const inCave = (section: number, up: number, power: number, reach: number, color: string): Pool => { const { at } = CAVE[section]!; return { at: [at[0], at[1] + up, at[2]], power, reach, color, indoors: true } }
/** Places with real light, of which the nearest few shine. */
export const POOLS: Pool[] = [
  FIRE_POOL, { at: [x - 4, y + 2.4, z + 1.6], power: 30, reach: 20, color: '#ffb765' }, { at: [x + 4.6, y + 2.4, z + 1], power: 34, reach: 20, color: '#ffb765' }, { at: [x + 30, y + 3, z], power: 26, reach: 26, color: '#ffb765' }, { at: [x - 4, y + 3, z - 16], power: 26, reach: 24, color: '#ffb765' },
  { at: [PIER.x - 3.7, PIER.y + 3.2, PIER.to + 0.6], power: 30, reach: 24, color: '#ffd9a0' }, { at: [STALL[0], STALL[1] + 2.4, STALL[2] - 1.5], power: 24, reach: 20, color: '#ffc078' }, { at: [PAVILION[0], PAVILION[1] + 3, PAVILION[2]], power: 30, reach: 20, color: '#ffc98a' }, { at: [JETTY.x, WALK.y + 3, WALK.z + 1], power: 26, reach: 24, color: '#ffd9a0' },
  inCave(6, 3.4, 7, 14, '#ffd2a0'), inCave(18, 3.2, 7, 14, '#ffc890'), inCave(30, 5, 12, 22, '#ffcf9a'), inCave(44, 3.4, 7, 14, '#ffd2a0'), inCave(56, 6.5, 14, 26, '#ffcf9a'), inCave(78, 9, 22, 34, '#ffc78c'), inCave(88, 9, 20, 32, '#e8d8c4'), inCave(101, 4.4, 8, 16, '#ffd2a0'),
]

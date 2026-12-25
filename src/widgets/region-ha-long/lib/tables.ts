import type { Table } from '@/features/locals'
import { VILLAGE } from './layout'

const RED = '#c23a2c', BLUE = '#2d63a8', GREEN = '#2f7d55'
const at = (x: number, z: number): [number, number, number] => [VILLAGE.x + x, VILLAGE.y, VILLAGE.z + z]

/** Under the roof of the eating house. */
export const TABLES: Table[] = [
  { at: at(-5.2, 0.4), foodId: 'cha-muc', view: Math.PI + 0.5, chairs: BLUE }, { at: at(4.6, 0.6), foodId: 'bun-be-be', view: Math.PI + 0.5, chairs: RED },
  { at: at(-0.3, 0.5), chairs: GREEN }, { at: at(-5, 3.6), chairs: BLUE }, { at: at(0, 3.7), chairs: GREEN }, { at: at(4.8, 3.7), chairs: RED },
]

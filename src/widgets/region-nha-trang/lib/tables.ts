import type { Vec3 } from '@/shared/lib/world'
import { TOWN } from './terrain'

export interface Table {
  at: Vec3
  /** The stall that serves the player here. */
  foodId?: string
  /** Where the camera stands when the player eats here. */
  view?: number
  /** Colour of the plastic chairs. */
  chairs: string
}

const RED = '#c23a2c', BLUE = '#2d63a8', WHITE = '#e9e6dc', GREEN = '#2f7d55'

/** Steel tables with a plastic chair on both sides: along the sea, and in the lane of the night market. */
export const TABLES: Table[] = [
  { at: [17.2, TOWN, 36.3], foodId: 'bun-cha-ca', chairs: RED }, { at: [20.6, TOWN, 35.7], chairs: RED },
  { at: [25.6, TOWN, 36.3], foodId: 'nem-nuong', chairs: BLUE }, { at: [29, TOWN, 35.7], chairs: BLUE },
  { at: [82, TOWN, 63.6], foodId: 'banh-can', view: Math.PI * 0.72, chairs: GREEN },
  ...[89, 96, 103, 110, 117].map((x, i): Table => ({ at: [x, TOWN, 63.4], chairs: [WHITE, RED, BLUE, GREEN, WHITE][i]! })),
]

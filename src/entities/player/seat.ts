import type { Hours } from '@/shared/lib/hours'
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
  /** The folding stool out of An's own backpack. */
  stool?: true
  /** Hours in which somebody else sits here. */
  taken?: Hours
  /** What is served here. */
  mealId?: string
  /** Direction and distance of the camera. */
  view: { yaw: number; pitch: number; reach: number }
  /** Where the backpack goes, seen from the seat. */
  pack: Vec3
}

/** One stands this far in front of a seat before sitting down. */
export const FRONT = 0.62
const stool = (position: Vec3, yaw: number): Seat => ({ position, yaw, stool: true, view: { yaw: yaw + 0.55, pitch: 0.14, reach: 3.4 }, pack: [0.55, 0, 0.1] })
/** The stool put up behind whoever stands here and looks that way: sitting down takes no step. */
export const stoolBehind = ([x, y, z]: Readonly<Vec3>, yaw: number) => stool([x + Math.sin(yaw) * FRONT, y, z + Math.cos(yaw) * FRONT], yaw)
/** Next to a bench that somebody has already. */
export const besideBench = ({ position: [x, y, z], yaw }: Seat) => stool([x + Math.cos(yaw) * 1.4, y, z - Math.sin(yaw) * 1.4], yaw)

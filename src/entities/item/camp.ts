import { create } from 'zustand'
import type { Vec3 } from '@/shared/lib/world'

export interface Hammock { from: Vec3; to: Vec3; middle: Vec3; yaw: number }

/** What the player has set up on the beach. `since` is in seconds of the game's clock. */
interface Camp {
  fire: { at: Vec3; since: number } | null
  hole: { at: Vec3; since: number } | null
  /** The piece of driftwood that is being chopped, on its block. */
  log: { at: Vec3; yaw: number; since: number } | null
  hammock: Hammock | null
}
const EMPTY: Camp = { fire: null, hole: null, log: null, hammock: null }
export const useCamp = create<Camp>(() => EMPTY)
export const clearCamp = () => useCamp.setState(EMPTY)
/** A fire goes out after this long. */
export const FIRE_SECONDS = 300

/** The light of the player's fire. Far below as long as there is none. Every destination has it among its lights. */
export const FIRE_POOL = { at: [0, -60, 0] as Vec3, power: 0, reach: 20, color: '#ff8f3f', indoors: true }

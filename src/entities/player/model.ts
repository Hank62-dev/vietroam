import { Vector3 } from 'three'
import { create } from 'zustand'
import type { Vec3 } from '@/shared/lib/world'
import type { Seat } from './seat'

/** Where the player is right now. Changes every frame, so it is read inside useFrame and never rendered. */
export const playerView = {
  position: new Vector3(0, 0, 10),
  /** Last dry place, for the save. Null as long as the player is not in the world yet. */
  safe: null as Vec3 | null,
  grounded: true,
  /** Floor of the vehicle that carries the player, if any. Its owner keeps it up to date. */
  carrier: null as Vector3 | null,
  /** Where the player sits, or is about to sit down. Walking off ends it. */
  seat: null as Seat | null,
}

/** What the interface needs to know about the player. Changes rarely. */
export const usePlayerStore = create<{ present: boolean; rescued: boolean }>(() => ({ present: false, rescued: false }))

export interface Travel { position: Vec3; yaw: number; pitch?: number }
let travel: Travel | null = null

/** Asks for the player to be moved; the next frame of the game carries it out. */
export const requestTravel = (to: Travel) => { travel = to }
export const takeTravel = () => { const next = travel; travel = null; return next }

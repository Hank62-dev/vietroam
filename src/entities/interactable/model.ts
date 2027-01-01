import { create } from 'zustand'
import type { Vec3 } from '@/shared/lib/world'

export type Action =
  | { type: 'photo' }
  | { type: 'read'; landmarkId: string }
  | { type: 'talk'; npcId: string }
  | { type: 'taste'; foodId: string }
  | { type: 'rest'; seat: number }
  /** Helps somebody with something, at one of its places. */
  | { type: 'work'; taskId: string; step: number }
  | { type: 'board'; station: 0 | 1 }
  | { type: 'ride' }
  | { type: 'hammock' }
  /** Flies off with a paraglider, first in that direction. */
  | { type: 'glide'; yaw: number }
  /** Slides down a dune on a board, first in that direction. */
  | { type: 'sled'; yaw: number }
  | { type: 'fair'; ride: 'horse' | 'wheel' }
  /** Boards the sailing boat at one of its stops. */
  | { type: 'sail'; stop: number }
  /** Lets a paper lantern float away from there. */
  | { type: 'float'; at: readonly [x: number, z: number] }
  /** Strikes the gongs. */
  | { type: 'strike' }
  /** Takes some of each into the bag. */
  | { type: 'take'; itemIds: string[] }

export interface Interactable {
  id: string
  position: Vec3
  /** The player has to be this close, in metres. */
  radius: number
  prompt: string
  action: Action
}

/** The one thing the player can use right now. */
export const useTarget = create<{ target: Interactable | null }>(() => ({ target: null }))

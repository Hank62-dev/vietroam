import { create } from 'zustand'
import type { Vec3 } from '@/shared/lib/world'

export type Action =
  | { type: 'take-journal' }
  | { type: 'photo' }
  | { type: 'read'; landmarkId: string }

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

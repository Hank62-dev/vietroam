import type { SaveData } from '@/shared/config/save'
import type { Vec3 } from '@/shared/lib/world'

export interface Line {
  /** 'me' is the player. */
  from: 'them' | 'me'
  text: string
  /** Answers to pick from. What follows depends on the one chosen. */
  choices?: { text: string; then: Line[] }[]
}

export interface Npc {
  id: string
  name: string
  position: Vec3
  yaw: number
  outfit: { shirt: string; trousers: string; skin: string; hair: string; hat: 'non-la' | 'cap' | 'none' }
  /** What this person has to say right now. Someone without it is busy working. */
  lines?: (save: SaveData) => Line[]
}

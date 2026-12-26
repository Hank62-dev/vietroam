import type { Line } from '@/shared/config/line'
import type { Look } from '@/shared/config/look'
import type { SaveData } from '@/shared/config/save'
import type { Vec3 } from '@/shared/lib/world'

export type { Line }

export interface Npc {
  id: string
  name: string
  position: Vec3
  yaw: number
  look: Look
  /** What this person has to say right now. Someone without it is busy working. */
  lines?: (save: SaveData) => Line[]
}

import type { SaveData } from '@/shared/config/save'

export type QuestStep = 'find-journal' | 'meet-guide' | 'sketches' | 'return' | 'done'

/** What a destination asks of the player. */
export interface Quest { destinationId: string; guideId: string; sketchIds: string[] }

/** Where the player stands in the story. Worked out from what they have done, so that it can never disagree with it. */
export function questStep({ destinationId, guideId, sketchIds }: Quest, save: SaveData): QuestStep {
  if (!save.hasJournal) return 'find-journal'
  if (save.stampIds.includes(destinationId)) return 'done'
  if (!save.metNpcIds.includes(guideId)) return 'meet-guide'
  return sketchIds.every((id) => save.completedSketchIds.includes(id)) ? 'return' : 'sketches'
}

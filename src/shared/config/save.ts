import type { Vec3 } from '@/shared/lib/world'

/** Everything that is kept between visits, apart from photos. */
export interface SaveData {
  version: 3
  hasJournal: boolean
  discoveredLandmarkIds: string[]
  completedSketchIds: string[]
  metNpcIds: string[]
  tastedFoodIds: string[]
  /** Destinations whose story is finished. */
  stampIds: string[]
  /** Favours that are under way: one bit for each place that has been seen to. */
  tasks: Record<string, number>
  doneTaskIds: string[]
  /** Which parts of each destination have their colours back, one bit for each square. */
  painted: Record<string, string>
  /** How much of each destination that is, in percent of its land. */
  colours: Record<string, number>
  /** Destinations without a single spot of pencil left. */
  wonderIds: string[]
  /** Zones the player has set foot in, and may travel back to. */
  visitedSpotIds: string[]
  /** How many there are of the things that run out or are collected. */
  bag: Record<string, number>
  /** What the player wears. */
  outfit: string
  hour: number
  /** Last dry place the player stood on. */
  place: { destinationId: string; position: Vec3; yaw: number } | null
}

/** What a journey starts with. Everything else is always in the bag, or is found on the way. */
export const START_BAG: Readonly<Record<string, number>> = { 'banh-mi': 2, 'nuoc-suoi': 2, 'dua': 1 }

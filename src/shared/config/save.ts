import type { Vec3 } from '@/shared/lib/world'

/** Everything that is kept between visits, apart from photos. */
export interface SaveData {
  version: 2
  hasJournal: boolean
  discoveredLandmarkIds: string[]
  completedSketchIds: string[]
  metNpcIds: string[]
  tastedFoodIds: string[]
  /** Destinations whose story is finished. */
  stampIds: string[]
  /** Zones the player has set foot in, and may travel back to. */
  visitedSpotIds: string[]
  hour: number
  /** Last dry place the player stood on. */
  place: { destinationId: string; position: Vec3; yaw: number } | null
}

import type { Hours } from '@/shared/lib/hours'

export interface Food {
  id: string
  destinationId: string
  name: string
  description: string
  sources: string[]
  /** What the seller says when handing it over. */
  serving: string
  /** When the stall is open. Always, if left out. */
  hours?: Hours
}

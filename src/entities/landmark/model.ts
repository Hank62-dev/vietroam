import type { Vec3 } from '@/shared/lib/world'

/** What its board draws. Every number needs a source, as the text does. */
export type Figure =
  /** Drawn to scale next to something everybody knows the size of. `square` is how many metres one square of the paper stands for. */
  | { kind: 'scale'; shape: 'cham-tower' | 'whale' | 'island' | 'bridge' | 'pylon' | 'roosters' | 'turtle-tower'; metres: number; beside: 'person' | 'cham-tower'; square: number; caption: string }
  /** One little drawing for each, or for each thousand. */
  | { kind: 'count'; shape: 'petal' | 'jar' | 'islet' | 'chamber' | 'raft' | 'step' | 'stele' | 'storey'; count: number; caption: string }

export interface Landmark {
  id: string
  destinationId: string
  provinceId: string
  name: string
  description: string
  /** Every historical statement needs one. */
  sources: string[]
  figure?: Figure
  /** A year, or the stretch of time it was built in. */
  years?: { from: number; to?: number; label: string }
  /** Where the camera goes while the board is read. */
  view?: { from: Vec3; look: Vec3 }
  bounds: { center: Vec3; size: Vec3 }
}

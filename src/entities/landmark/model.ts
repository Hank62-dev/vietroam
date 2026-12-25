import type { Vec3 } from '@/shared/lib/world'

export interface Landmark {
  id: string
  destinationId: string
  provinceId: string
  name: string
  description: string
  /** Every historical statement needs one. */
  sources: string[]
  bounds: { center: Vec3; size: Vec3 }
}

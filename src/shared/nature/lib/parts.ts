import type { BufferGeometry } from 'three'
import { merge } from '@/shared/lib/mesh-kit'

/** Something built by people that the camera can skip when it is out of sight. */
export interface Part {
  id: string
  modern: boolean
  build: () => BufferGeometry
  /** Metres at which it can no longer be told apart. */
  reach: number
  /** What is left of it from there on. */
  buildFar?: () => BufferGeometry
}
export function part(id: string, modern: boolean, reach: number, build: () => BufferGeometry[], far?: () => BufferGeometry[]): Part {
  // Both the picture and the physics want it.
  let made: BufferGeometry | undefined
  return { id, modern, reach, build: () => (made ??= merge(build())), buildFar: far && (() => merge(far())) }
}

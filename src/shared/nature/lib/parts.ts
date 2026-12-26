import type { BufferGeometry } from 'three'
import { merge } from '@/shared/lib/mesh-kit'
import type { Block } from '@/shared/lib/world'
import { postsOf } from './posts'

/** Something built by people that the camera can skip when it is out of sight. */
export interface Part {
  id: string
  modern: boolean
  build: () => BufferGeometry
  /** The columns in it, to bump into. */
  posts: () => Block[]
  /** Metres at which it can no longer be told apart. */
  reach: number
  /** What is left of it from there on. */
  buildFar?: () => BufferGeometry
}
export function part(id: string, modern: boolean, reach: number, build: () => BufferGeometry[], far?: () => BufferGeometry[]): Part {
  // Both the picture and the physics want it.
  let made: BufferGeometry | undefined, posts: Block[] = []
  const make = () => { if (!made) { const pieces = build(); posts = postsOf(pieces); made = merge(pieces) } return made }
  return { id, modern, reach, build: make, posts: () => { make(); return posts }, buildFar: far && (() => merge(far())) }
}

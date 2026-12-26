import type { Surface } from './mesh-kit'

export type Vec3 = [number, number, number]

/** A simple solid: something to stand on or bump into, and unless `hidden` also something to see. Its position is the middle of its bottom face. */
export interface Block {
  shape: 'box' | 'cylinder'
  position: Vec3
  /** Width, height, depth. A cylinder uses its width as the diameter. */
  size: Vec3
  color: string
  surface?: Surface
  rotation?: Vec3
  /** False for things the player passes through or never reaches. */
  solid?: boolean
  /** Built after the 1980s, so it is missing from grandfather's drawings. */
  modern?: boolean
  /** Not drawn: an invisible wall, or the solid part of a detailed model. */
  hidden?: boolean
}

export interface Ground { positions: Float32Array; indices: Uint32Array }

/** The part that is made to be walked in. What lies beyond is there to be looked at. */
export interface Edge { x: readonly [from: number, to: number]; z: readonly [from: number, to: number] }

/** Everything the player can stand on or bump into. */
export interface WorldShape {
  grounds: Ground[]
  blocks: Block[]
  /** Streets and floors drawn a little above the ground. Nobody bumps into them; they only lift the feet. */
  paving?: Ground
  /** Those of them that reach out over a slope, as quays do. They carry people. */
  decks?: Ground
  edge?: Edge
}
export const beyond = (edge: Edge, x: number, z: number, margin = 0) => x < edge.x[0] + margin || x > edge.x[1] - margin || z < edge.z[0] + margin || z > edge.z[1] - margin

export interface Spot { id: string; name: string; position: Vec3; yaw: number }

/** What a destination sounds like at a place. */
export interface SoundMap {
  /** What is underfoot. */
  ground(x: number, y: number, z: number): 'sand' | 'grass' | 'hard' | 'water'
  /** How loud the waves are, 0 to 1. */
  sea(x: number, y: number, z: number): number
  /** How loud the music of a bar is, 0 to 1, by day and in the evening. */
  music?(x: number, y: number, z: number, night: boolean): number
  /** Behind walls. */
  inside(x: number, y: number, z: number): boolean
}

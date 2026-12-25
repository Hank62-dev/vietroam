export type Vec3 = [number, number, number]

/** A simple solid of the greybox. Its position is the middle of its bottom face. */
export interface Block {
  shape: 'box' | 'cylinder'
  position: Vec3
  /** Width, height, depth. A cylinder uses its width as the diameter. */
  size: Vec3
  color: string
  rotation?: Vec3
  /** False for things the player passes through or never reaches. */
  solid?: boolean
  /** Built after the 1980s, so it is missing from grandfather's drawings. */
  modern?: boolean
  /** An invisible wall. */
  hidden?: boolean
}

export interface Ground { positions: Float32Array; indices: Uint32Array }

/** Everything the player can stand on or bump into. */
export interface WorldShape { grounds: Ground[]; blocks: Block[] }

export interface Spot { id: string; name: string; position: Vec3; yaw: number }

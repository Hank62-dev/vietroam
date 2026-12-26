import type { Vec3 } from '@/shared/lib/world'

/** The player's own motorbike. It stays where it was left. Changes every frame while it is ridden. */
export interface Bike {
  /** On the ground between the wheels. Always the same array, so that others can follow it. */
  readonly position: Vec3
  /** How far the drawn road lies above the ground that carries the wheels. */
  lift: number
  yaw: number
  /** To the left. */
  lean: number
  /** Nose up. */
  pitch: number
  speed: number
  /** Metres driven, for the wheels. */
  rolled: number
  /** Seconds it has been pushing against something. */
  blocked: number
  paint: string
}

export const bike: Bike = { position: [0, -60, 0], lift: 0, yaw: 0, lean: 0, pitch: 0, speed: 0, rolled: 0, blocked: 0, paint: '#b3282d' }

export function parkBike(position: Readonly<Vec3>, yaw: number) {
  for (const i of [0, 1, 2] as const) bike.position[i] = position[i]
  bike.yaw = yaw
  bike.lean = bike.pitch = bike.speed = bike.blocked = 0
}

/** Where someone sits on it, from the ground between the wheels, and where the hands hold the bar, from there. */
export const SADDLE: Vec3 = [0, 0.31, 0.13]
export const HANDLEBAR = { left: [-0.31, 0.75, -0.36] as Vec3, right: [0.31, 0.75, -0.36] as Vec3 }

/** Something that moves and is in the way: its middle, and half its length along x and z. */
export interface Obstacle { x: number; z: number; halfX: number; halfZ: number }
/** The vehicles near the player. The street keeps this up to date. */
export const obstacles: Obstacle[] = []

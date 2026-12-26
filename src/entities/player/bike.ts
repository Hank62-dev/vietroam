import { Matrix4, type Vector3 } from 'three'
import { easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import { steering } from '@/shared/nature/lib/steering'
import { playerView } from './model'

/** The player's own motorbike. It stays where it was left. Changes every frame while it is ridden. */
export interface Bike {
  /** On the ground between the wheels. Always the same array, so that others can follow it. */
  readonly position: Vec3
  /** How far the drawn road lies above the ground that carries the wheels. */
  lift: number
  yaw: number
  /** To the left, and how fast that changes. */
  lean: number
  leaning: number
  /** What the hands ask of the bar and of the gas by now: they need a moment to follow the keys. */
  bar: number
  gas: number
  /** The angle of the front wheel, to the left. */
  steer: number
  /** The nose dives under the brake and rises with the gas. */
  nod: number
  /** 1 with a foot on the ground. */
  foot: number
  /** Nose up. */
  pitch: number
  speed: number
  /** Metres driven, for the wheels. */
  rolled: number
  /** Seconds it has been pushing against something. */
  blocked: number
  paint: string
}

export const bike: Bike = { position: [0, -60, 0], lift: 0, yaw: 0, lean: 0, leaning: 0, bar: 0, gas: 0, steer: 0, nod: 0, foot: 0, pitch: 0, speed: 0, rolled: 0, blocked: 0, paint: '#b3282d' }
/** On its side stand: it leans, and the front wheel falls to that side. */
export const STAND = { lean: 0.16, steer: 0.42 }

export function parkBike(position: Readonly<Vec3>, yaw: number) {
  for (const i of [0, 1, 2] as const) bike.position[i] = position[i]
  bike.yaw = yaw
  bike.lean = STAND.lean
  bike.steer = STAND.steer
  bike.lift = bike.pitch = 0
  haltBike()
}
/** The engine is off. */
export function haltBike() { bike.leaning = bike.bar = bike.gas = bike.nod = bike.foot = bike.speed = bike.blocked = 0 }
/** Nobody sits on it: it comes to rest on its stand. */
export function settleBike(lift: number, delta: number) {
  const share = easeShare(5, delta)
  bike.lean += (STAND.lean - bike.lean) * share
  bike.steer += (STAND.steer - bike.steer) * share
  bike.lift += (lift - bike.lift) * share
}

/** Where someone sits on it, from the ground between the wheels, and where the hands hold the bar, from there. */
export const SADDLE: Vec3 = [0, 0.31, 0.13]
export const HANDLEBAR = { left: [-0.31, 0.75, -0.36] as Vec3, right: [0.31, 0.75, -0.36] as Vec3 }

const front = new Matrix4()
/** Puts the hands where the grips are when the bar is turned. */
export function holdBar(angle: number, hands: { left: Vector3; right: Vector3 }) {
  steering(angle, front)
  for (const side of ['left', 'right'] as const) {
    const [x, y, z] = HANDLEBAR[side]
    hands[side].set(x + SADDLE[0], y + SADDLE[1], z + SADDLE[2]).applyMatrix4(front)
    hands[side].x -= SADDLE[0]; hands[side].y -= SADDLE[1]; hands[side].z -= SADDLE[2]
  }
}

/** Something that moves and is in the way: its middle, and half its length along x and z. */
export interface Obstacle { x: number; z: number; halfX: number; halfZ: number }
/** Somebody standing or walking, by the floor they are on. */
export interface Body { x: number; y: number; z: number }
/** The people near the player. Everyone who can be bumped into reports here, frame by frame. */
export const bodies: Body[] = []
/** Says that somebody is here, if the player is close enough for it to matter. */
export function reportBody(x: number, y: number, z: number) {
  const { position } = playerView
  if (Math.abs(position.x - x) < 3 && Math.abs(position.z - z) < 3) bodies.push({ x, y, z })
}
/** The vehicles near the player. The street keeps this up to date. */
export const obstacles: Obstacle[] = []

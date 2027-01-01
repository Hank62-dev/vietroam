import { Vector3 } from 'three'
import { create } from 'zustand'
import type { Vec3 } from '@/shared/lib/world'
import type { Seat } from './seat'

/** Something done on the spot with a thing in the hands. */
export interface Deed {
  act: 'snack' | 'dig' | 'chop' | 'light' | 'map' | 'plant' | 'gather' | 'pour' | 'pick' | 'hang' | 'beat' | 'fish'
  holding: string | null
  seconds: number
  spent: number
  onDone: () => void
  /** What the player turns to, and how far away from it they stand. */
  at?: { x: number; z: number; reach: number }
  /** Seconds since the last stroke, for what is done stroke by stroke. */
  beat?: number
  /** What somebody with a rod is at, and how tight the line is. */
  angling?: 'cast' | 'wait' | 'bite' | 'reel' | 'caught'
  strain?: number
}

/** How a passenger sits, when it is not simply standing in a cabin. */
export interface Perch {
  yaw: number
  act: 'look' | 'mount'
  /** Where the hands hold on, seen from the feet. */
  hands?: { left: Vector3; right: Vector3 }
  /** Height of the eyes above the feet, and the distance of the camera at first. */
  eye: number
  reach: number
}

/** Where the player is right now. Changes every frame, so it is read inside useFrame and never rendered. */
export const playerView = {
  position: new Vector3(0, 0, 10),
  /** Last dry place, for the save. Null as long as the player is not in the world yet. */
  safe: null as Vec3 | null,
  grounded: true,
  /** Where the body looks. */
  facing: 0,
  /** Floor of the vehicle that carries the player, if any. Its owner keeps it up to date. */
  carrier: null as Vector3 | null,
  perch: null as Perch | null,
  /** On the motorbike. */
  riding: false,
  /** In a round basket boat. */
  rowing: false,
  /** Hanging under a paraglider: which way it set off, how high above the ground it is, and how far it has flown. */
  gliding: null as { yaw: number; high: number; far: number } | null,
  /** Sliding down a dune: which way it set off, metres per second, and how far it has gone. */
  sledding: null as { yaw: number; speed: number; far: number } | null,
  deed: null as Deed | null,
  /** Carried in the arms while walking. */
  load: null as string | null,
  /** Runs faster until then, by the game's clock. */
  freshUntil: 0,
  /** In deep water: how much air is left, 1 to 0, and whether the head is under the surface. Null on land. */
  swim: null as { breath: number; under: boolean } | null,
  /** Where the player sits, or is about to sit down. Walking off ends it. */
  seat: null as Seat | null,
}

/** What the interface needs to know about the player. Changes rarely. */
export const usePlayerStore = create<{ present: boolean; rescued: boolean; riding: boolean; swimming: boolean; rowing: boolean; gliding: boolean; sledding: boolean; /** At the end of what one can walk to. */ edge: boolean }>(() => ({ present: false, rescued: false, riding: false, swimming: false, rowing: false, gliding: false, sledding: false, edge: false }))

/** The basket boat of the player: where it floats, or far below when it is not in use. */
/** How far the hammock has swung out, around the line between its knots, `high` metres above the ground. */
export const sway = { angle: 0, high: 1.75 }
export const coracle = { position: new Vector3(0, -60, 0), yaw: 0 }

export interface Travel { position: Vec3; yaw: number; pitch?: number }
let travel: Travel | null = null

/** Asks for the player to be moved; the next frame of the game carries it out. */
export const requestTravel = (to: Travel) => { travel = to }
export const takeTravel = () => { const next = travel; travel = null; return next }

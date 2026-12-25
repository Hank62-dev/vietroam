import { Vector3 } from 'three'
import { create } from 'zustand'
import type { Vec3 } from '@/shared/lib/world'

/** Where the player is right now. Changes every frame, so it is read inside useFrame and never rendered. */
export const playerView = { position: new Vector3(0, 0, 10) }

/** What the interface needs to know about the player. Changes rarely. */
export const usePlayerStore = create<{ rescued: boolean }>(() => ({ rescued: false }))

interface Travel { position: Vec3; yaw: number }
let travel: Travel | null = null

/** Asks for the player to be moved; the next frame of the game carries it out. */
export const requestTravel = (to: Travel) => { travel = to }
export const takeTravel = () => { const next = travel; travel = null; return next }

import { create } from 'zustand'
import { gameClock } from '@/shared/lib/game-clock'
import type { Hours } from '@/shared/lib/hours'

/** One that the player has let go, and when by the game's clock. */
export interface Launched { x: number; z: number; since: number }

/** Only worth it after dark. */
export const FLOAT_HOURS: Hours = [17.6, 23.5]
const KEEP = 12

export const useLaunched = create<{ launched: Launched[] }>(() => ({ launched: [] }))
export const launch = (x: number, z: number) => useLaunched.setState(({ launched }) => ({ launched: [...launched, { x, z, since: gameClock.elapsed }].slice(-KEEP) }))

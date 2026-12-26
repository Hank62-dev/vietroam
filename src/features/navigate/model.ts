import { create } from 'zustand'
import type { CharacterWorld } from '@/entities/physics'
import { findRoute, type Leg, type Turn } from '@/shared/lib/route'
import type { Vec3 } from '@/shared/lib/world'
import { linksOf, terrainOf, type Place } from './terrain'

/** Something one can be led to. */
export interface Goal {
  id: string
  name: string
  position: Vec3
  /** One has arrived this close, in metres. */
  radius: number
}

interface Way {
  goal: Goal | null
  /** The stretches on foot, null while they are being looked for. Empty if there is no way. */
  legs: Leg[] | null
  /** The stretch the player is on. */
  leg: number
  /** Metres on foot to the end of all stretches. */
  metres: number
  /** What comes next on the way, and in how many metres. */
  turn: Turn
  ahead: number
  arrived: boolean
  /** The player wants to find the way alone. */
  muted: boolean
}
const NOWHERE = { goal: null, legs: null, leg: 0, metres: 0, turn: 'straight', ahead: 0, arrived: false } satisfies Partial<Way>
export const useWay = create<Way>(() => ({ ...NOWHERE, muted: false }))

/** Leads somewhere from now on. */
export function leadTo(goal: Goal | null) {
  const { goal: before } = useWay.getState()
  if (before?.id !== goal?.id || (goal && before && Math.hypot(before.position[0] - goal.position[0], before.position[2] - goal.position[2]) > 0.5)) useWay.setState({ ...NOWHERE, goal })
}
export const muteWay = (muted: boolean) => useWay.setState({ muted })
export const endWay = () => useWay.setState({ ...NOWHERE, muted: false })

/** Milliseconds of every frame that may go into looking for the way. */
const SLICE = 7

/** Looks for the way a little in each frame. Null if there is none; undefined if nobody waits for it any more. */
export async function planWay(place: Place, world: CharacterWorld, from: Vec3, goal: Goal, signal: AbortSignal): Promise<Leg[] | null | undefined> {
  const search = findRoute(terrainOf(place, world), from, goal.position, goal.radius, linksOf(place))
  for (;;) {
    const until = performance.now() + SLICE
    while (performance.now() < until) { const step = search.next(); if (step.done) return signal.aborted ? undefined : step.value }
    await new Promise((resolve) => { setTimeout(resolve, 8) })
    if (signal.aborted) return undefined
  }
}

/** Minutes on foot, for people who walk and look around. */
export const minutesFor = (metres: number) => Math.max(1, Math.round(metres / 130))

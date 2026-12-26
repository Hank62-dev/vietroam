import { create } from 'zustand'
import { playerView } from '@/entities/player'
import { arrive, resumeWalk } from '@/entities/session'
import { useProgress } from '@/entities/progress'
import { startPlace } from './model'
import { region } from './region'

/** Whether the name of the game stands in the sky. */
export const useArrival = create(() => ({ titled: false, drained: false }))

const NEAR = 40

/** The player lands in the middle of the story: first a flight along the shore, meanwhile An reads the map and folds it. */
export function startArrival() {
  const { arrival, spots } = region(), [x, , z] = startPlace(useProgress.getState().save).position, [homeX, , homeZ] = spots[0]!.position
  // Whoever watches the story again far away from there goes on where they were.
  if (!arrival || Math.hypot(x - homeX, z - homeZ) > NEAR) return resumeWalk()
  arrive()
  playerView.deed = { act: 'map', holding: 'ban-do', seconds: arrival.seconds - 1.2, spent: 0, onDone: () => {} }
}

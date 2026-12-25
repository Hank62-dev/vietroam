import { create } from 'zustand'
import { playerView, requestTravel, type Travel } from '@/entities/player'

export type FairRide = 'horse' | 'wheel'

interface Fair {
  ride: FairRide | null
  /** Waiting for it to stop, sitting on it, or waiting to step down. */
  stage: 'coming' | 'riding' | 'leaving'
  /** On the wheel: metres above the ground, and seconds until the cabin is at the bottom again. */
  height: number
  seconds: number
}
const NOTHING: Fair = { ride: null, stage: 'coming', height: 0, seconds: 0 }
export const useFair = create<Fair>(() => NOTHING)

export const startFair = (ride: FairRide) => { playerView.seat = null; useFair.setState({ ...NOTHING, ride }) }
export const leaveFair = () => useFair.setState({ stage: 'leaving' })
/** Down on the ground again, at `to` when it is given. */
export function endFair(to?: Travel) {
  if (!useFair.getState().ride) return
  playerView.carrier = playerView.perch = null
  useFair.setState(NOTHING)
  if (to) requestTravel(to)
}

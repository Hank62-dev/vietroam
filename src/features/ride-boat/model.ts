import { create } from 'zustand'
import { playerView } from '@/entities/player'

interface Ride {
  /** Waiting at a berth, under way with the player on board, or at a berth where the player may get off. */
  stage: 'waiting' | 'sailing' | 'moored'
  /** The stop where the boat lies, or the one it is on its way to. */
  stop: number
  /** Metres to go, or seconds until it goes on. */
  left: number
  /** The player wants to get off. */
  leaving: boolean
  /** The stop where the player has just come on board. */
  from: number | null
}
const WAITING: Ride = { stage: 'waiting', stop: 0, left: 0, leaving: false, from: null }
export const useBoat = create<Ride>(() => WAITING)

/** Sails from one stop to the next. */
export const boardBoat = (from: number, stops: number) => { playerView.seat = null; useBoat.setState({ stage: 'sailing', stop: (from + 1) % stops, left: 0, leaving: false, from }) }
export const leaveBoat = () => useBoat.setState({ leaving: true })
/** Whether the player is on board. */
export const aboardBoat = () => useBoat.getState().stage !== 'waiting'

export function endBoat() {
  if (aboardBoat()) playerView.carrier = playerView.perch = null
  useBoat.setState(WAITING)
}

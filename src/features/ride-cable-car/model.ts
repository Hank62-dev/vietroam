import { create } from 'zustand'
import type { Station } from '@/entities/cable-car'
import { playerView, requestTravel } from '@/entities/player'
import type { Spot } from '@/shared/lib/world'

interface Ride {
  /** Station where the player waits for the next cabin. */
  waitingAt: Station | null
  /** Cabin the player sits in. */
  cabin: number | null
  /** The station that cabin is standing in right now. */
  docked: Station | null
  /** The station ahead, and seconds until it is reached. */
  next: Station
  seconds: number
}

const NOWHERE: Ride = { waitingAt: null, cabin: null, docked: null, next: 1, seconds: 0 }

export const useRide = create<Ride>(() => NOWHERE)

export const waitForCabin = (station: Station) => useRide.setState({ waitingAt: station })

export function getOff(platform: Spot) {
  endRide()
  requestTravel(platform)
}

export function endRide() {
  playerView.carrier = null
  useRide.setState(NOWHERE)
}

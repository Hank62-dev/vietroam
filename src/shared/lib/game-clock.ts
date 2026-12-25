/** A longer gap means the tab was hidden or the page stalled: the game must not jump ahead by that much. */
export const MAX_STEP = 0.1

export interface GameClock {
  /** Seconds of game time. Does not move while paused. */
  readonly elapsed: number
  /** Seconds the last frame moved the game forward. */
  readonly delta: number
  readonly paused: boolean
  advance(realDelta: number): void
  setPaused(paused: boolean): void
}

export function createGameClock(): GameClock {
  let elapsed = 0, delta = 0, paused = false
  return {
    get elapsed() { return elapsed },
    get delta() { return delta },
    get paused() { return paused },
    advance(realDelta) {
      delta = paused ? 0 : Math.min(Math.max(realDelta, 0), MAX_STEP)
      elapsed += delta
    },
    setPaused(next) { paused = next },
  }
}

/** The one clock everything in the world runs on. Only the free camera uses real time. */
export const gameClock = createGameClock()

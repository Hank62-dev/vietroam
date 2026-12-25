// Fewer pixels when frames come late, a few more now and then while they come on time.
const LATE = 1 / 50, FINE = 1 / 57                                  // average seconds per frame
const LEAST = 0.5, STEP = 0.1
const WARM_UP = 2, SETTLE = 0.8, CALM = 4                           // seconds
const HOPELESS = 0.95, GIVE_UP = 30
/** A single frame this many times longer than usual is a hiccup, such as saving a photo, and says nothing about the graphics card. */
const HICCUP = 2.5
/** This many endless frames in a row are not a hidden tab any more. */
const STALLS = 6

export interface Governor {
  readonly scale: number
  /** Fewer pixels are not enough: the scene itself is too much for this machine. */
  readonly struggling: boolean
  /** Returns the new share of the full resolution when it should change, otherwise null. */
  frame(delta: number): number | null
}

export function createGovernor(): Governor {
  let scale = 1, average = 1 / 60, rest = WARM_UP, calm = 0, patience = CALM
  let sinceRaise = Infinity, slowBefore = 0, uselessDrops = 0, beforeDrops = 1, longBefore = false, struggling = false, stalls = 0

  const change = (to: number) => {
    scale = Math.round(to * 10) / 10
    rest = SETTLE
    calm = 0
    return scale
  }

  return {
    get scale() { return scale },
    get struggling() { return struggling },
    frame(delta) {
      if (delta > 0.25) {                                           // the tab was hidden
        if (++stalls >= STALLS) struggling = true
        return null
      }
      stalls = 0
      const long = delta > average * HICCUP, alone = long && !longBefore
      longBefore = long
      if (alone) return null
      average += (delta - average) * 0.08
      sinceRaise += delta
      if ((rest -= delta) > 0) return null

      if (average > LATE) {
        // When fewer pixels do not help, the screen itself is slow or the processor is busy: blurring the picture is pointless.
        if (slowBefore) uselessDrops = average > slowBefore * HOPELESS ? uselessDrops + 1 : 0
        if (uselessDrops >= 2) {
          uselessDrops = slowBefore = 0
          struggling = true
          change(beforeDrops)
          rest = GIVE_UP
          return scale
        }
        if (scale <= LEAST) {
          struggling = true
          return null
        }
        if (!uselessDrops) beforeDrops = slowBefore ? beforeDrops : scale
        if (sinceRaise < 3) patience = Math.min(patience * 2, 60)  // it was too soon for more
        slowBefore = average
        return change(Math.max(LEAST, scale - STEP))
      }
      slowBefore = uselessDrops = 0
      if (average < FINE && scale < 1 && (calm += delta) > patience) {
        sinceRaise = 0
        return change(Math.min(1, scale + STEP))
      }
      return null
    },
  }
}

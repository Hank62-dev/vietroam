/** Five notes to the octave, as in many folk tunes: re, mi, sol, la, si. */
const SCALE = [0, 2, 5, 7, 9]
const TONIC = 62
/** Steps of the scale the tune moves in, a bit more than two octaves. */
export const RANGE = { low: -3, high: 8 }

export interface Note { note: number; /** Seconds from the start of the phrase. */ at: number; strong: boolean; bend: number }

export const pitchOf = (step: number) => TONIC + 12 * Math.floor(step / 5) + SCALE[((step % 5) + 5) % 5]!

const RHYTHMS = [[1, 1, 2], [1, 0.5, 0.5, 2], [1.5, 0.5, 1, 2], [0.5, 0.5, 1, 1, 2], [2, 1, 1, 1.5, 0.5, 3]]
const LEAPS = [-2, -1, -1, 1, 1, 2]

/** One breath of a tune that wanders and comes home. `beat` is its pace in seconds. */
export function composePhrase(random: () => number, beat: number): Note[] {
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!, rhythm = pick(RHYTHMS), notes: Note[] = []
  let step = pick([0, 2, 3, 5, 7]), at = 0
  for (const [i, long] of rhythm.entries()) {
    const last = i === rhythm.length - 1
    if (last) step = [0, 3, 5].reduce((best, home) => (Math.abs(home - step) < Math.abs(best - step) ? home : best))
    notes.push({ note: pitchOf(step), at, strong: i === 0 || last, bend: long >= 1 && random() < 0.35 ? 2 : 0 })
    at += long * beat
    step = Math.min(Math.max(step + pick(LEAPS), RANGE.low), RANGE.high)
  }
  return notes
}

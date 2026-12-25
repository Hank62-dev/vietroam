import { pluck, whenAudible, type Desk } from '@/shared/lib/sound'

const BEAT = 0.42
/** Broken chords of a guitar: G, E minor, C, D, eight strings to the bar. */
const CHORDS = [[43, 50, 55, 59, 62, 59, 55, 50], [40, 47, 52, 55, 59, 55, 52, 47], [48, 52, 55, 60, 64, 60, 55, 52], [50, 57, 62, 66, 69, 66, 62, 57]]
/** The tune above it: bar, beat, note. It comes in with the second round. */
const TUNE = [[4, 0, 74], [4, 3, 71], [4, 5, 69], [5, 0, 67], [5, 4, 64], [6, 0, 67], [6, 3, 69], [6, 5, 71], [7, 0, 69], [8, 0, 74], [8, 3, 76], [8, 5, 74], [9, 0, 71], [9, 4, 67], [10, 0, 69], [10, 3, 71], [10, 6, 74], [11, 0, 69], [11, 4, 66], [12, 0, 67]] as const
const BARS = 16

let stop: (() => void) | null = null

/** A guitar for the opening of the story. Goes on from the loft to the beach, until somebody stops it. */
export function startTheme() {
  if (stop) return
  const silence = whenAudible((desk: Desk) => {
    const out = desk.context.createGain(), body = desk.context.createBiquadFilter(), began = desk.context.currentTime + 0.6
    // The wooden body takes the edge off the strings.
    body.type = 'lowpass'
    body.frequency.value = 2600
    out.connect(body).connect(desk.music)
    let step = 0
    const timer = setInterval(() => {
      if (desk.context.state !== 'running') return
      // A little ahead of time, so that a busy frame cannot make it stumble.
      while (began + step * BEAT < desk.context.currentTime + 0.5) {
        const bar = Math.floor(step / 8) % BARS, beat = step % 8, after = Math.max(began + step * BEAT - desk.context.currentTime, 0) + Math.random() * 0.012, fade = Math.min(0.45 + step * 0.02, 1)
        pluck(desk, out, CHORDS[bar % 4]![beat]!, after, (beat === 0 ? 0.5 : 0.24 + 0.05 * Math.random()) * fade)
        for (const [b, at, note] of TUNE) if (b === bar && at === beat) pluck(desk, out, note, after, 0.36)
        step++
      }
    }, 120)
    return () => {
      clearInterval(timer)
      out.gain.setTargetAtTime(0, desk.context.currentTime, 0.9)
      setTimeout(() => out.disconnect(), 5000)
    }
  })
  stop = () => { silence(); stop = null }
}
export const stopTheme = () => stop?.()

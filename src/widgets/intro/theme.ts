import { whenAudible } from '@/shared/lib/sound'
import { playBeat, SEA_AT } from './score'
import { BEAT, SHOTS } from './shots'

/** Eighth note on which every shot begins. */
const STARTS = SHOTS.map((_, i) => SHOTS.slice(0, i).reduce((sum, { beats }) => sum + beats, 0))
const BOOK = SHOTS.findIndex(({ id }) => id === 'book')

let stop: (() => void) | null = null
let next = 0
/** When the next note is due, on the clock of the sound card. */
let due = 0
let now = () => 0
/** Goes round here until the film goes on. */
let round: readonly [number, number] | null = null

/** The music belongs to a shot. Where somebody has gone ahead, it jumps there with the next beat. */
export function follow(shot: number) {
  const wanted = STARTS[shot] ?? SEA_AT
  round = shot === BOOK ? [wanted, wanted + SHOTS[shot]!.beats] : null
  if (!stop || Math.abs(next - wanted) <= 2) return
  next = wanted
  due = Math.max(now() + 0.05, due - BEAT)
}

/** Music for the opening of the story. Goes on from the loft to the beach, until somebody stops it. */
export function startTheme() {
  if (stop) return
  next = 0
  const silence = whenAudible((desk) => {
    const { context } = desk, out = context.createGain(), body = context.createBiquadFilter()
    // The room takes the edge off everything.
    body.type = 'lowpass'
    body.frequency.value = 7200
    out.connect(body).connect(desk.music)
    now = () => context.currentTime
    due = context.currentTime + 0.15
    const timer = setInterval(() => {
      if (context.state !== 'running') return
      if (due < context.currentTime) due = context.currentTime + 0.05
      // A little ahead of time, so that a busy frame cannot make it stumble.
      while (due < context.currentTime + 0.35) {
        next = playBeat(desk, out, next, Math.max(due - context.currentTime, 0), BEAT)
        if (round && next >= round[1]) next = round[0]
        due += BEAT
      }
    }, 100)
    return () => {
      clearInterval(timer)
      out.gain.setTargetAtTime(0, context.currentTime, 1.1)
      setTimeout(() => out.disconnect(), 6000)
    }
  })
  stop = () => { silence(); stop = null }
}
export const stopTheme = () => stop?.()

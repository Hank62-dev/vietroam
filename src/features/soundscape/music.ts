import { pluck, type Desk } from '@/shared/lib/sound'
import { composePhrase } from './tune'

/** Plays phrase after phrase with long rests, slower and lower at night. Returns a function that stops. */
export function playMusic(desk: Desk, isNight: () => boolean) {
  let timer: ReturnType<typeof setTimeout>, answer = false
  const phrase = () => {
    const night = isNight(), beat = night ? 0.78 : 0.6, notes = composePhrase(Math.random, beat)
    if (desk.context.state === 'running') {
      for (const { note, at, strong, bend } of notes) {
        pluck(desk, desk.music, note - (night ? 12 : 0), at + 0.05 + Math.random() * 0.02, strong ? 0.4 : 0.27, bend)
        if (strong) pluck(desk, desk.music, note - (night ? 12 : 24), at + 0.03, 0.2)
      }
    }
    // Two phrases belong together, then there is time to hear the sea.
    answer = !answer
    timer = setTimeout(phrase, (notes.at(-1)!.at + (answer ? 2.2 : 6 + Math.random() * 7)) * 1000)
  }
  timer = setTimeout(phrase, 2500)
  return () => clearTimeout(timer)
}

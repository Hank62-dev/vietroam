import type { Line } from '@/entities/npc'

/** What is said after an answer: the answer itself, what follows from it, and then the rest of the conversation. */
export function answer(script: readonly Line[], at: number, picked: number): Line[] {
  const { text, then } = script[at]!.choices![picked]!
  return [{ from: 'me', text }, ...then, ...script.slice(at + 1)]
}

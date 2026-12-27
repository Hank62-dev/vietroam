import type { Line } from '@/entities/npc'

/** What is said after an answer: the answer itself, what follows from it, and then the rest of the conversation. */
export function answer(script: readonly Line[], at: number, picked: number): Line[] {
  const { text, then } = script[at]!.choices![picked]!
  return [{ from: 'me', text }, ...then, ...script.slice(at + 1)]
}

/** Milliseconds for which An's own words stay before the other one replies. An answer that was just picked has been read already. */
export const spokenFor = (text: string, picked: boolean) => (picked ? Math.min(700 + text.length * 16, 1900) : Math.min(900 + text.length * 45, 4500))

import type { Line } from '@/entities/npc'

/** What is said after an answer: the answer itself, what follows from it, and then the rest of the conversation. */
export function answer(script: readonly Line[], at: number, picked: number): Line[] {
  const { text, then } = script[at]!.choices![picked]!
  return [{ from: 'me', text }, ...then, ...script.slice(at + 1)]
}

/** Milliseconds for which An's own words stay before the other one replies. An answer that was just picked has been read already. */
export const spokenFor = (text: string, picked: boolean) => (picked ? Math.min(700 + text.length * 16, 1900) : Math.min(900 + text.length * 45, 4500))

export const LETTERS = 'ABCDEFGH'
/** Which answer a key picks: A is the first one. Goes by the letter on the key, and by its place where a Vietnamese typing tool has already taken the letter. */
export function pickedBy({ key, code }: Pick<KeyboardEvent, 'key' | 'code'>, count: number): number | null {
  const letter = /^[a-z]$/i.test(key) ? key.toUpperCase() : /^Key[A-Z]$/.test(code) ? code.slice(3) : '', at = letter ? LETTERS.indexOf(letter) : -1
  return at >= 0 && at < count ? at : null
}

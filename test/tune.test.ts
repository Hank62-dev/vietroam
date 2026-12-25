import { expect, it } from 'vitest'
import { composePhrase, pitchOf, RANGE } from '@/features/soundscape/tune'

/** Repeatable numbers between 0 and 1. */
const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const phrases = Array.from({ length: 200 }, (_, i) => composePhrase(dice(i * 104729 + 12345), 0.6))

it('stays on the five notes and inside its range', () => {
  const allowed = new Set(Array.from({ length: RANGE.high - RANGE.low + 1 }, (_, i) => pitchOf(RANGE.low + i)))
  for (const { note } of phrases.flat()) expect(allowed).toContain(note)
})
it('goes up in time, and ends on a note that sounds like coming home', () => {
  for (const phrase of phrases) {
    expect(phrase.map(({ at }) => at)).toEqual([...phrase].map(({ at }) => at).sort((a, b) => a - b))
    expect([pitchOf(0), pitchOf(3), pitchOf(5)]).toContain(phrase.at(-1)!.note)
  }
})
it('does not play the same thing all the time', () => expect(new Set(phrases.map((phrase) => phrase.map(({ note }) => note).join())).size).toBeGreaterThan(80))

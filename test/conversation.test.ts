import { describe, expect, it } from 'vitest'
import type { Line } from '@/entities/npc'
import { answer } from '@/features/converse'
import { spokenFor } from '@/features/converse/script'
import { pickedBy } from '@/shared/lib/letters'

const them = (text: string): Line => ({ from: 'them', text })
const ask: Line = { from: 'me', text: '...', choices: [{ text: 'Yes', then: [them('Good')] }, { text: 'No', then: [] }] }

describe('an answer', () => {
  it('is said first, and the conversation goes on after what follows from it', () => {
    const said = [them('Hello'), ask, them('Go to the bridge'), them('Come back')]
    expect(answer(said, 1, 0).map(({ text }) => text)).toEqual(['Yes', 'Good', 'Go to the bridge', 'Come back'])
    expect(answer(said, 1, 1).map(({ text }) => text)).toEqual(['No', 'Go to the bridge', 'Come back'])
  })
  it('ends the conversation when nothing comes after the question', () => expect(answer([ask], 0, 1).map(({ text }) => text)).toEqual(['No']))
})

it('gives time to read what An says, and less for an answer just picked', () => {
  const said = 'Dạ, sổ của ông nội con. Trang Phú Quốc ông để trắng hết.'
  expect(spokenFor(said, true)).toBeGreaterThan(1000)
  expect(spokenFor(said, true)).toBeLessThan(2000)
  expect(spokenFor(said, false)).toBeGreaterThan(3000)
  expect(spokenFor(said.repeat(20), false)).toBeLessThan(5000)
})

describe('a key', () => {
  it('picks the answer with its letter', () => {
    expect(pickedBy({ key: 'a', code: 'KeyA' }, 2)).toBe(0)
    expect(pickedBy({ key: 'B', code: 'KeyB' }, 2)).toBe(1)
    // A typing tool for Vietnamese may keep the letter to itself.
    expect(pickedBy({ key: 'Process', code: 'KeyD' }, 4)).toBe(3)
  })
  it('does nothing when there is no such answer', () => {
    for (const [key, code] of [['c', 'KeyC'], ['Enter', 'Enter'], ['1', 'Digit1'], [' ', 'Space']] as const) expect(pickedBy({ key, code }, 2)).toBeNull()
    expect(pickedBy({ key: 'a', code: 'KeyA' }, 0)).toBeNull()
  })
})

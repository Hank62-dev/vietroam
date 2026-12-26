import { describe, expect, it } from 'vitest'
import type { Line } from '@/entities/npc'
import { answer } from '@/features/converse'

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

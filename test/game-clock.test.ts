import { describe, expect, it } from 'vitest'
import { createGameClock, MAX_STEP } from '@/shared/lib/game-clock'

describe('game clock', () => {
  it('adds up the time of each frame', () => {
    const clock = createGameClock()
    clock.advance(0.016)
    clock.advance(0.02)
    expect(clock.elapsed).toBeCloseTo(0.036)
    expect(clock.delta).toBe(0.02)
  })

  it('does not jump ahead after the tab was hidden', () => {
    const clock = createGameClock()
    clock.advance(60)
    expect(clock.elapsed).toBe(MAX_STEP)
  })

  it('never runs backwards', () => {
    const clock = createGameClock()
    clock.advance(-1)
    expect(clock.elapsed).toBe(0)
  })

  it('stands still while paused and carries on afterwards', () => {
    const clock = createGameClock()
    clock.advance(0.05)
    clock.setPaused(true)
    clock.advance(0.05)
    expect([clock.elapsed, clock.delta]).toEqual([0.05, 0])
    clock.setPaused(false)
    clock.advance(0.05)
    expect(clock.elapsed).toBeCloseTo(0.1)
  })
})

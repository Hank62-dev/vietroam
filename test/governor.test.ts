import { describe, expect, it } from 'vitest'
import { createGovernor } from '@/features/adapt-resolution/governor'

/** Plays frames whose length depends on the current scale. */
function play(governor: ReturnType<typeof createGovernor>, seconds: number, cost: (scale: number) => number) {
  for (let time = 0; time < seconds;) { const delta = cost(governor.scale); governor.frame(delta); time += delta }
}

describe('resolution governor', () => {
  it('leaves a fast machine alone', () => {
    const governor = createGovernor()
    play(governor, 20, () => 1 / 60)
    expect(governor.scale).toBe(1)
  })

  it('lowers the resolution until frames come on time', () => {
    const governor = createGovernor()
    play(governor, 15, (scale) => Math.max(1 / 60, 0.034 * scale * scale))
    expect(governor.scale).toBeGreaterThanOrEqual(0.5)
    expect(governor.scale).toBeLessThanOrEqual(0.8)
  })

  it('comes back when the load is gone', () => {
    const governor = createGovernor()
    play(governor, 10, () => 0.03)
    play(governor, 120, () => 1 / 60)
    expect(governor.scale).toBe(1)
  })

  it('keeps the picture sharp when fewer pixels do not help', () => {
    const governor = createGovernor()
    play(governor, 12, () => 1 / 30)
    expect(governor.scale).toBe(1)
  })

  it('keeps the picture sharp through single long frames', () => {
    const governor = createGovernor()
    for (let i = 0; i < 1800; i++) governor.frame(i % 30 === 0 ? 0.15 : 1 / 60)
    expect(governor.scale).toBe(1)
  })

  it('ignores the gap after the tab was hidden', () => {
    const governor = createGovernor()
    play(governor, 3, () => 1 / 60)
    for (let i = 0; i < 5; i++) governor.frame(40)
    expect(governor.scale).toBe(1)
  })

  it('reports a machine that cannot keep up at any resolution', () => {
    const fine = createGovernor(), slow = createGovernor(), helpless = createGovernor(), stalled = createGovernor()
    play(fine, 15, (scale) => Math.max(1 / 60, 0.034 * scale * scale))
    play(slow, 30, () => 0.05)
    play(helpless, 30, (scale) => 0.03 + 0.05 * scale)
    play(stalled, 6, () => 0.6)
    expect([fine, slow, helpless, stalled].map(({ struggling }) => struggling)).toEqual([false, true, true, true])
  })

  it('does not mistake a hidden tab for a slow machine', () => {
    const governor = createGovernor()
    for (let i = 0; i < 20; i++) { governor.frame(30); play(governor, 1, () => 1 / 60) }
    expect(governor.struggling).toBe(false)
  })
})

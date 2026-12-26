import { describe, expect, it } from 'vitest'
import { createCover } from '@/entities/paint'

const EDGE = { x: [-200, 200], z: [-100, 300] } as const, everywhere = () => true
const settle = (cover: ReturnType<typeof createCover>) => { for (let i = 0; i < 2000 && cover.step(0.1); i++); }

describe('the colours of a place', () => {
  it('run out from where something was done, and no farther', () => {
    const cover = createCover(EDGE)
    expect(cover.share(everywhere)).toBe(0)
    cover.paint(0, 100, 60)
    settle(cover)
    expect(cover.share((x, z) => Math.hypot(x, z - 100) < 35)).toBe(1)
    expect(cover.share((x, z) => Math.hypot(x, z - 100) > 70)).toBe(0)
  })
  it('take their time', () => {
    const cover = createCover(EDGE), near = (x: number, z: number) => Math.hypot(x, z - 100) < 45
    cover.paint(0, 100, 80)
    cover.step(0.1)
    expect(cover.share(near)).toBeLessThan(0.2)
    settle(cover)
    expect(cover.share(near)).toBe(1)
  })
  it('are still there after a visit elsewhere', () => {
    const before = createCover(EDGE), after = createCover(EDGE)
    before.paint(-80, 40, 70, 70)
    before.step(0)
    after.recall(before.keep())
    expect(after.share(everywhere)).toBeCloseTo(before.share(everywhere), 1)
    expect(after.keep()).toBe(before.keep())
  })
  it('survive a damaged save', () => {
    const cover = createCover(EDGE)
    for (const kept of ['', 'x', '%%%', 'AAAA']) cover.recall(kept)
    expect(cover.share(everywhere)).toBe(0)
  })
})

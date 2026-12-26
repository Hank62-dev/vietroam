import { describe, expect, it } from 'vitest'
import { fixturesOf, ROOM, sidestep } from '@/widgets/journey/kit/sidestep'

const somebody = (side: number) => ({ side, room: ROOM })
describe('Two people on one path', () => {
  it('keeps to its line while nobody is in the way', () => { expect(sidestep(0.6, [], 1.2)).toBe(0.6); expect(sidestep(0.6, [somebody(-0.4)], 1.2)).toBe(0.6) })
  it('passes on the nearer side', () => { expect(sidestep(0.2, [somebody(0.4)], 1.2)).toBeCloseTo(-0.38); expect(sidestep(0.2, [somebody(0)], 1.2)).toBeCloseTo(0.78) })
  it('never leaves the way, and finds no way where there is no room', () => { expect(sidestep(0.9, [somebody(0.7)], 1.2)).toBeCloseTo(-0.08); expect(sidestep(0.3, [somebody(0.1)], 0.6)).toBeNull() })
  it('does not dodge one person by walking into the next', () => expect(sidestep(0.3, [somebody(0.4), somebody(-0.6)], 1.4)).toBeCloseTo(1.18))
})
describe('What stands beside a way', () => {
  it('is found on its side, in the direction one walks', () => {
    // East, then somebody 0.5 m to the south of the line, which is on the right.
    const [one, ...more] = fixturesOf([[0, 0, 0], [10, 0, 0]], 1, [[4, 0, 0.5], [4, 6, 0.5], [4, 0, 5]], [])
    expect(more).toEqual([]); expect(one!.side).toBeCloseTo(0.5); expect((one!.from + one!.to) / 2).toBeCloseTo(4)
  })
  it('knows how a bench is turned', () => {
    const bench = (turn: number) => fixturesOf([[0, 0, 0], [0, 0, -10]], 1, [], [{ shape: 'box', position: [0.6, 0, -5], size: [1.8, 0.46, 0.5], color: '#000', rotation: [0, turn, 0] }])[0]!
    expect(bench(0).side).toBeCloseTo(0.6); expect(bench(0).room).toBeCloseTo(1.24); expect(bench(Math.PI / 2).room).toBeCloseTo(0.59)
  })
})

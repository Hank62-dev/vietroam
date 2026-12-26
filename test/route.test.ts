import { describe, expect, it } from 'vitest'
import { findRoute, lengthOf, nextTurn, pointAhead, progressOn, type Link, type Terrain } from '@/shared/lib/route'
import type { Vec3 } from '@/shared/lib/world'

/** A flat field with a wall across it that has one gap, and water beyond z = -60 up to an island at z = -90. */
const field = (gap: number | null, water = Infinity): Terrain => ({
  floor: (x, _, z) => (Math.abs(x) > 60 || z > 20 || z < -120 ? null : 0),
  passable: (a, b) => (a[2] > -10) === (b[2] > -10) || (gap !== null && Math.abs((a[0] + b[0]) / 2 - gap) < 2),
  effort: (_x, _y, z) => (z < -60 && z > -90 ? water : 1),
})
const run = (terrain: Terrain, from: Vec3, to: Vec3, links: Link[] = []) => { const search = findRoute(terrain, from, to, 1.5, links); let step = search.next(); while (!step.done) step = search.next(); return step.value }

describe('findRoute', () => {
  it('goes straight where nothing is in the way', () => {
    const legs = run(field(0), [0, 0, 0], [0, 0, 15])!
    expect(legs).toHaveLength(1)
    expect(lengthOf(legs[0]!.points)).toBeLessThan(16)
  })
  it('goes round a wall, through the gap', () => {
    const [leg] = run(field(30), [0, 0, 0], [0, 0, -20])!
    expect(leg!.points.some(([x]) => Math.abs(x - 30) < 5)).toBe(true)
    expect(lengthOf(leg!.points)).toBeLessThan(80)
  })
  it('says so when there is no way', () => expect(run(field(null), [0, 0, 0], [0, 0, -20])).toBeNull())
  it('takes the boat to an island', () => {
    const boat: Link = { id: 'boat', name: 'Đảo', from: [20, 0, -55], to: [20, 0, -95] }, legs = run(field(0), [0, 0, 0], [0, 0, -100], [boat])!
    expect(legs).toHaveLength(2)
    expect(legs[0]!.then).toBe(boat)
    expect(legs[1]!.points.at(-1)).toEqual([0, 0, -100])
  })
})

describe('along the way', () => {
  const way: Vec3[] = [[0, 0, 0], [0, 0, -20], [30, 0, -20]]
  it('knows what is left', () => {
    const where = progressOn(way, 1, -10)
    expect(where.left).toBeCloseTo(40)
    expect(where.strayed).toBeCloseTo(1)
  })
  it('looks ahead round the corner', () => expect(pointAhead(way, progressOn(way, 0, -10), 15)!.at).toEqual([5, 0, -20]))
  it('announces the bend', () => {
    const { turn, metres } = nextTurn(way, progressOn(way, 0, 0), 0)
    expect(turn).toBe('right')
    expect(metres).toBeGreaterThan(15)
    expect(metres).toBeLessThan(23)
  })
  it('sends somebody back who walks the wrong way', () => expect(nextTurn(way, progressOn(way, 0, -5), Math.PI).turn).toBe('back'))
})

import { describe, expect, it } from 'vitest'
import { daily, flyers } from '@/features/locals'
import { isWithin } from '@/shared/lib/hours'
import { bird, kite } from '@/shared/nature/models/birds'

const at = (hour: number) => daily([10, 2, -5], 40, 0.6).filter(({ hours }) => isWithin(hour, hours!))

describe('the hours of a square', () => {
  it('belongs to other people at dawn, at noon and in the evening', () => {
    expect(at(6).map(({ act }) => act)).toEqual(['stretch', 'stretch', 'stretch'])
    expect(at(12).map(({ act }) => act)).toEqual(['crouch', 'crouch'])
    expect(at(19)).toHaveLength(4)
    expect(at(9)).toHaveLength(0)
    expect(at(23)).toHaveLength(0)
  })
  it('lets those who exercise look the same way, with room for their arms', () => {
    const group = at(6)
    expect(new Set(group.map(({ yaw }) => yaw)).size).toBe(1)
    for (const a of group) for (const b of group) if (a !== b) expect(Math.hypot(a.at[0] - b.at[0], a.at[2] - b.at[2])).toBeGreaterThan(1.4)
  })
  it('has somebody at the end of every string', () => {
    const spots = [{ at: [1, 2, 3], wind: 0.2 }, { at: [4, 2, 3], wind: -0.2 }] as const
    expect(flyers(spots.map(({ at: [x, y, z], wind }) => ({ at: [x, y, z], wind })), 5).map((who) => [who.at, who.act])).toEqual([[[1, 2, 3], 'kite'], [[4, 2, 3], 'kite']])
  })
})

describe('things in the sky', () => {
  it('are small enough to draw by the dozen, and whole', () => {
    for (const shape of [bird('egret'), bird('raptor'), bird('swift'), kite(['#ff0000', '#ffffff', '#000000'])]) {
      const { array, count } = shape.getAttribute('position')
      expect(count).toBeLessThan(400)
      expect([...array].every(Number.isFinite)).toBe(true)
      expect(shape.getAttribute('beat').count).toBe(count)
    }
  })
})

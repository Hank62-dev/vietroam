import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { rainAt, wetAt, type Shower } from '@/shared/nature/lib/rain'

const NOON: readonly Shower[] = [[12, 13.5]], NIGHT: readonly Shower[] = [[23, 1]]

describe('rain', () => {
  it('begins softly, pours, and stops', () => {
    expect(rainAt(11.9, NOON)).toBe(0)
    expect(rainAt(12.05, NOON)).toBeGreaterThan(0)
    expect(rainAt(12.05, NOON)).toBeLessThan(1)
    expect(rainAt(12.8, NOON)).toBe(1)
    expect(rainAt(13.6, NOON)).toBe(0)
  })
  it('leaves the streets wet for a while', () => {
    expect(wetAt(12.8, NOON)).toBe(1)
    expect(wetAt(14, NOON)).toBeGreaterThan(0.4)
    expect(wetAt(16, NOON)).toBe(0)
  })
  it('may last past midnight', () => { expect(rainAt(0, NIGHT)).toBe(1); expect(rainAt(12, NIGHT)).toBe(0) })
  it('never falls where nobody asked for it', () => { expect(rainAt(12, [])).toBe(0); expect(wetAt(12, [])).toBe(0) })
  it('changes no light by a jump', () => {
    for (let hour = 0; hour < 24; hour += 0.01) for (const of of [rainAt, wetAt]) expect(Math.abs(of(hour + 0.01, NOON) - of(hour, NOON))).toBeLessThan(0.08)
  })
  it('falls in towns whose plan says so', () => {
    const wet = readdirSync('src/widgets/journey').filter((town) => { try { return readFileSync(`src/widgets/journey/${town}/plan.ts`, 'utf8').includes('showers:') } catch { return false } })
    expect(wet).toHaveLength(6)
  })
})

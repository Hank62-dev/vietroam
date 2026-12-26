import { expect, it } from 'vitest'
import { flown } from '@/pages/play/flight'

it('flies in without a jump and never turns back', () => {
  expect(flown(0)).toBe(0)
  expect(flown(1)).toBeCloseTo(1)
  const steps = Array.from({ length: 1000 }, (_, i) => flown((i + 1) / 1000) - flown(i / 1000))
  expect(Math.min(...steps)).toBeGreaterThanOrEqual(0)
  expect(Math.max(...steps)).toBeLessThan(0.002)
})

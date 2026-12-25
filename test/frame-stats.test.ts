import { expect, it } from 'vitest'
import { createFrameMeter } from '@/shared/lib/frame-stats'

it('reports once per window, with the slowest frame, then starts over', () => {
  const measure = createFrameMeter(0.5)
  expect(measure(0.1)).toBeNull()
  expect(measure(0.3)).toBeNull()
  expect(measure(0.1)).toEqual({ fps: 6, worstMs: 300 })
  expect(measure(0.25)).toBeNull()
  expect(measure(0.25)).toEqual({ fps: 4, worstMs: 250 })
})

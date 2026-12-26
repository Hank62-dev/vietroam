import { describe, expect, it } from 'vitest'
import { sidestep } from '@/widgets/journey/kit/sidestep'

describe('Two people on one path', () => {
  it('keeps to its line while nobody is in the way', () => { expect(sidestep(0.6, 0.6, 5, 1.2)).toBe(0.6); expect(sidestep(0.6, -0.4, 1, 1.2)).toBe(0.6); expect(sidestep(0.6, 0.6, -1, 1.2)).toBe(0.6) })
  it('passes on the nearer side', () => { expect(sidestep(0.2, 0.4, 2, 1.2)).toBeCloseTo(-0.38); expect(sidestep(0.2, 0, 2, 1.2)).toBeCloseTo(0.78) })
  it('never leaves the way, and waits where there is no room', () => { expect(sidestep(0.9, 0.7, 2, 1.2)).toBeCloseTo(-0.08); expect(sidestep(0.3, 0.1, 2, 0.6)).toBeNull() })
})

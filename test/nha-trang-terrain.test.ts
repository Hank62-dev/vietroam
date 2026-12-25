import { describe, expect, it } from 'vitest'
import { palmSpots } from '@/widgets/region-nha-trang/lib/palms'
import { groundHeight, shoreZ } from '@/widgets/region-nha-trang/lib/terrain'

describe('Nha Trang beach', () => {
  it('is under water on the sea side of the shoreline and dry on the other', () => {
    for (let x = -150; x <= 400; x += 25) {
      expect(groundHeight(x, shoreZ(x) - 5)).toBeLessThan(0)
      expect(groundHeight(x, shoreZ(x) + 5)).toBeGreaterThan(0)
    }
  })

  it('has a river between the town and the temple', () => expect(groundHeight(-210, 60)).toBeLessThan(-1))

  it('has every palm rooted in dry sand, in the same place each time', () => {
    const spots = palmSpots(44)
    expect(palmSpots(44)).toEqual(spots)
    for (const { position: [, y] } of spots) expect(y).toBeGreaterThan(0.5)
  })
})

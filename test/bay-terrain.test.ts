import { describe, expect, it } from 'vitest'
import { palmSpots } from '@/widgets/region-nha-trang/lib/palms'
import { sandHeight, shoreZ } from '@/widgets/region-nha-trang/lib/terrain'

describe('beach', () => {
  it('is under water on the sea side of the shoreline and dry on the other', () => {
    for (let x = -300; x <= 300; x += 25) {
      expect(sandHeight(x, shoreZ(x) - 5)).toBeLessThan(0)
      expect(sandHeight(x, shoreZ(x) + 5)).toBeGreaterThan(0)
    }
  })

  it('has every palm rooted in dry sand, in the same place each time', () => {
    const spots = palmSpots(34)
    expect(palmSpots(34)).toEqual(spots)
    for (const { position: [, y] } of spots) expect(y).toBeGreaterThan(0.5)
  })
})

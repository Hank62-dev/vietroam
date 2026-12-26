import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics } from '@/entities/physics'
import { pavedShape as haLong } from '@/widgets/region-ha-long/lib/paved'
import { pavedShape as nhaTrang } from '@/widgets/region-nha-trang/lib/paved'

beforeAll(loadPhysics)

describe('feet on paving that lies above the ground', () => {
  it('stand on the squares of Nha Trang, and not in them', () => {
    const world = createCharacterWorld(nhaTrang)
    expect(world.lift([224, 4, -846.6])).toBeCloseTo(0.11, 1)
    expect(world.lift([-318.5, 12.75, 75.9])).toBeGreaterThan(0.1)
    expect(world.lift([399.1, 4, -888.5])).toBeGreaterThan(0.1)
  })
  it('are not lifted from the sand', () => expect(createCharacterWorld(nhaTrang).lift([0, 2.7, 20])).toBe(0))
  it('find paving in Hạ Long too', () => expect(haLong.paving.indices.length).toBeGreaterThan(0))
})

import { beforeAll, describe, it } from 'vitest'
import { loadPhysics, worldOf } from '@/entities/physics'
import { expectWays, goalsOf } from './way-there'
import { haLongData } from '@/widgets/region-ha-long/lib/region'
import { pavedShape as haLongShape } from '@/widgets/region-ha-long/lib/paved'
import { nhaTrangData } from '@/widgets/region-nha-trang/lib/region'
import { pavedShape as nhaTrangShape } from '@/widgets/region-nha-trang/lib/paved'

beforeAll(() => loadPhysics())
describe.each([{ ...nhaTrangData, shape: nhaTrangShape }, { ...haLongData, shape: haLongShape }])('the map of $name', (region) => {
  it('shows the way to everything', () => expectWays(region, worldOf(region.shape), region.spots[0]!.position, goalsOf(region)), 60_000)
})

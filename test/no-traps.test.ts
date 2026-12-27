import { expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics } from '@/entities/physics'
import type { Spot, WorldShape } from '@/shared/lib/world'
import type { PlacePlan } from '@/widgets/journey/kit/plan'
import { shapeOf } from '@/widgets/journey/kit/region'
import { SPOTS as HA_LONG } from '@/widgets/region-ha-long/lib/layout'
import { pavedShape as haLong } from '@/widgets/region-ha-long/lib/paved'
import { SPOTS as NHA_TRANG } from '@/widgets/region-nha-trang/lib/layout'
import { pavedShape as nhaTrang } from '@/widgets/region-nha-trang/lib/paved'
import { trapsIn } from './traps'

type Place = [WorldShape, readonly Spot[]]
const plans = import.meta.glob<{ PLAN: PlacePlan }>('/src/widgets/journey/*/plan.ts'), KIT = '/src/widgets/journey/kit/plan.ts'
const PLACES: [string, () => Promise<Place>][] = [
  ['nha-trang', async () => [nhaTrang, NHA_TRANG]], ['ha-long', async () => [haLong, HA_LONG]],
  ...Object.entries(plans).filter(([path]) => path !== KIT).map(([path, load]): [string, () => Promise<Place>] => [path.split('/')[4]!, async () => { const { PLAN } = await load(); return [shapeOf(PLAN.stage), PLAN.spots] }]),
]
/** Seconds to look around in each place: `SEARCH=60 npx vitest run no-traps` looks further. */
const SECONDS = Number(process.env.SEARCH ?? 2.5)

it.each(PLACES)('nobody gets stuck for good in %s', async (_, load) => {
  await loadPhysics()
  const [shape, spots] = await load()
  expect(trapsIn(createCharacterWorld(shape), spots.map(({ position }) => position), SECONDS * 1000).traps).toEqual([])
}, 300_000)

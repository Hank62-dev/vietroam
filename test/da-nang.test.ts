import { expect, it } from 'vitest'
import { breathAt } from '@/widgets/journey/da-nang/DragonShow'
import { DECK, TERRACE } from '@/widgets/journey/da-nang/land'
import { PLAN } from '@/widgets/journey/da-nang/plan'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['down to the boat and back up', [-36, 2.5, 69], [[-36, 66], [-36, 60], [-36, 68]], 2.2],
  ['up the stairs and over the bridge to the other bank', [11, 2.5, 76], [[11, 74], [11, 62.6], [8.1, 62.6], [8.1, 20], [8.1, -20.8], [11, -21], [11, -34]], 2.2],
  ['from the bridge down the ramp to the beach', [-8, DECK + 0.3, -40], [[-8, -60], [-8, -84], [-8, -118], [-20, -128], [-20, -140]]],
  ['through the cave from the masons to the sea', [87, 2.5, -53], [[86, -58], [82.4, -70], [81.6, -84], [86.4, -97], [87, -106]], 2.2],
  ['through the gate up to the pagoda', [112, 2.5, -40], [[112, -46], [122, -54.5], [126, -57.5], [136.5, -67], [140, -73], [141, -80]], TERRACE.y + 0.6],
])

it('lets the dragon breathe in the evening only, fire first and then water', () => {
  expect(breathAt(12, 1)).toEqual({ fire: 0, water: 0 })
  expect(breathAt(21, 1)).toEqual({ fire: 1, water: 0 })
  expect(breathAt(21, 18)).toEqual({ fire: 0, water: 1 })
})

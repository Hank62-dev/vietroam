import { PLAN } from '@/widgets/journey/hue/plan'
import { HILL } from '@/widgets/journey/hue/land'
import { TOP } from '@/widgets/journey/hue/layout'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['down to the boat and back up', [4, 2.3, 47], [[0, 46], [0, 38], [0, 46]], 2],
  ['over the bridge on foot', [96, 2.3, 51], [[106, 59], [106, 40], [106, -40], [106, -58]], 2],
  ['from the north quay through the gate of the citadel and the gate of the king to the palace', [0, 1.2, -37.6], [[0, -47], [-34, -50], [-38, -66], [-38, -96], [0, -101], [0, -128], [0, -155], [0, -190], [0, -202.6]], 3.5],
  ['up to the pavilion', [23.4, 2.3, -164], [[23.4, -147], [14, -141], [9, -138]], TOP],
  ['up to the pagoda', [HILL.x, 1.2, -37.6], [[HILL.x, -45], [HILL.x, -62], [HILL.x + 7.4, -66], [HILL.x + 7.4, -84], [HILL.x, -86], [HILL.x, -99], [HILL.x, -103]], HILL.y + 0.8],
])

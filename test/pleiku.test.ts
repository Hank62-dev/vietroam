import { LOOKOUT, LAUNCH, PLAIN, SPRING, TRAIL } from '@/widgets/journey/pleiku/land'
import { atRong } from '@/widgets/journey/pleiku/layout'
import { RONG } from '@/widgets/journey/pleiku/models'
import { PLAN } from '@/widgets/journey/pleiku/plan'
import { checkPlace } from './journey'

const flat = ([x, , z]: readonly [number, number, number]): [number, number] => [x, z]
checkPlace(PLAN, [
  ['up the stair of the communal house to the gongs', [-30, PLAIN, -97], [flat(atRong(0, 0, RONG.stair + 1)), flat(atRong(0, 0, RONG.porch - 0.8)), flat(atRong(0, 0, 1.6)), flat(atRong(-0.4, 0, -1.4))], PLAIN + RONG.deck],
  ['down to the spring', [-28, PLAIN, -72], [[-30, -64], [-33, -56], [-34, -52]], SPRING.y],
  ['round the mountain to the rim', [-30, PLAIN, -90], [[-8, -84], [4, -74], [9, -75], ...TRAIL.map(flat), [LAUNCH.x, LAUNCH.z]], LAUNCH.y],
  ['over the spit to the lake', [6, PLAIN, 42], [[5, 30], [-6, 29], [-18, 28.6], [-31, 28.2], [-44, 28]], 5.4],
  ['from the village to the old pines', [4, PLAIN, -66], [[6, -38], [5, 2], [6, 42], [9, 84], [28, 84], [44, 84]], PLAIN],
  ['to the potatoes', [6, PLAIN, -40], [[6, -28], [14, -28], [18, -28.6]], PLAIN],
  ['through the town to the south shore', [-20, PLAIN, 133.4], [[-60, 134.4], [-101, 134.4], [-104, 124], [-104, 108], [LOOKOUT.x, LOOKOUT.z]], LOOKOUT.y],
])

import { CLIMB, PEAK, TEMPLE } from '@/widgets/journey/trang-an/land'
import { HOUSE, STOPS } from '@/widgets/journey/trang-an/layout'
import { PLAN } from '@/widgets/journey/trang-an/plan'
import { checkPlace } from './journey'

const [dock, temple, islet] = STOPS.map(({ ashore }) => ashore.position)
checkPlace(PLAN, [
  ['from the landing stage into the eating house', dock!, [[-8, 110], [-8, 116], [HOUSE[0], HOUSE[2] - 7], [HOUSE[0], HOUSE[2] - 0.2]]],
  ['from the square up all the steps to the dragon', [-8, 1.96, 118], [[10, 125], [44, 128], [70, 133], ...CLIMB.map(([x, , z]): [number, number] => [x, z]), [PEAK[0] - 2, PEAK[2] + 1]], PEAK[1]],
  ['from the boat into the yard of the temple', temple!, [[TEMPLE[0], TEMPLE[2] + 15], [TEMPLE[0] + 3, TEMPLE[2] + 9], [TEMPLE[0], TEMPLE[2] + 1]]],
  ['from the boat into the pavilion', islet!, [[105, -23.4], [104, -26], [104, -30]]],
])

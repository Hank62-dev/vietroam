import { ANVILS, RIMS } from '@/widgets/journey/ban-gioc/layout'
import { FORGE, LEDGE, PLAIN, TO_CAVE, YARD } from '@/widgets/journey/ban-gioc/land'
import { PLAN } from '@/widgets/journey/ban-gioc/plan'
import { checkPlace } from './journey'

const flat = ([x, , z]: readonly [number, number, number]): [number, number] => [x, z]
checkPlace(PLAN, [
  ['through the cave to the side falls', [-76, PLAIN, 22], TO_CAVE.map(flat), LEDGE.y],
  ['from the rafts through the rice to the road', [-12.4, 1.52, -36.6], [[-13, -20], [-15, 0], [-14, 17]], PLAIN],
  ['onto the jetty', [-12, 1.52, -37], [[-12, -41], [-12, -46]], 0.7],
  ['over the stone bridge to the village', [-30, PLAIN, 24], [[-30, 41], [-30, 51], [-30, 61], [-30, 69], [-10, 74], [20, 75]], YARD],
  ['to the side falls in the open', [-14, PLAIN, -14], [[-36, -24], [-58, -36], [-74, -54], [-84, -66]], LEDGE.y],
  ['to the forge', [-66, PLAIN, 22], [flat(ANVILS[1]!)], FORGE.y],
  ['to the water wheels', [14, PLAIN, 19], [[14, 33], flat(RIMS[0]!)], PLAIN],
])

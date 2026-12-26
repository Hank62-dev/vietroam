import { COVERED, FOOTBRIDGE, ISLET } from '@/widgets/journey/hoi-an/land'
import { PLAN } from '@/widgets/journey/hoi-an/plan'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['down to the boat and back up', [8, 2, -25], [[8, -20], [8, -17.4], [8, -26]], 1.75],
  ['to where the lanterns go into the water', [-14, 2, -25], [[-15, -20], [-15, -16.8]], 0.9],
  ['over the footbridge', [-30, 2, -28], [[-30, -10], [-30, 10], [-30, 28]], FOOTBRIDGE[0]![1]],
  ['through the Japanese bridge', [-62, 2, COVERED[2]], [[-70, COVERED[2]], [-80, COVERED[2]], [-90, COVERED[2]], [-98, COVERED[2]]], 1.75],
  ['through the gate to the hall of the Fujian merchants', [26, 2, -57], [[26, -70], [26, -84], [23, -88], [26, -92], [26, -96.6]], 2.4],
  ['up the lane to the well, and to the road where bikes may go', [-30, 2, -36], [[-30, -57], [20, -57], [62, -57], [62, -78]], 1.75],
  ['out to the road behind the town', [-30, 2, -57], [[-30, -90], [-30, -127]], 1.75],
  ['around the islet', [ISLET.x, 1.2, 14.6], [[ISLET.x, 24], [145, 32], [145, 44], [ISLET.x, 24]], 1.15],
])

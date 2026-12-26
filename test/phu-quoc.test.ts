import { CITY, JETTY, PIER, SHRINE } from '@/widgets/journey/phu-quoc/land'
import { PLAN } from '@/widgets/journey/phu-quoc/plan'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['up the steps to the shrine', [-70, CITY, 47], [[-70, 60], [-70, 72], [-70, 83]], SHRINE.y],
  ['out on the jetty', [60, CITY, 40], [[60, 48], [60, 60], [60, 104]], JETTY.y],
  ['across the island', [20, CITY, 36], [[20, 0], [20, -60], [20, -88]], CITY],
  ['between the vats', [32, CITY, -28], [[44, -28], [60, -28], [84, -28]], CITY],
  ['through the pepper', [9, CITY, -40.5], [[-10, -40.5], [-27, -40.5], [-27, -20], [-27, -15]], CITY],
  ['out on the long pier to the kitchen', [10, CITY, -94], [[10, -100], [10, -140], [10, -176], [16, -179]], PIER.y],
])

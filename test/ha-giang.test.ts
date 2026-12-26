import { PLAN } from '@/widgets/journey/ha-giang/plan'
import { CLIMB, roadX, TRAIL } from '@/widgets/journey/ha-giang/land'
import { checkPlace } from './journey'

const flat = (points: readonly (readonly number[])[]) => points.map(([x, , z]): [number, number] => [x!, z!])
checkPlace(PLAN, [
  ['from the lookout along the road and down to the boats', [-66, 64.3, -14], [[-73.6, -6], [-73.4, 6], [roadX(20), 20], [roadX(40), 40], [roadX(54), 54], ...flat(TRAIL), [-14, 100], [-10, 100]]],
  ['up to the river road again', [-12.5, 2, 100], flat([...TRAIL].reverse()), 65.5],
  ['behind the houses to the rock above the road', [-84, 64.3, -14], [[-85, -5], [-88, 0.5], ...flat(CLIMB), [-91, 56]], 84],
  ['through the yard into the field', [-85, 64.3, -30], [[-84, -24], [-77, -24], [-76, -40], [roadX(-59), -59], [-86, -59], [-94, -70]]],
])

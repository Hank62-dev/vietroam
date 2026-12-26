import { PLAN } from '@/widgets/journey/sa-pa/plan'
import { DOWN, LANES, SUMMIT, UP } from '@/widgets/journey/sa-pa/land'
import { checkPlace } from './journey'

const flat = (points: readonly (readonly number[])[]) => points.map(([x, , z]): [number, number] => [x!, z!])
checkPlace(PLAN, [
  ['from the square through the village and over the bridge', [10, 30.3, 118], [...flat(DOWN), [4, 4]], 3.1],
  ['from the bridge to the top of the terraces', [4, 3.4, 4], [...flat(UP), [0, -122]], SUMMIT.y],
  ['back up to the town', [4, 3.4, 4], [...flat(DOWN).reverse(), [10, 116]], 30],
  ...LANES.map((lane, i): [string, [number, number, number], [number, number][]] => [`to house ${i}`, [lane[0]![0], lane[0]![1] + 0.3, lane[0]![2]], flat(lane.slice(1))]),
])

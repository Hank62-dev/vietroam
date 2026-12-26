import { CITY } from '@/widgets/journey/ho-chi-minh/land'
import { inMarket } from '@/widgets/journey/ho-chi-minh/layout'
import { PLAN } from '@/widgets/journey/ho-chi-minh/plan'
import { checkPlace } from './journey'

const at = (x: number, z: number): [number, number] => { const [wx, , wz] = inMarket(x, 0, z); return [wx, wz] }
checkPlace(PLAN, [
  ['through the market from gate to gate', [-50, CITY, 84], [at(0, 4), at(0, -29), at(20, -29), at(24, -29)], CITY],
  ['to the far end of the hall of the post office', [-100, CITY, -86], [[-100, -96], [-102.7, -99], [-102.7, -124]], CITY],
  ['from the walking street into the alley', [70, CITY, 0], [[74, -18], [76, -36], [66, -38], [28, -38], [26, -34]], CITY],
  ['over Cầu Mống', [30, CITY, 76], [[30, 86], [30, 100], [30, 116], [30, 132]], CITY],
  ['down to the river bus', [92, CITY, -6], [[98, -6], [103, -6]], 0.92],
  ['round Nhà Rồng', [92, CITY, 146], [[88, 131], [52, 131], [50, 168]], CITY],
])

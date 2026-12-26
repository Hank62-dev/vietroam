import { BRIDGE, BRIDGE_Y, GROVE, SHORE, SPRING, VIEW } from '@/widgets/journey/buon-ma-thuot/land'
import { MAIN } from '@/widgets/journey/buon-ma-thuot/layout'
import { PLAN } from '@/widgets/journey/buon-ma-thuot/plan'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['up the stair of the long house, past the hearth to the far end', [MAIN.x - 1.3, 7, -4], [[MAIN.x - 1.3, -8], [MAIN.x - 1.3, -10], [MAIN.x, -12.4], [MAIN.x, -15], [MAIN.x + 1.2, -19], [MAIN.x, -23]], 8.3],
  ['down to the spring', [40, 7, 0], [[51, -1.6], [59, -0.4], [61.4, 5], [60, 8]], SPRING.y],
  ['over the hanging bridge to the elephants', [44, 7, 4], [[50, 18], [56, 30], [62, 39], [BRIDGE[0] - 1, 40], [BRIDGE[1] + 1, 40], [GROVE.x - 14, 41]], BRIDGE_Y],
  ['to the bank below the bridge', [62, 4.4, 40], [[64, 42], [65, 53], [SHORE.x, SHORE.z]], SHORE.y],
  ['along the river to the falls', [40, 7, 0], [[42, -2], [50, -18], [55, -34], [53, -50], [VIEW.x, VIEW.z]], VIEW.y],
  ['up through the coffee', [-30, 7, 0], [[-30, -34], [-30, -60], [-30, -100]], 12],
  ['to the town by the short cut', [20, 7, 0], [[20, 34], [20, 56], [20, 80], [16, 99]], 7],
  ['to the town by the road', [-126, 7, 0], [[-128, 30], [-128, 78], [-124, 99]], 7],
])

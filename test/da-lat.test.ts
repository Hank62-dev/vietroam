import { CHURCH, LOOKOUT, MARKET, STAIR, STATION, TRAI_MAT, UPTOWN } from '@/widgets/journey/da-lat/land'
import { PLAN } from '@/widgets/journey/da-lat/plan'
import { checkPlace } from './journey'

const x = STAIR[0]![0]
checkPlace(PLAN, [
  ['up the big stair to the upper town', [-104, MARKET.y, -56], [[x, -74], [x, -88], [x, -97], [-108, -104]], UPTOWN.y],
  ['over the bridge onto the roof of the market', [-128, UPTOWN.y, -102], [[-128, -94], [-128, -82], [-128, -72]], UPTOWN.y],
  ['from the market to the lake', [-108, MARKET.y, -52], [[-105, -45], [-103, -38], [-100, -30]], 1.9],
  ['into the house in the lake', [-70, 1.9, -28], [[-70, -22], [-70, -15], [-70, -10]], 1.9],
  ['up to the pines above the lake', [24, 1.9, 40], [[27, 49], [28, 58], [32.4, 65], [LOOKOUT.x, LOOKOUT.z]], LOOKOUT.y],
  ['up the hill of the cathedral', [-62, 1.9, 46], [[-62, 52], [-62, 72], [-62, 78]], CHURCH.y],
  ['through the station to the platform', [107, 1.9, 4], [[108.6, 11], [113.6, 20], [128, 22], [142, 22], [147, 18]], STATION.y],
  ['through the gardens to Trại Mát', [40, 1.9, -52], [[40, -56], [40, -68], [28.6, -69.4], [28.4, -98], [14, -97], [10, -98], [6, -110], [6, -124]], TRAI_MAT.y],
])

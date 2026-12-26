import { CITY } from '@/widgets/journey/cai-rang/land'
import { PLAN } from '@/widgets/journey/cai-rang/plan'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['down to the boats of Ninh Kiều', [-104, CITY, -49], [[-110, -46], [-110, -38]], 0.92],
  ['round the raft', [28, 0.92, -9], [[18, -8.6], [17.4, 0], [22, -0.2]], 0.92],
  ['from the landing past the noodles to the kiln', [96, 0.92, 37.6], [[96, 46], [95.6, 66], [101, 66.4]], CITY],
  ['over the monkey bridge to the old house', [82, CITY, 65], [[62, 62], [48, 64], [32, 64], [8, 66], [-14, 64], [-30, 67], [-30, 84]], CITY],
  ['up to the door of the old house', [-30, CITY, 84], [[-37, 87], [-36, 89.9], [-30, 89.9], [-30, 92.4]], CITY + 1.1],
  ['along the road past the hall of the market', [-104, CITY, -54], [[-104, -67.6], [-60, -67.4]], CITY],
])

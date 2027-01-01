import { Falls as Water } from '@/shared/nature/Falls'
import type { Row } from '@/shared/nature/lib/curtain'
import { chance, range } from '@/shared/nature/models/build'
import { BROW } from './land'
import { browAt, CURTAINS } from './models'

const lines = () => CURTAINS.map(([from, to]) => {
  const count = Math.ceil((to - from) * 60) + 2
  return { top: BROW + 0.1, foot: -0.15, throw_: 2.2, points: range(count + 1, (i): Row => { const t = from + ((to - from) * i) / count, [x, z] = browAt(t, 0.9), [ix, iz] = browAt(t, 1.9), along = t * 118; return [x, z, ix - x, iz - z, along, Math.min(i, count - i) * ((to - from) / count) * 60] }) }
})
const foot = () => range(130, (i) => { const [from, to] = CURTAINS[i % CURTAINS.length]!, [x, z] = browAt(from + (to - from) * chance(i + 40), 3); return [x, 0, z] as const })

export const Falls = () => <Water lines={lines} foot={foot} />

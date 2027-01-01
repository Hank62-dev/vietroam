import { Falls as Water } from '@/shared/nature/Falls'
import type { Row } from '@/shared/nature/lib/curtain'
import { chance, range } from '@/shared/nature/models/build'
import { CURTAINS, edgeAt, STEPS } from './land'

/** From every step down to the next one, or into the pool. */
const lines = () => CURTAINS.flatMap((step, k) => step.map(([from, to]) => {
  const { back, top } = STEPS[k]!, low = k ? STEPS[k - 1]!.top + 0.15 : -0.1, count = Math.ceil((to - from) * 80) + 3
  return { top: top + 0.22, foot: low, throw_: 1.9, points: range(count + 1, (i): Row => { const t = from + ((to - from) * i) / count, [x, z] = edgeAt(t, back - 0.9), [ox, oz] = edgeAt(t, back - 1.9), long = Math.hypot(ox - x, oz - z); return [x, z, (ox - x) / long, (oz - z) / long, t * 130, Math.min(i, count - i) * ((to - from) / count) * 50] }) }
}))
const foot = () => range(150, (i) => { const [from, to] = CURTAINS[0]![i % CURTAINS[0]!.length]!, [x, z] = edgeAt(from + (to - from) * chance(i + 40), -1.5); return [x, 0, z] as const })

export const Falls = () => <Water lines={lines} foot={foot} />

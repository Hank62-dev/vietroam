import { useMemo } from 'react'
import { Falls } from '@/shared/nature/Falls'
import { Copies } from '@/shared/nature/Copies'
import type { Row } from '@/shared/nature/lib/curtain'
import { chance, range } from '@/shared/nature/models/build'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { FALLS } from './land'
import { CACTI } from './layout'
import { dragonFruit } from './models'

/** Two strands over the ledge, the wider one in the middle. */
const lines = () => [[-1.5, 1.1], [1.9, 2.7]].map(([a, b]) => { const count = Math.ceil((b! - a!) * 16) + 3; return { top: FALLS.top + 0.1, foot: -0.1, throw_: 2.1, points: range(count + 1, (i): Row => { const t = i / count; return [FALLS.x + a! + (b! - a!) * t, FALLS.z + 0.35, 0, 1, a! + t * (b! - a!), Math.min(i, count - i) * 0.4] }) } })
const foot = () => range(36, (i) => [FALLS.x - 1.6 + chance(i) * 4.4, 0, FALLS.z + 2] as const)

/** The rows of dragon fruit, and the little falls at the end of the stream. */
export function Garden() {
  const plants = useMemo(() => CACTI.map((_, k) => dragonFruit(k > 0, k * 5 + 2)), [])
  return <><Falls lines={lines} foot={foot} />{CACTI.map((spots, k) => <Copies key={k} geometry={plants[k]!} material={surfaceMaterial} spots={spots} />)}</>
}

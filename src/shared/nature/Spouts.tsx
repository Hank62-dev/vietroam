import { useMemo } from 'react'
import type { Vec3 } from '@/shared/lib/world'
import { curtains, falling, type Row } from './lib/curtain'
import { SPOUTS } from './models/highland'

/** The water that runs out of the bamboo pipes of a village spring, which stands at `at`. */
export function Spouts({ at: [x, y, z] }: { at: Vec3 }) {
  const water = useMemo(() => curtains(SPOUTS.map((aside, n) => ({ top: y + 1.36, foot: y + 0.14, throw_: 0.32, points: [-0.05, 0, 0.05].map((off, i): Row => [x + 0.18, z + aside + off, 1, 0, n * 3 + off * 6, i === 1 ? 2 : 0.5]) }))), [x, y, z])
  return <mesh geometry={water} material={falling} renderOrder={2} />
}

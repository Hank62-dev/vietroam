import type { Vec3 } from '@/shared/lib/world'
import { TOWN } from './terrain'

const PAPER = ['#ff8a3c', '#ff5a4a', '#ffc24d', '#f2744e']

const strings: [from: Vec3, to: Vec3, count: number][] = [
  [[15, TOWN + 3.2, 38.6], [30, TOWN + 3.2, 38.6], 8],
  [[78, TOWN + 3.7, 63], [124, TOWN + 3.7, 63], 20],
]

/** Rows of paper lanterns on strings that sag in the middle. */
export const LANTERNS = strings.flatMap(([from, to, count]) => Array.from({ length: count }, (_, i) => {
  const share = i / (count - 1), sag = Math.sin(((share * count) / 5 % 1) * Math.PI) * 0.45
  return { position: [from[0] + (to[0] - from[0]) * share, from[1] - sag, from[2] + (to[2] - from[2]) * share] as Vec3, color: PAPER[i % PAPER.length]! }
}))

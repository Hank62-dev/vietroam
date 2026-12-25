import type { Vec3 } from '@/shared/lib/world'

const PAPER = ['#ff8a3c', '#ff5a4a', '#ffc24d', '#f2744e']

/** A row of paper lanterns on a string that sags between its posts. */
export const lanternString = (from: Vec3, to: Vec3, count: number) => Array.from({ length: count }, (_, i) => {
  const share = i / (count - 1), sag = Math.sin(((share * count) / 5 % 1) * Math.PI) * 0.45
  return { position: [from[0] + (to[0] - from[0]) * share, from[1] - sag, from[2] + (to[2] - from[2]) * share] as Vec3, color: PAPER[i % PAPER.length]! }
})

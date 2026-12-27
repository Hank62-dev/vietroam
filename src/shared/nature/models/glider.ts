import type { BufferGeometry } from 'three'
import { loft, rod, soft } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { range } from './build'

/** How high the wing is above the feet of whoever hangs under it, and where the hands hold the lines. */
export const WING_UP = 7.1, BRAKES = { x: 0.34, y: 1.72, z: -0.12 }
const SPAN = 5.4, BEND = 1.02, CELLS = 26

/** Front to back over the top of a rib and back below it, for a chord of 1. */
const RIB: [z: number, y: number][] = [[-0.5, 0.0], [-0.47, 0.07], [-0.34, 0.125], [-0.12, 0.13], [0.16, 0.085], [0.5, 0.0], [0.16, 0.012], [-0.2, -0.012], [-0.47, -0.03], [-0.5, 0.0]]
const angleAt = (u: number) => u * BEND, chordAt = (u: number) => 2.5 * Math.sqrt(1 - (0.93 * u) ** 2) + 0.12
const on = (u: number, [z, y]: [number, number]): Vec3 => { const a = angleAt(u), chord = chordAt(u), r = SPAN + y * chord; return [r * Math.sin(a), WING_UP - SPAN + r * Math.cos(a), z * chord + 0.45 * u * u - 0.25] }

/** A paraglider in flight, seen from the feet: it flies towards -z. Panels take the colours in turn, from the middle to both tips. */
export function wing(colors: readonly string[]): BufferGeometry[] {
  const riser = (k: number): Vec3 => [k * 0.24, 1.5, 0.12]
  return [
    ...range(CELLS, (i) => { const from = (i / CELLS) * 2 - 1, to = ((i + 1) / CELLS) * 2 - 1, middle = Math.abs(from + to) / 2; return loft([RIB.map((at) => on(from, at)), RIB.map(([z, y]) => on((from + to) / 2, [z, y * 1.12])), RIB.map((at) => on(to, at))], colors[Math.min(Math.floor(middle * colors.length), colors.length - 1)]!) }),
    // Lines from every third rib come together at the shoulders
    ...range(9, (i) => { const u = -0.94 + i * 0.235; return [-0.36, 0, 0.36].map((z) => { const top = on(u, [z, -0.01]), foot = riser(u < -0.01 ? -1 : u > 0.01 ? 1 : i % 2 ? 1 : -1), dx = top[0] - foot[0], dy = top[1] - foot[1], dz = top[2] - foot[2]; return rod(0.006, 0.006, Math.hypot(dx, dy, dz), '#e8e2d2', { at: [(top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2, (top[2] + foot[2]) / 2], turn: [Math.atan2(dz, dy), 0, -Math.atan2(dx, Math.hypot(dy, dz))] }, 4) }) }).flat(),
    // The harness one sits in
    soft(0.5, 0.2, 0.5, '#2f3a40', { at: [0, 0.36, 0.05] }), ...[-1, 1].map((k) => rod(0.022, 0.022, 0.75, '#c8502c', { at: [k * 0.235, 1.16, 0.16], turn: [0.06, 0, 0] }, 6)),
  ]
}
/** The same wing spread out on the ground behind the start. */
export const laidOut = (colors: readonly string[]): BufferGeometry[] => range(18, (i) => { const u = (i / 9 - 1) * 0.95, v = ((i + 1) / 9 - 1) * 0.95, edge = (w: number): Vec3[] => { const chord = chordAt(w), x = w * SPAN; return [[x, 0.05, 0.5 * w * w], [x, 0.16 + 0.05 * Math.sin(w * 21), 0.5 * w * w + chord * 0.25], [x, 0.1, 0.5 * w * w + chord * 0.6], [x, 0.04, 0.5 * w * w + chord]] }; return loft([edge(u).reverse(), edge(v).reverse()], colors[Math.min(Math.floor(Math.abs(u + v) / 2 * colors.length), colors.length - 1)]!) })
/** Yellow like the wild sunflowers. */
export const SUNNY = ['#f0b429', '#f7d774', '#e2622a', '#fdf6e3'] as const

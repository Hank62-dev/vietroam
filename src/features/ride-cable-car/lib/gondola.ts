import { PlaneGeometry } from 'three'
import { GONDOLA } from '@/entities/cable-car'
import { ball, box, loft, merge, move, piece, ring, rod, slab, soft } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const { width: W, length: L, height: H, hang } = GONDOLA
const PAINT = '#ffffff', TRIM = '#c9ced1', DARK = '#2b3237', RUBBER = '#5d666c', SEAT = '#7c8c94', WOOD = '#c9a877'
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))

/** Half width and half length of the shell at a height: rounder and narrower to the floor and to the roof. */
const girth = (y: number) => { const v = y / H, low = Math.max(1 - v / 0.34, 0), high = Math.max((v - 0.74) / 0.26, 0); return 1 - 0.13 * low ** 1.7 - 0.24 * high ** 2.1 }
const CORNER = 0.42
/** Points once around the cabin, with round corners. Seen from outside they run from left to right. */
function around(y: number, inwards = 0, steps = 7): Vec3[] {
  const g = girth(y), w = (W / 2) * g - inwards, l = (L / 2) * g - inwards, r = CORNER * g, points: Vec3[] = []
  for (const [k, [sx, sz]] of ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).entries()) for (let i = 0; i <= steps; i++) { const a = (k * Math.PI) / 2 + (i / steps) * (Math.PI / 2); points.push([sx * (w - r) + Math.sin(a) * r, y, sz * (l - r) + Math.cos(a) * r]) }
  return [...points, points[0]!]
}
const skin = (levels: number[], color: string, inwards = 0, flip = false) => loft(levels.map((y) => { const line = around(y, inwards); return flip ? line.reverse() : line }), color)
const SILL = 0.72, HEAD = 1.98, steps = (from: number, to: number, count: number) => range(count + 1, (i) => from + ((to - from) * i) / count)

/** White parts take on the colour of each cabin. The floor is a little above 0, where the platform is, and the front faces -z. */
export const createGondolaGeometry = () => merge([
  // Shell below and above the windows, outside and inside
  skin(steps(0.02, SILL, 7), PAINT), skin(steps(0.02, SILL, 7), '#e4e7e6', 0.05, true), skin(steps(HEAD, H, 7), PAINT), skin(steps(HEAD, H - 0.04, 6), '#eceeec', 0.05, true),
  ...[SILL, HEAD].map((y) => loft([around(y + 0.035, -0.012), around(y - 0.035, -0.012)].reverse(), DARK)), skin([0.02, 0.1], DARK, -0.015),
  // Floor with ribbed rubber, belly and roof
  soft(W * 0.87 - 0.06, 0.1, L * 0.87 - 0.06, RUBBER, { at: [0, 0.02, 0] }, 0.04), ...range(15, (i) => box(0.03, 0.012, L * 0.62, '#4b5358', { at: [-0.7 + i * 0.1, 0.074, 0] })), box(W * 0.6, 0.12, L * 0.6, DARK, { at: [0, -0.06, 0] }),
  soft(W * 0.78, 0.1, L * 0.78, PAINT, { at: [0, H, 0] }, 0.045), soft(W * 0.5, 0.14, L * 0.42, TRIM, { at: [0, H + 0.08, 0] }, 0.05), box(0.9, 0.03, 0.18, '#fff6df', { at: [0, H - 0.1, 0] }),
  // Posts between the panes
  ...([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).flatMap(([sx, sz]) => [loft(range(7, (i): Vec3[] => { const y = SILL + ((HEAD - SILL) * i) / 6, g = girth(y), x = sx * ((W / 2) * g - 0.05), z = sz * ((L / 2) * g - CORNER * g), t = 0.05; return [[x - t, y, z + t], [x + t, y, z + t], [x + t, y, z - t], [x - t, y, z - t], [x - t, y, z + t]] }), DARK)]),
  // Sliding doors on both sides: two leaves, a rail, handles and a step
  ...[-1, 1].flatMap((side) => [box(0.03, HEAD + 0.1, 0.025, DARK, { at: [side * (W / 2) * 0.99, HEAD / 2 + 0.08, 0] }), ...[-0.52, 0.52].map((z) => box(0.03, HEAD, 0.05, DARK, { at: [side * (W / 2) * 0.985, HEAD / 2 + 0.08, z] })), box(0.07, 0.07, 1.9, TRIM, { at: [side * (W / 2 + 0.01), HEAD + 0.07, 0] }), ...[-0.1, 0.1].map((z) => box(0.05, 0.3, 0.03, TRIM, { at: [side * (W / 2 + 0.015), 1.02, z] })), box(0.16, 0.05, 1.1, DARK, { at: [side * (W * 0.45), 0.0, 0] })]),
  // Benches along both ends, with backs, and rails to hold on to
  ...[-1, 1].flatMap((side) => [soft(W - 0.5, 0.1, 0.46, SEAT, { at: [0, 0.47, side * (L / 2 - 0.42)] }, 0.045), ...range(4, (i) => box(0.42, 0.012, 0.36, '#8fa0a8', { at: [-0.68 + i * 0.453, 0.525, side * (L / 2 - 0.43)] })), soft(W - 0.56, 0.32, 0.08, SEAT, { at: [0, 0.76, side * (L / 2 - 0.17)], turn: [side * 0.12, 0, 0] }, 0.035), box(W - 0.7, 0.34, 0.05, '#aab2b5', { at: [0, 0.25, side * (L / 2 - 0.62)] }), box(W - 0.52, 0.03, 0.05, WOOD, { at: [0, 0.94, side * (L / 2 - 0.15)] })]),
  ...[-0.55, 0.55].map((x) => rod(0.018, 0.018, L * 0.6, TRIM, { at: [x, HEAD - 0.03, 0], turn: [Math.PI / 2, 0, 0] }, 8)), ...[-0.55, 0.55].flatMap((x) => [-0.55, 0.55].map((z) => ring(0.06, 0.012, DARK, { at: [x, HEAD - 0.13, z] }, 14))),
  // A strip of warm grey under the windows
  loft([around(0.5, -0.008), around(0.44, -0.008)].reverse(), TRIM),
  // Hanger: a bent arm, a spring under it, and the grip that closes on the rope
  ...move([rod(0.075, 0.075, 0.5, DARK, { at: [0, H + 0.3, 0] }, 12), ...range(5, (i) => ring(0.13, 0.025, '#c0392b', { at: [0, H + 0.2 + i * 0.07, 0], turn: [Math.PI / 2, 0, 0] }, 16))], {}),
  loft(range(9, (i): Vec3[] => { const t = i / 8, y = H + 0.5 + t * (hang - H - 0.62), x = -0.44 * Math.sin(t * Math.PI) ** 0.6, w = 0.07; return [[x - w, y, 0.06], [x + w, y, 0.06], [x + w, y, -0.06], [x - w, y, -0.06], [x - w, y, 0.06]] }), TRIM),
  soft(0.24, 0.2, 0.86, DARK, { at: [0.02, hang - 0.12, 0] }, 0.05), box(0.12, 0.13, 0.6, '#c0392b', { at: [0.03, hang + 0.03, 0] }), ...[-0.34, 0.34].flatMap((z) => [rod(0.09, 0.09, 0.05, '#1d2225', { at: [0.17, hang - 0.02, z], turn: [0, 0, Math.PI / 2] }, 14), rod(0.09, 0.09, 0.05, '#1d2225', { at: [-0.13, hang - 0.2, z], turn: [0, 0, Math.PI / 2] }, 14)]), ball(0.03, '#e6b52e', { at: [0.05, hang + 0.12, 0] }, 6),
  // A sail as sign on both ends
  ...[-1, 1].map((side) => slab([[-0.16, 0], [0.18, 0], [0.02, 0.3]], 0.012, TRIM, { at: [0, 0.24, side * (L / 2) * 0.955] })),
])

/** The panes, a little inside the frame. */
export const createGlassGeometry = () => merge([skin(steps(SILL, HEAD, 6), PAINT, 0.02), piece(new PlaneGeometry(0.7, 0.9).rotateX(-Math.PI / 2), PAINT, { at: [0, H + 0.052, 0] })])

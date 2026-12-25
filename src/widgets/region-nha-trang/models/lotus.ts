import type { BufferGeometry } from 'three'
import { ball, box, loft, move, ring, rod, slab, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const WHITE = '#f4f2ec', SHADE = '#e4e0d6', BLUE = '#2f93c4', AQUA = '#3fb9b4', STONE = '#8f9698'

/** Radius at a height, from a few points with a smooth line through them. */
function outline(points: [height: number, radius: number][]) {
  return (y: number) => {
    const i = Math.min(Math.max(points.findIndex(([h]) => h >= y), 1), points.length - 1), [h0, r0] = points[i - 1]!, [h1, r1] = points[i]!
    const slope = (k: number) => { const a = points[Math.max(k - 1, 0)]!, b = points[Math.min(k + 1, points.length - 1)]!; return (b[1] - a[1]) / (b[0] - a[0]) }
    const t = Math.min(Math.max((y - h0) / (h1 - h0), 0), 1), d = h1 - h0, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * r0 + (t3 - 2 * t2 + t) * d * slope(i - 1) + (3 * t2 - 2 * t3) * r1 + (t3 - t2) * d * slope(i)
  }
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t, ease = (a: number, b: number, v: number) => { const t = Math.min(Math.max((v - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }

interface Ring { count: number; from: number; to: number; radius: (y: number) => number; /** Share of its room a petal fills at its foot; the rest is a window. */ foot: number; /** Where the windows end in a point, and where the petals start to. */ closed: number; open: number; thick: number; turn: number }
const LOWER: Ring = { count: 5, from: 0, to: 15.6, radius: outline([[0, 5.3], [4, 5.75], [8, 5.6], [12, 4.75], [15.6, 3.55]]), foot: 0.63, closed: 0.66, open: 0.7, thick: 0.42, turn: 0.5 }
const UPPER: Ring = { count: 4, from: 9.5, to: 20.4, radius: outline([[9.5, 2.95], [14, 3.1], [17.5, 2.7], [20.4, 1.85]]), foot: 0.7, closed: 0.72, open: 0.74, thick: 0.3, turn: 0.5 }
const BUD: Ring = { count: 3, from: 17, to: 23.8, radius: outline([[17, 1.75], [19.6, 2.05], [22, 1.3], [23.8, 0.06]]), foot: 1.1, closed: 0.1, open: 0.62, thick: 0.18, turn: 0.2 }

/** Each petal starts behind its neighbour on one side and ends in front of the one on the other side. */
function petalPoint({ count, from, to, radius, foot, closed, open, turn }: Ring, i: number, v: number, s: number, inwards = 0): Vec3 {
  const room = Math.PI / count, y = mix(from, to, v)
  const window = mix(foot, foot - 0.06, ease(0, 0.3, v)), wide = mix(window, 1.12, ease(0.3, closed, v)) * (1 - Math.max((v - open) / (1 - open), 0) ** 1.7)
  const angle = ((i + turn) / count) * Math.PI * 2 + room * (0.16 * ease(0.2, 1, v) + s * Math.max(wide, 0.012)), r = radius(y) + s * 0.2 * ease(0.1, 0.6, v) + 0.12 * (1 - s * s) - inwards
  return [Math.sin(angle) * r, y, Math.cos(angle) * r]
}
function petals(shape: Ring, across = 12, up = 26): BufferGeometry[] {
  return Array.from({ length: shape.count }, (_, i) => loft(Array.from({ length: up + 1 }, (_, k) => {
    const v = k / up, side = Array.from({ length: across + 1 }, (_, j) => (j / across) * 2 - 1)
    const skin = side.map((s) => petalPoint(shape, i, v, s)), back = [...side].reverse().map((s) => petalPoint(shape, i, v, s, shape.thick * (1 - 0.6 * v)))
    return [...skin, ...back, skin[0]!]
  }), WHITE, { surface: 'floodlit' }))
}

/** Swallows that a projector throws on the walls at night. They hardly show by day. */
function birds(): BufferGeometry[] {
  const parts: BufferGeometry[] = []
  for (let i = 0; i < LOWER.count; i++) for (let k = 0; k < 9; k++) {
    const v = 0.2 + k * 0.062 + Math.sin(k * 7 + i) * 0.02, s = -0.35 + k * 0.08 + Math.sin(k * 3.7 + i * 2) * 0.22, [x, y, z] = petalPoint(LOWER, i, v, s, -0.03), size = 0.26 + (k % 3) * 0.06
    parts.push(slab([[-1, 0.35], [-0.45, 0.42], [0, 0.1], [0.45, 0.42], [1, 0.35], [0.4, 0.2], [0.12, -0.12], [0, -0.45], [-0.12, -0.12], [-0.4, 0.2]].map(([a, b]): [number, number] => [a! * size, b! * size]), 0.02, '#ffffff', { at: [x, y, z], turn: [0, Math.atan2(x, z), 0.35], surface: 'lamp' }))
  }
  return parts
}

/** A rolled wave: a ribbon that winds inwards around a drum. Seen from +z. */
function curl(radius: number, depth: number, way: 1 | -1, place: { at: Vec3; turn?: Vec3 }): BufferGeometry[] {
  const steps = 34, winds = Math.PI * 3.1, at = (share: number, inner: number): [number, number] => {
    const r = radius * (1 - 0.78 * share) - inner * radius * 0.2 * (1 - 0.55 * share), a = Math.PI * 1.35 - share * winds
    return [Math.cos(a) * r * way, Math.sin(a) * r]
  }
  const band = [...Array.from({ length: steps + 1 }, (_, i) => at(i / steps, 0)), ...Array.from({ length: steps + 1 }, (_, i) => at(1 - i / steps, 1))]
  return move([slab(way > 0 ? band : band.reverse(), depth, WHITE, { surface: 'floodlit' }), rod(radius * 0.93, radius * 0.93, depth * 0.84, SHADE, { turn: [Math.PI / 2, 0, 0], surface: 'floodlit' }, 28), ball(radius * 0.17, WHITE, { at: [0, 0, depth * 0.42], scale: [1, 1, 0.6], surface: 'floodlit' }, 10)], place)
}
/** Waves that break against the foot of the tower, in front of each petal. The sea side is +z. */
const surf = (): BufferGeometry[] => [
  ...curl(1.45, 2.3, 1, { at: [-0.75, 2.75, 0.5] }), ...curl(1.05, 1.7, -1, { at: [1.35, 2, 0.75] }),
  slab([[-2.6, 0], [2.6, 0], [2.75, 0.9], [2.2, 1.55], [1.2, 1.25], [0.3, 1.7], [-0.9, 1.85], [-1.9, 1.5], [-2.7, 1.1]], 2.4, WHITE, { at: [0, 0, 1.1], surface: 'floodlit' }),
  ...curl(0.78, 2.7, -1, { at: [2.35, 0.95, 1.15] }), ...curl(0.88, 2.7, 1, { at: [-2.3, 1, 1.15] }), ...curl(0.5, 2.75, 1, { at: [0.35, 0.95, 1.15] }),
]

/** A pointed white gate that one can walk through. */
function gate(height: number): BufferGeometry[] {
  const half = height * 0.29, arc = (w: number, h: number) => Array.from({ length: 13 }, (_, i): [number, number] => { const t = i / 12, a = Math.abs(t * 2 - 1); return [(t * 2 - 1) * w, h * (0.52 + 0.48 * (1 - a ** 2.3) ** 0.75)] })
  const outer = arc(half, height), inner = arc(half - 0.17, height - 0.26)
  return [slab([[half + 0.06, 0], ...outer.reverse(), [-half - 0.06, 0], [-half + 0.14, 0], ...inner, [half - 0.14, 0]], 0.34, WHITE, { surface: 'floodlit' })]
}

/** Measures that layout.ts needs for the solid parts. The tower stands at the origin, its door and the letters face +z. */
export const LOTUS_PLAZA = { wide: 38, deep: 25, middle: 1.2, terrace: 8.3, rise: 1.2, steps: { count: 8, run: 0.4, wide: 5.4 }, letters: { z: 12.3, wide: 12.4 }, gates: [0, 1, 2, 3, 4].map((i) => ({ x: 8.3 + i * 1.75, z: 11.1 + i * 0.42, height: 3.7 - i * 0.38 })) }

/** Trầm Hương tower: white petals around six floors of blue glass, waves at its foot, and a white gate row at the street. */
export function lotusTower([x, y, z]: Vec3): BufferGeometry[] {
  const { wide, deep, middle, terrace, rise, steps, letters, gates } = LOTUS_PLAZA, glass = (from: number, to: number, shape: Ring, color: string) => turned(Array.from({ length: 13 }, (_, i): [number, number] => { const h = mix(from, to, i / 12); return [shape.radius(h) - 0.62, h] }), color, { surface: 'pane' }, 40)
  const tower = [
    ...petals(LOWER), ...petals(UPPER), ...petals(BUD), ...birds(), glass(0, 11, LOWER, BLUE), glass(9.5, 18, UPPER, AQUA),
    // Floors, seen as bands behind the windows
    ...[2.9, 5.7, 8.5].map((h) => rod(LOWER.radius(h) - 0.42, LOWER.radius(h) - 0.42, 0.34, WHITE, { at: [0, h, 0], surface: 'plaster' }, 40)), ...[12.4, 15.2].map((h) => rod(UPPER.radius(h) - 0.42, UPPER.radius(h) - 0.42, 0.28, WHITE, { at: [0, h, 0], surface: 'plaster' }, 32)),
    rod(3.9, 4.35, 0.5, SHADE, { at: [0, 10.8, 0], surface: 'plaster' }, 40), rod(0.03, 0.07, 1.3, '#c9b98a', { at: [0, 24.3, 0] }, 8), ball(0.12, '#ffe9b8', { at: [0, 24.95, 0], surface: 'lamp' }, 10),
    // The door
    box(1.9, 2.5, 0.12, '#123a4c', { at: [0, 1.25, LOWER.radius(1) - 0.55], surface: 'pane' }), box(2.3, 0.18, 0.7, WHITE, { at: [0, 2.6, LOWER.radius(2.6) - 0.35], surface: 'plaster' }), box(0.05, 2.4, 0.14, WHITE, { at: [0, 1.2, LOWER.radius(1) - 0.5] }),
  ]
  for (let i = 0; i < LOWER.count; i++) tower.push(...move(surf(), { at: [Math.sin(((i + 0.5) / 5) * Math.PI * 2) * 6.1, 0, Math.cos(((i + 0.5) / 5) * Math.PI * 2) * 6.1], turn: [0, ((i + 0.5) / 5) * Math.PI * 2, 0] }))
  const parts = [
    ...move(tower, { at: [0, rise, 0] }), rod(terrace, terrace + 0.15, rise, STONE, { at: [0, rise / 2, 0], surface: 'tiles' }, 48), rod(terrace + 0.12, terrace + 0.12, 0.1, WHITE, { at: [0, rise - 0.03, 0] }, 48),
    box(wide, 0.5, deep, '#8a9396', { at: [0, -0.2, middle], surface: 'tiles' }), box(wide + 0.5, 0.42, deep + 0.5, '#c9c4b8', { at: [0, -0.22, middle], surface: 'concrete' }),
    ...Array.from({ length: steps.count }, (_, i) => box(steps.wide, rise * (1 - i / steps.count), steps.run, '#a8a294', { at: [0, (rise * (1 - i / steps.count)) / 2, terrace - 0.1 + (i + 0.5) * steps.run], surface: 'concrete' })),
    ...[-1, 1].flatMap((side) => Array.from({ length: 4 }, (_, i) => box(0.1, 0.06, 0.5, '#ffd9a0', { at: [side * (steps.wide / 2 + 0.08), rise * (1 - i / 4) - 0.02, terrace + 0.3 + i * 0.8], surface: 'lamp' }))),
    // Water runs down four steps under the name
    ...[0, 1, 2, 3].flatMap((i) => [box(letters.wide + i * 0.5, 0.62 - i * 0.15, 0.5, '#d9dcd8', { at: [0, (0.62 - i * 0.15) / 2, letters.z - 0.55 + i * 0.5], surface: 'floodlit' }), box(letters.wide - 0.3 + i * 0.5, 0.02, 0.4, '#9fd3cf', { at: [0, 0.63 - i * 0.15, letters.z - 0.55 + i * 0.5], surface: 'broth' })]),
    ...gates.flatMap((one) => [-1, 1].flatMap((side) => move(gate(one.height), { at: [side * one.x, 0.04, one.z], turn: [0, side * 0.28, 0] }))),
    // Flower beds around the terrace
    ...[-1, 1].flatMap((side) => [
      box(5.4, 0.42, 2.2, '#77706a', { at: [side * 7.2, 0.21, 8.6], surface: 'concrete' }), box(5, 0.1, 1.8, '#2d2417', { at: [side * 7.2, 0.4, 8.6] }),
      box(2.2, 0.4, 13, '#77706a', { at: [side * 16.8, 0.2, -1], surface: 'concrete' }),
    ]),
    ring(5, 0.05, '#ffe2ae', { at: [0, rise + 0.05, 0], turn: [Math.PI / 2, 0, 0], surface: 'lamp' }, 60),
  ]
  return move(parts, { at: [x, y, z] })
}

/** The same tower for those who see it from the other end of the beach. */
export function lotusTowerFar([x, y, z]: Vec3): BufferGeometry[] {
  const { wide, deep, middle, terrace, rise } = LOTUS_PLAZA, core = (shape: Ring, from: number, to: number, color: string) => turned([0, 0.33, 0.66, 1].map((t): [number, number] => [shape.radius(mix(from, to, t)) - 0.62, mix(from, to, t)]), color, { surface: 'pane' }, 14)
  return move([
    ...move([...petals(LOWER, 4, 8), ...petals(UPPER, 4, 8), ...petals(BUD, 4, 6), core(LOWER, 0, 11, BLUE), core(UPPER, 9.5, 18, AQUA), rod(6.6, 7.4, 2.2, WHITE, { at: [0, 1.1, 0], surface: 'floodlit' }, 16)], { at: [0, rise, 0] }),
    rod(terrace, terrace, rise, STONE, { at: [0, rise / 2, 0], surface: 'tiles' }, 20), box(wide, 0.5, deep, '#8a9396', { at: [0, -0.2, middle], surface: 'tiles' }),
  ], { at: [x, y, z] })
}

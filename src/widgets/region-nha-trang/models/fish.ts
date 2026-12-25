import { Color, type BufferGeometry } from 'three'
import { ball, loft, merge, move, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import type { Species } from '../lib/aquarium'

// Every fish looks towards +x and is as long as in the sea. Bending and swimming happen in shaders/aquarium.ts.

type Paint = (along: number, up: number) => string
const paintOver = (part: BufferGeometry, long: number, tall: number, paint: Paint) => {
  const at = part.getAttribute('position'), color = part.getAttribute('color'), mixed = new Color()
  for (let i = 0; i < at.count; i++) mixed.set(paint(0.5 - at.getX(i) / long, at.getY(i) / tall)).toArray(color.array as Float32Array, i * 3)
  return part
}

interface Shape { long: number; tall: number; thick: number; /** Share of the full height at places from the nose to the root of the tail. */ line: number[]; paint: Paint; fins?: [x: number, y: number][][]; tail?: number; rings?: number }
/** A body from ovals of growing and shrinking size, a tail, fins as thin plates, and eyes. */
function fish({ long, tall, thick, line, paint, fins = [], tail = 0.85, rings = 14 }: Shape): BufferGeometry {
  const height = (s: number) => { const at = s * (line.length - 1), i = Math.min(Math.floor(at), line.length - 2), t = at - i, u = t * t * (3 - 2 * t); return line[i]! + (line[i + 1]! - line[i]!) * u }
  const sections = Array.from({ length: rings + 1 }, (_, k): Vec3[] => {
    const s = k / rings, h = (height(s) * tall) / 2, w = (Math.min(height(s) * 1.15, 1) * thick) / 2
    return Array.from({ length: 11 }, (_, j): Vec3 => { const a = (j / 10) * Math.PI * 2; return [long * (0.5 - s * 0.86), Math.sin(a) * h, -Math.cos(a) * w * (0.55 + 0.45 * Math.abs(Math.cos(a)))] })
  })
  const root = -0.36 * long, plates = [slab([[root + 0.03 * long, -0.05 * tall], [root + 0.03 * long, 0.05 * tall], [-0.52 * long, 0.5 * tall * tail], [-0.45 * long, 0], [-0.52 * long, -0.5 * tall * tail]], 0.004 * long, '#fff'), ...fins.map((outline) => slab(outline.map(([x, y]): [number, number] => [x * long, y * tall]), 0.005 * long, '#fff'))]
  return merge([
    ...[loft(sections, '#fff'), ...plates].map((part) => paintOver(part, long, tall, paint)),
    ...[-1, 1].flatMap((side) => [ball(0.028 * tall + 0.006 * long, '#f4f1e4', { at: [0.39 * long, 0.07 * tall, side * thick * 0.29], scale: [1, 1, 0.5] }, 6), ball(0.018 * tall + 0.004 * long, '#101010', { at: [0.395 * long, 0.07 * tall, side * thick * 0.33], scale: [1, 1, 0.6] }, 6)]),
  ])
}
const disc = [0.05, 0.42, 0.78, 0.97, 1, 0.94, 0.76, 0.42, 0.16], slim = [0.08, 0.55, 0.88, 1, 0.95, 0.78, 0.5, 0.2]
const over = (from: number, to: number, high: number): [number, number][] => [[from, 0.36], [to, 0.3], [to - 0.05, 0.42 + high * 0.5], [(from + to) / 2, 0.44 + high], [from - 0.02, 0.48]]
const under = (outline: [number, number][]) => outline.map(([x, y]): [number, number] => [x, -y])

export const SPECIES: Record<Species, () => BufferGeometry> = {
  sardine: () => fish({ long: 0.2, tall: 0.045, thick: 0.026, line: slim, rings: 6, paint: (_, up) => (up > 0.12 ? '#4c7f96' : up > -0.1 ? '#dcecf0' : '#f6fbfb'), tail: 1.1 }),
  butterfly: () => fish({ long: 0.34, tall: 0.25, thick: 0.06, line: disc, fins: [over(0.12, -0.32, 0.1), under(over(0, -0.32, 0.08))], tail: 0.42, paint: (s, up) => (s < 0.13 ? '#4b3a2c' : s < 0.2 ? '#f4f1e8' : s > 0.93 ? '#f3efe4' : s > 0.86 ? '#c23a22' : Math.sin(s * 95 + up * 34) > 0.35 ? '#d8d2b8' : '#6f7f72') }),
  banner: () => fish({ long: 0.3, tall: 0.24, thick: 0.05, line: disc, fins: [[[0.16, 0.4], [-0.02, 0.44], [-0.5, 1.25], [-0.55, 1.22], [-0.1, 0.7]], over(-0.02, -0.32, 0.06), under(over(0, -0.3, 0.12))], tail: 0.5, paint: (s, up) => { const band = s + up * 0.18; return s > 0.86 ? '#f2cc3a' : band < 0.1 ? '#3a3a3a' : band < 0.24 ? '#fbfaf4' : band < 0.42 ? '#15171b' : band < 0.6 ? '#fbfaf4' : band < 0.78 ? '#15171b' : '#f0d868' } }),
  tang: () => fish({ long: 0.24, tall: 0.17, thick: 0.045, line: disc, fins: [over(0.18, -0.32, 0.12), under(over(0.06, -0.32, 0.12))], tail: 0.62, paint: (s) => (s > 0.84 && s < 0.87 ? '#fffbe0' : '#f4c81e') }),
  damsel: () => fish({ long: 0.12, tall: 0.055, thick: 0.026, line: disc, rings: 7, fins: [over(0.14, -0.28, 0.05)], tail: 1, paint: (s, up) => (s > 0.82 ? '#ffc93a' : up < -0.25 ? '#5fb0ff' : '#1f63e0') }),
  clown: () => fish({ long: 0.15, tall: 0.075, thick: 0.04, line: slim, fins: [over(0.14, -0.28, 0.06), under(over(-0.04, -0.28, 0.05))], tail: 0.8, paint: (s) => (Math.abs(s - 0.27) < 0.045 || Math.abs(s - 0.53) < 0.05 || Math.abs(s - 0.8) < 0.03 ? '#fffdf5' : '#f07a22') }),
  grouper: () => fish({ long: 1.05, tall: 0.36, thick: 0.22, line: [0.12, 0.62, 0.92, 1, 0.95, 0.76, 0.5, 0.26], fins: [over(0.14, -0.3, 0.06), under(over(-0.1, -0.3, 0.05))], tail: 0.7, paint: (s, up) => (Math.sin(s * 60) * Math.sin(up * 22 + s * 17) > 0.45 ? '#5a4636' : up < -0.3 ? '#cbb99a' : '#8f7558') }),
  shark: () => merge([
    fish({ long: 2.3, tall: 0.42, thick: 0.34, line: [0.1, 0.5, 0.82, 1, 0.98, 0.82, 0.56, 0.32, 0.16], rings: 18, tail: 0.1, paint: (_, up) => (up < -0.12 ? '#e9ecea' : '#76848c') }),
    slab([[0.24, 0.16], [-0.12, 0.17], [-0.06, 0.5], [0.0, 0.52]], 0.02, '#6b7981'), slab([[-0.62, 0.09], [-0.78, 0.08], [-0.76, 0.2]], 0.016, '#6b7981'), slab([[-0.78, 0.02], [-0.86, 0.02], [-1.26, 0.5], [-1.2, 0.42], [-1.0, 0.0], [-1.1, -0.22], [-0.84, -0.04]], 0.02, '#6b7981'),
    ...[-1, 1].flatMap((side) => move([slab([[0.42, 0], [0.12, 0], [-0.02, 0.5], [0.04, 0.52]], 0.02, '#76848c')], { at: [0, -0.1, side * 0.1], turn: [side * 1.95, 0, 0] })),
  ]),
  // The wings of a ray lie flat; the shader beats them up and down.
  ray: () => {
    const wing = Array.from({ length: 13 }, (_, k): Vec3[] => { const s = k / 12, x = 0.55 - s * 1.05, half = 0.85 * Math.sin(Math.min(s * 1.12, 1) ** 0.8 * Math.PI) ** 0.8 + 0.02; return Array.from({ length: 13 }, (_, j): Vec3 => { const a = (j / 12) * Math.PI * 2, c = Math.cos(a); return [x + 0.12 * Math.abs(c), Math.sin(a) * 0.1 * (1 - 0.75 * Math.abs(c)), -c * half] }) })
    return merge([paintOver(loft(wing, '#fff'), 1, 0.2, (s, up) => (up < -0.02 ? '#eef0ea' : Math.sin(s * 40) > 0.6 ? '#5f6f78' : '#46565f')), slab([[-0.45, 0.012], [-0.45, -0.012], [-1.6, 0]], 0.012, '#39474f'), ...[-1, 1].map((side) => ball(0.045, '#20282c', { at: [0.36, 0.085, side * 0.13] }, 6))])
  },
  turtle: () => merge([
    paintOver(ball(0.5, '#fff', { scale: [1, 0.36, 0.8] }, 18), 1, 0.36, (s, up) => (up < -0.1 ? '#e2d8a8' : Math.sin(s * 26) > 0.5 ? '#3c4a2a' : '#6d6a38')), ball(0.13, '#7d8450', { at: [0.6, 0.04, 0], scale: [1.3, 0.9, 0.85] }, 10), ...[-1, 1].map((side) => ball(0.02, '#111', { at: [0.68, 0.08, side * 0.09] }, 6)),
    ...[-1, 1].flatMap((side) => [...move([slab([[0.12, 0], [-0.14, 0], [-0.36, 0.62], [-0.24, 0.7], [0.04, 0.42]], 0.03, '#6f7a45')], { at: [0.28, -0.02, side * 0.28], turn: [side * 1.62, 0, 0] }), ...move([slab([[0.08, 0], [-0.1, 0], [-0.2, 0.3], [-0.08, 0.32]], 0.025, '#6f7a45')], { at: [-0.36, -0.03, side * 0.2], turn: [side * 1.62, 0, 0] })]),
  ]),
}

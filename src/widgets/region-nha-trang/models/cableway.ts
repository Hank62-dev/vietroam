import type { BufferGeometry } from 'three'
import { ball, box, move, ring, rod, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const WHITE = '#f1eee6', STEEL = '#c3cbd0', DARK = '#46525a', RED = '#c0392b'

/** A steel lattice tower that widens to its feet in the sea, with lamps up its corners. `rough` is for looking at it from afar. */
export function pylon([x, top, z]: Vec3, rough = false): BufferGeometry[] {
  const foot = -6, high = top - foot, half = (share: number) => 0.75 + 3.4 * (1 - share) ** 2.1, parts: BufferGeometry[] = []
  const LEVELS = rough ? 4 : 8, thin = rough ? 0.24 : 0.16, levels = Array.from({ length: LEVELS + 1 }, (_, i) => 1 - (1 - i / LEVELS) ** 1.25)
  const beam = (a: Vec3, b: Vec3, thick: number) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], long = Math.hypot(dx, dy, dz)
    parts.push(box(thick, long, thick, STEEL, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], turn: [Math.atan2(dz, Math.hypot(dx, dy) * Math.sign(dy || 1)), 0, -Math.atan2(dx, dy)] }))
  }
  for (let i = 0; i < LEVELS; i++) {
    const [low, up] = [levels[i]!, levels[i + 1]!], a = half(low), b = half(up), y0 = foot + low * high, y1 = foot + up * high
    for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) beam([u * a, y0, v * a], [u * b, y1, v * b], 0.42 - 0.2 * low)
    for (const s of [-1, 1]) {
      beam([-a, y0, s * a], [b, y1, s * b], thin); beam([a, y0, s * a], [-b, y1, s * b], thin)
      beam([s * a, y0, -a], [s * b, y1, b], thin); beam([s * a, y0, a], [s * b, y1, -b], thin)
      if (!rough) parts.push(box(b * 2, 0.18, 0.18, STEEL, { at: [0, y1, s * b] }), box(0.18, 0.18, b * 2, STEEL, { at: [s * b, y1, 0] }), ball(0.2, '#ffe2a8', { at: [s * b, y1, -b], surface: 'lamp' }, 6), ball(0.2, '#ffe2a8', { at: [s * b, y1, b], surface: 'lamp' }, 6))
    }
  }
  parts.push(box(10.4, 0.55, 1, STEEL, { at: [0, top + 0.45, 0] }), rod(5, 5.6, 2.2, '#b8b3a8', { at: [0, 0.2, 0] }, 16), ball(0.3, '#ff5340', { at: [0, top + 1.1, 0], surface: 'lamp' }, 8))
  if (!rough) for (const lane of [-4, 4]) for (const along of [-0.8, 0, 0.8]) parts.push(rod(0.22, 0.22, 0.2, DARK, { at: [lane, top + 0.1, along], turn: [0, 0, Math.PI / 2] }, 10))
  return move(parts, { at: [x, 0, z] })
}

/** A hall open to the front, under a roof like a wave. `y` is the ground, the floor lies 1.2 m higher. */
export function station([x, y, z]: Vec3, rope: number): BufferGeometry[] {
  const curve = (px: number) => 11.6 + 1.7 * Math.sin((px / 17) * Math.PI * 0.5 + 0.9) - Math.abs(px) * 0.03, steps = Array.from({ length: 13 }, (_, i) => -17 + i * (34 / 12))
  const parts = [
    slab([...steps.map((px): [number, number] => [px, curve(px) + 0.45]), ...[...steps].reverse().map((px): [number, number] => [px, curve(px)])], 22, WHITE, { at: [0, 0, 0] }),
    slab([...steps.map((px): [number, number] => [px, curve(px) + 0.05]), ...[...steps].reverse().map((px): [number, number] => [px, curve(px) - 0.32])], 21, '#b88a5c', { surface: 'planks' }),
    // Glass at the back and the sides
    box(28, 9.4, 0.2, '#8fb4bb', { at: [0, 5.9, 8.6], surface: 'glass' }), ...[-14.4, 14.4].map((px) => box(0.2, 8.6, 9, '#8fb4bb', { at: [px, 5.5, 4], surface: 'glass' })),
    ...[-13, 13].flatMap((px) => [-7, 7].flatMap((pz) => [rod(0.34, 0.46, 11, WHITE, { at: [px, 6.4, pz] }, 12), rod(0.16, 0.16, 5, WHITE, { at: [px * 0.88, 10, pz], turn: [0, 0, Math.sign(px) * 0.75] }, 8)])),
    // The wheel that turns the rope, and its motor under the roof
    ring(3.95, 0.16, RED, { at: [0, rope - y + 0.1, -2], turn: [Math.PI / 2, 0, 0] }, 40), ...[0, 1, 2, 3].map((i) => box(7.8, 0.12, 0.16, RED, { at: [0, rope - y + 0.1, -2], turn: [0, (i * Math.PI) / 4, 0] })),
    rod(0.4, 0.5, 3.6, DARK, { at: [0, rope - y + 1.9, -2] }, 12), box(5, 1.4, 3.4, '#dfe4e4', { at: [0, rope - y + 3.6, -2] }),
    // Ticket counters, railings, lamps
    ...[-10.5, 10.5].flatMap((px) => [box(3.4, 1.1, 1.4, '#e4d9c0', { at: [px, 1.75, 5.2] }), box(3.6, 0.1, 1.6, '#8a5a3c', { at: [px, 2.35, 5.2] }), box(3.4, 0.6, 0.1, '#ffe7b8', { at: [px, 4.2, 5.6], surface: 'lamp' })]),
    ...[-1, 1].flatMap((side) => [box(8.6, 0.07, 0.07, DARK, { at: [side * 9.8, 2.2, -8.8] }), box(8.6, 0.05, 0.05, DARK, { at: [side * 9.8, 1.75, -8.8] }), ...Array.from({ length: 6 }, (_, i) => rod(0.035, 0.035, 1, DARK, { at: [side * (5.6 + i * 1.68), 1.7, -8.8] }, 6))]),
    ...[-7, 0, 7].flatMap((px) => [-4, 4].map((pz) => rod(0.42, 0.42, 0.08, '#fff3d6', { at: [px, 11.3, pz], surface: 'lamp' }, 14))),
  ]
  return move(parts, { at: [x, y, z] })
}

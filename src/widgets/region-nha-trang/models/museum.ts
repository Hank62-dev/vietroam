import type { BufferGeometry } from 'three'
import { ball, blob, box, capsule, move, ring, rod, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const CREAM = '#eecf83', TRIM = '#fbf3dd', TILE_RED = '#a8503a', SHUTTER = '#3f7068', BONE = '#e9dfc8'

const archWindow = (w: number, h: number): [number, number][] => [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.72], [w * 0.36, h * 0.89], [0, h], [-w * 0.36, h * 0.89], [-w / 2, h * 0.72]]

/** The colonial building in Cầu Đá: ochre walls, white frames, green shutters, a hipped roof of red tiles. Its door faces -z. */
export function museumHall([x, y, z]: Vec3, w: number, d: number, h: number): BufferGeometry[] {
  const front = -d / 2, parts: BufferGeometry[] = [
    box(w, h, 0.5, CREAM, { at: [0, h / 2, d / 2], surface: 'plaster' }), ...[-1, 1].map((side) => box(0.5, h, d, CREAM, { at: [(side * w) / 2, h / 2, 0], surface: 'plaster' })),
    ...[-1, 1].map((side) => box(w / 2 - 2, h, 0.5, CREAM, { at: [side * (w / 4 + 1), h / 2, front], surface: 'plaster' })), box(4, h - 3.2, 0.5, CREAM, { at: [0, 3.2 + (h - 3.2) / 2, front], surface: 'plaster' }),
    box(w + 0.7, 0.8, d + 0.7, '#b9ab8e', { at: [0, -0.21, 0], surface: 'plaster' }), box(w - 0.4, 0.8, d - 0.4, '#d9cbaa', { at: [0, -0.2, 0], surface: 'paving' }),
    box(w + 0.8, 0.35, d + 0.8, TRIM, { at: [0, h - 0.1, 0] }), box(w - 1, 0.1, d - 1, '#d9cba6', { at: [0, h - 0.35, 0], surface: 'planks' }),
    // Frame of the open door
    ...[-2.2, 2.2].map((px) => box(0.5, 3.4, 0.8, TRIM, { at: [px, 1.7, front] })), box(4.9, 0.4, 0.8, TRIM, { at: [0, 3.35, front] }),
  ]
  // Hipped roof
  const rise = 5, over = 1.2, ridge = w / 2 - d / 2 + 2, W = w / 2 + over, D = d / 2 + over, slope = Math.hypot(D, rise), tilt = Math.atan2(rise, D)
  for (const side of [-1, 1]) {
    const out = W - ridge, end = Math.hypot(out, rise)
    parts.push(
      ...move([slab([[-W, 0], [W, 0], [ridge, slope], [-ridge, slope]], 0.25, TILE_RED, { turn: [Math.PI / 2 - tilt, 0, 0], surface: 'roof' })], { at: [0, h, -side * D], turn: [0, side > 0 ? 0 : Math.PI, 0] }),
      ...move([slab([[-D, 0], [D, 0], [0, end]], 0.25, TILE_RED, { turn: [Math.PI / 2 - Math.atan2(rise, out), 0, 0], surface: 'roof' })], { at: [-side * W, h, 0], turn: [0, (side * Math.PI) / 2, 0] }),
    )
  }
  parts.push(rod(0.2, 0.2, ridge * 2, '#8a3f2d', { at: [0, h + rise, 0], turn: [0, 0, Math.PI / 2] }, 8))

  const window = () => [slab(archWindow(1.9, 3.4), 0.7, TRIM, {}), slab(archWindow(1.4, 3), 0.8, '#6f8f97', { at: [0, 0.14, 0], surface: 'glass' }), ...[-1, 1].map((side) => box(0.75, 2.4, 0.08, SHUTTER, { at: [side * 1.35, 1.35, -0.34], turn: [0, side * -0.35, 0], surface: 'planks' })), box(2.3, 0.18, 0.9, TRIM, { at: [0, -0.05, 0] })]
  for (const px of [-19, -14.4, -9.8, -5.2, 5.2, 9.8, 14.4, 19]) parts.push(...move(window(), { at: [px, 2.4, front] }))
  for (const side of [-1, 1]) for (const pz of [-8, -2.7, 2.7, 8]) parts.push(...move(window(), { at: [(side * w) / 2, 2.4, pz], turn: [0, (side * -Math.PI) / 2, 0] }))
  // Pillars beside the door, and lamps in the hall
  parts.push(...[-3.4, 3.4].flatMap((px) => [rod(0.32, 0.38, 6.4, TRIM, { at: [px, 3.2, front - 0.9] }, 14), box(1, 0.35, 1, TRIM, { at: [px, 6.4, front - 0.9] })]), box(8.6, 0.6, 1.9, TRIM, { at: [0, 6.85, front - 0.6] }), slab([[-4.5, 0], [4.5, 0], [0, 1.8]], 1.7, CREAM, { at: [0, 7.1, front - 0.6], surface: 'plaster' }))
  parts.push(...[-14, 0, 14].map((px) => ball(0.35, '#fff1cf', { at: [px, h - 1.1, 0], surface: 'lamp' }, 10)))
  return move(parts, { at: [x, y, z] })
}

/** A humpback skeleton, 18 m long, nose at -x, hanging from the ceiling at the height of its spine. */
export function whale([x, y, z]: Vec3): BufferGeometry[] {
  const arch = (s: number) => 0.35 * Math.sin(s * Math.PI) - 0.3 * s, parts: BufferGeometry[] = []
  // Skull: a wedge, two bowed jaw bones
  parts.push(slab([[-9, -0.35], [-4.6, 0.15], [-4.3, 0.6], [-4.9, 0.72], [-6.8, 0.32], [-9, -0.15]], 0.9, BONE), slab([[-5.4, -0.2], [-4.2, -0.1], [-4, 0.65], [-5.2, 0.7]], 1.9, BONE))
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const s = i / 8; parts.push(capsule(0.12, 0.52, BONE, { at: [-8.9 + s * 4.7, -0.75 + 0.25 * s, side * (0.15 + 1.05 * Math.sin(s * Math.PI * 0.62))], turn: [0, side * 0.42 * Math.cos(s * Math.PI * 0.75), Math.PI / 2] })) }
  for (let i = 0; i < 40; i++) {
    const s = i / 39, px = -3.9 + s * 12.8, size = 0.3 * (1 - s * 0.78), py = arch(s)
    parts.push(rod(size, size, 0.22, BONE, { at: [px, py, 0], turn: [0, 0, Math.PI / 2] }, 8), box(0.1, size * 2.1, 0.06, BONE, { at: [px, py + size * 1.4, 0], turn: [0, 0, -0.35] }))
    if (s > 0.36 && s < 0.85) parts.push(box(0.1, 0.05, size * 4.4, BONE, { at: [px, py, 0] }))
  }
  for (let i = 0; i < 14; i++) {
    const s = i / 13, px = -3.7 + i * 0.4, r = 1.05 + 0.4 * Math.sin(Math.min(s * 1.3, 1) * Math.PI) - s * 0.25
    for (const side of [-1, 1]) parts.push(ring(r, 0.05, BONE, { at: [px + 0.25, arch(i / 30) - r * 0.93, 0], turn: [0, Math.PI / 2 + (side > 0 ? 0 : Math.PI), 0.35] , scale: [0.92, 1.05, 1] }, 9, 1.75))
  }
  // Long flippers, the mark of a humpback
  for (const side of [-1, 1]) parts.push(...move([
    ball(0.42, BONE, { at: [0, 0, 0], scale: [1.2, 1.4, 0.25] }, 10), capsule(0.13, 0.5, BONE, { at: [0.1, -0.55, side * 0.15], turn: [side * 0.3, 0, 0] }), ...[-0.12, 0.14].map((k) => capsule(0.09, 1, BONE, { at: [0.25 + k, -1.35, side * 0.42], turn: [side * 0.35, 0, 0.12] })),
    ...[0, 1, 2, 3].flatMap((f) => Array.from({ length: 6 - Math.abs(f - 1) }, (_, j) => capsule(0.05, 0.22, BONE, { at: [0.12 + f * 0.17 + j * 0.05, -2.1 - j * 0.33, side * (0.68 + j * 0.13)], turn: [side * 0.38, 0, 0.12] }))),
  ], { at: [-3, -0.4, side * 0.95] }))
  // Wires
  for (const px of [-6, -2, 3, 7]) parts.push(rod(0.015, 0.015, 3.4, '#7c868b', { at: [px, 2, 0] }, 4))
  return move(parts, { at: [x, y, z] })
}

export const TANK = { w: 6, h: 3, d: 2.4 }
/** Base, frame, sand and coral of a fish tank. The water is drawn separately because it is see-through. */
export function tank([x, y, z]: Vec3, seed: number): BufferGeometry[] {
  const { w, h, d } = TANK, CORAL = ['#e2725b', '#f0b24a', '#c65b9c', '#7fb069', '#f3d9c0']
  return move([
    box(w + 0.2, 0.7, d + 0.2, '#35505a', { at: [0, 0.35, 0], surface: 'planks' }), box(w + 0.2, 0.22, d + 0.2, '#35505a', { at: [0, h - 0.1, 0] }), box(w - 0.2, 0.06, d - 0.2, '#e8f7ff', { at: [0, h - 0.24, 0], surface: 'lamp' }), box(w, h - 0.8, 0.1, '#1d5f78', { at: [0, 0.6 + (h - 0.8) / 2, d / 2 - 0.05], fade: '#58b3c9' }),
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.12, h, 0.12, '#35505a', { at: [(a * w) / 2, h / 2, (b * d) / 2] }))), box(w - 0.1, 0.25, d - 0.1, '#e2cf9f', { at: [0, 0.78, 0] }),
    ...Array.from({ length: 13 }, (_, i) => {
      const px = -2.5 + ((i * 1.9 + seed) % 5), pz = Math.sin(i * 4.1 + seed) * 0.75, color = CORAL[(i + seed) % 5]!
      return i % 3 === 0 ? blob(0.24 + (i % 4) * 0.06, color, { at: [px, 1.02, pz], scale: [1.2, 0.8, 1] }) : i % 3 === 1 ? rod(0.03, 0.09, 0.8 + (i % 4) * 0.18, color, { at: [px, 1.25, pz], turn: [Math.sin(i) * 0.3, 0, Math.cos(i) * 0.3] }, 6) : slab([[-0.35, 0], [0.35, 0], [0.5, 0.5], [0.2, 0.85], [-0.3, 0.75], [-0.5, 0.35]], 0.05, color, { at: [px, 0.9, pz], turn: [0, i, 0] })
    }),
  ], { at: [x, y, z] })
}

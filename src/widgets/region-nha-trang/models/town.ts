import type { BufferGeometry } from 'three'
import { box, move, rod } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const WHITE = '#efece2', DARK = '#4b555b'

/** Hotels and tube houses: windows come from the shader, balconies and roofs from here. The front faces -z. */
export function house([x, y, z]: Vec3, [w, h, d]: Vec3, paint: string, near: boolean, i: number): BufferGeometry[] {
  const parts = [
    box(w, h, d, paint, { at: [0, h / 2, 0], surface: 'facade' }), box(w + 0.5, 0.5, d + 0.5, WHITE, { at: [0, h + 0.1, 0] }),
    box(w * 0.34, 2.6, d * 0.4, paint, { at: [w * 0.2, h + 1.5, d * 0.1] }), box(w * 0.4, 0.25, d * 0.46, WHITE, { at: [w * 0.2, h + 2.9, d * 0.1] }),
    ...[0, 1].map((k) => rod(0.75, 0.75, 1.5, '#b9c3c8', { at: [-w * 0.26 + k * 1.9, h + 1.4, d * 0.2], turn: [0, 0, Math.PI / 2] }, 12)),
  ]
  if (near) {
    parts.push(box(w + 0.4, 0.24, 1.7, WHITE, { at: [0, 3.95, -d / 2 - 0.7] }))
    const wide = i % 3 === 0 ? w * 0.94 : w * 0.42
    for (let up = 7.3; up < h - 1; up += 3.3) for (const side of i % 3 === 0 ? [0] : [-0.26, 0.26]) parts.push(box(wide, 0.16, 1.1, WHITE, { at: [side * w, up, -d / 2 - 0.5] }), box(wide, 0.05, 0.05, DARK, { at: [side * w, up + 0.95, -d / 2 - 1.02] }))
  }
  return move(parts, { at: [x, y, z] })
}

/** Stone border and earth for a hedge, which grows in ui/Plants.tsx. */
export const planter = (at: Vec3, w: number, d: number): BufferGeometry[] => move([
  box(w + 0.3, 0.24, d + 0.3, '#b9b0a0', { at: [0, 0.12, 0], surface: 'concrete' }), box(w - 0.1, 0.56, d - 0.12, '#1c2a12', { at: [0, 0.34, 0] }),
], { at })

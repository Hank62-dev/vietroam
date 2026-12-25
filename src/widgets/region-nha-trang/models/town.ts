import type { BufferGeometry } from 'three'
import { ball, blob, box, copies, move, rod } from '@/shared/lib/mesh-kit'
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

/** A wide shade tree with a round crown in layers, 6 m high. */
const shadeTree = (dark: string, light: string) => [
  rod(0.14, 0.24, 3, '#6f5a45', { at: [0, 1.5, 0] }, 7), rod(0.07, 0.11, 1.7, '#6f5a45', { at: [0.5, 3.2, 0], turn: [0, 0, -0.7] }, 6), rod(0.07, 0.11, 1.7, '#6f5a45', { at: [-0.5, 3.1, 0.2], turn: [0.2, 0, 0.75] }, 6),
  ...([[0, 4.7, 0, 1.75], [1.35, 4.1, 0.3, 1.25], [-1.3, 4, -0.2, 1.3], [0.2, 4.1, 1.25, 1.2], [-0.1, 4.2, -1.3, 1.2], [0.5, 5.5, 0.1, 1.1]] as const).map(([x, y, z, r], i) => blob(r, dark, { at: [x, y, z], scale: [1, 0.72, 1], turn: [i, i * 2, 0], surface: 'leaves', fade: light })),
]
export const shadeTrees = (spots: Vec3[]) => copies(shadeTree('#3c6b2f', '#7fae48'), spots.map((at, i) => ({ at, turn: [0, i * 1.7, 0] as Vec3, scale: 0.85 + ((i * 7) % 5) * 0.09 })))

/** Frangipani: bare forked branches and tufts of leaves with white flowers, as in every temple yard. */
const frangipani = () => {
  const tips: Vec3[] = [[1.1, 2.9, 0.2], [-1, 3, 0.3], [0.2, 3.2, -1], [-0.3, 3.1, 1.1], [0.9, 3.3, -0.8], [-0.9, 3.4, -0.6], [0.1, 3.7, 0.1]]
  return [
    rod(0.13, 0.2, 1.5, '#9a8b7a', { at: [0, 0.75, 0] }, 7),
    ...tips.map(([x, y, z]) => { const long = Math.hypot(x, y - 1.4, z); return rod(0.05, 0.1, long, '#9a8b7a', { at: [x / 2, (y + 1.4) / 2, z / 2], turn: [Math.atan2(z, y - 1.4), 0, -Math.atan2(x, Math.hypot(y - 1.4, z))] }, 5) }),
    ...tips.flatMap(([x, y, z], i) => [blob(0.62, '#3f7a3a', { at: [x, y + 0.1, z], scale: [1, 0.55, 1], turn: [0, i, 0], surface: 'leaves', fade: '#7db04c' }), ...[0, 1, 2, 3].map((k) => ball(0.08, k % 2 ? '#fff8e4' : '#f7d9a0', { at: [x + Math.cos(k * 1.6 + i) * 0.4, y + 0.36, z + Math.sin(k * 1.6 + i) * 0.4], scale: [1, 0.5, 1] }, 6))]),
  ]
}
export const frangipanis = (spots: Vec3[]) => copies(frangipani(), spots.map((at, i) => ({ at, turn: [0, i * 2.1, 0] as Vec3, scale: 1 + (i % 3) * 0.15 })))

/** A clipped hedge with flowers. */
export const hedge = ([x, y, z]: Vec3, w: number, d: number, bloom: string): BufferGeometry[] => move([
  box(w, 0.6, d, '#4c7d38', { at: [0, 0.3, 0], fade: '#79a548' }), box(w + 0.3, 0.18, d + 0.3, '#cfc6b4', { at: [0, 0.09, 0] }),
  ...Array.from({ length: Math.round(w * 5) }, (_, i) => blob(0.07 + (i % 3) * 0.02, i % 4 ? bloom : '#fbe9d0', { at: [-w / 2 + 0.1 + i / 5, 0.6, Math.sin(i * 7) * d * 0.42], scale: [1, 0.7, 1] }, 0)),
], { at: [x, y, z] })

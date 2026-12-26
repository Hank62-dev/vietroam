import type { BufferGeometry } from 'three'
import type { Ground } from '@/shared/lib/world'
import type { Part } from './parts'

/** For the physics. */
export const groundOf = (geometry: BufferGeometry): Ground => {
  const index = geometry.getIndex(), positions = new Float32Array(geometry.getAttribute('position').array)
  return { positions, indices: index ? new Uint32Array(index.array) : Uint32Array.from({ length: positions.length / 3 }, (_, i) => i) }
}

/** Metres that paving may lie above the bare ground, and the smallest slab that counts, in square metres and across: a tread is no slab. A wide one may bridge a dip in the ground. */
const PAVED = { low: 0.01, high: 0.5, area: 0.7, across: 0.8, wide: 3, bridged: 0.75 }

/** Streets, squares and floors that lie a little above the ground, so that feet stand on them and not in them. */
export function pavingOf(parts: readonly Part[], height: (x: number, z: number) => number): Ground {
  const positions: number[] = [], lies = (x: number, y: number, z: number, high: number) => { const above = y - height(x, z); return above > PAVED.low && above < high }
  for (const { build } of parts) {
    const geometry = build(), at = geometry.getAttribute('position').array, index = geometry.getIndex()?.array, count = index?.length ?? at.length / 3
    for (let i = 0; i < count; i += 3) {
      const a = (index ? index[i]! : i) * 3, b = (index ? index[i + 1]! : i + 1) * 3, c = (index ? index[i + 2]! : i + 2) * 3
      const ax = at[a]!, ay = at[a + 1]!, az = at[a + 2]!, bx = at[b]! - ax, bz = at[b + 2]! - az, cx = at[c]! - ax, cz = at[c + 2]! - az, up = bz * cx - bx * cz
      if (up < PAVED.area * 2 || Math.max(Math.abs(at[b + 1]! - ay), Math.abs(at[c + 1]! - ay)) > Math.sqrt(up) * 0.4) continue
      if (up < PAVED.across * Math.max(Math.hypot(bx, bz), Math.hypot(cx, cz), Math.hypot(bx - cx, bz - cz))) continue
      const inside = (x: number, y: number, z: number) => lies(x, y, z, PAVED.high), corners = [inside(ax, ay, az), inside(at[b]!, at[b + 1]!, at[b + 2]!), inside(at[c]!, at[c + 1]!, at[c + 2]!)]
      // The end of a quay or a road above a cliff reaches out over nothing, so a wide slab only has to begin on the ground.
      const there = up > PAVED.wide * 2 ? corners.some(Boolean) || lies(ax + (bx + cx) / 3, ay, az + (bz + cz) / 3, PAVED.bridged) : corners.every(Boolean)
      if (there) positions.push(ax, ay, az, at[b]!, at[b + 1]!, at[b + 2]!, at[c]!, at[c + 1]!, at[c + 2]!)
    }
  }
  return { positions: new Float32Array(positions), indices: Uint32Array.from({ length: positions.length / 3 }, (_, i) => i) }
}

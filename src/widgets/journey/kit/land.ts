import { BufferAttribute, BufferGeometry, Color, Float32BufferAttribute, PlaneGeometry } from 'three'
import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import type { Ground, Vec3 } from '@/shared/lib/world'
import type { Part } from '@/shared/nature/lib/parts'
import { bakePlace, describePlace, type Lamp, type PlaceSettings } from '@/shared/nature/lib/place-map'

/** The ground and the water of a destination: 1 unit = 1 metre, the water is at y = 0. */
export interface LandPlan extends Omit<PlaceSettings, 'wild' | 'murk' | 'shallows' | 'deep' | 'haze' | 'underWater'>, Partial<Pick<PlaceSettings, 'murk' | 'shallows' | 'deep' | 'haze' | 'underWater'>> {
  /** Length of a cell of the mesh one walks on. */
  cell: number
  /** How far the land goes on around it. */
  far: number
  /** Height of dry land. Near the water it goes down by itself. */
  dry: (x: number, z: number) => number
  /** Metres over which the bank rises. */
  bank: number
  /** Depth of the water. */
  bed: number
  paint: (x: number, y: number, z: number, off: number) => string | Color
  wild?: PlaceSettings['wild']
  /** Height of land beyond the square, where the pictures only know open water. */
  isles?: (x: number, z: number) => number
}

export interface Land {
  plan: LandPlan
  height: (x: number, z: number) => number
  /** Of the sea or of a river, whichever is nearer. */
  offShore: (x: number, z: number) => number
  /** The mesh one walks on, and what surrounds it. `coarse` leaves out points. */
  near: (coarse?: number) => BufferGeometry
  around: () => BufferGeometry
  bake: (lamps: readonly Lamp[]) => void
}

export function createLand(plan: LandPlan): Land {
  const { middle: [mx, mz], half, bed, bank, beach, far, cell } = plan, edge = half - 2, wild = plan.wild ?? (() => 0)
  // Shaders read the shore from a picture, which goes on as it is at its edge.
  const kept = (read: (x: number, z: number) => number) => (x: number, z: number) => read(clamp(x, mx - edge, mx + edge), clamp(z, mz - edge, mz + edge))
  const sea = kept(plan.offShore), river = plan.river && kept(plan.river), offShore = river ? (x: number, z: number) => Math.max(sea(x, z), river(x, z)) : sea
  const settings: PlaceSettings = { murk: 0.5, shallows: [0.05, 0.085, 0.045], deep: [0.03, 0.055, 0.032], haze: [0.0006, 0.0007, 0.00088], underWater: [0.03, 0.09, 0.06], ...plan, offShore: sea, river, wild }
  describePlace(settings)
  const height = (x: number, z: number) => {
    const off = offShore(x, z), isle = plan.isles?.(x, z) ?? 0
    if (isle > 0) return Math.max(isle, off > 0 ? 0 : plan.dry(x, z))
    if (off > 0) return -bed * (beach && sea(x, z) > 0 ? clamp((off * 0.09) / bed, 0, 1) : smoothstep(0, bed * 1.6, off))
    return plan.dry(x, z) * clamp(-off / bank, 0, 1) ** 0.6
  }
  const finish = (geometry: BufferGeometry, sunk: (i: number) => number = () => 0) => {
    const position = geometry.getAttribute('position'), colors: number[] = [], color = new Color()
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), z = position.getZ(i), y = height(x, z)
      position.setY(i, y - sunk(i))
      color.set(plan.paint(x, y, z, offShore(x, z)))
      colors.push(color.r, color.g, color.b)
    }
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    return geometry
  }
  return {
    plan, height, offShore,
    near: (coarse = 1) => { const cells = Math.round((half * 2) / (cell * coarse)); return finish(new PlaneGeometry(half * 2, half * 2, cells, cells).rotateX(-Math.PI / 2).translate(mx, 0, mz)) },
    around() {
      // Squares that get bigger and bigger. The first lies hidden just inside the edge of the near mesh.
      const SIDE = 56, sizes = [half * 0.985]
      while (sizes.at(-1)! < far) sizes.push(sizes.at(-1)! * 1.05)
      const at: number[] = [], index: number[] = [], count = SIDE * 4
      for (const size of sizes) for (let i = 0; i < count; i++) {
        const side = Math.floor(i / SIDE), t = ((i % SIDE) / SIDE) * 2 - 1, [x, z] = ([[t, -1], [1, t], [-t, 1], [-1, -t]] as const)[side]!
        at.push(mx + x * size, 0, mz + z * size)
      }
      for (let k = 0; k + 1 < sizes.length; k++) for (let i = 0; i < count; i++) { const a = k * count + i, b = k * count + ((i + 1) % count); index.push(a, b, a + count, b, b + count, a + count) }
      const ring = new BufferGeometry()
      ring.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
      ring.setIndex(index)
      return finish(ring, (i) => (i < count ? 0.6 : 0))
    },
    bake: (lamps) => bakePlace(settings, height, lamps),
  }
}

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

/** Distance to a line through points, how far along the nearest place is, and its height. */
export function wayAt(points: readonly Vec3[]) {
  let sum = 0
  const legs = points.slice(1).map((to, i) => { const from = points[i]!, dx = to[0] - from[0], dz = to[2] - from[2], long = Math.hypot(dx, dz), start = sum; sum += long; return { from, to, dx, dz, long, start } })
  return (x: number, z: number) => {
    let away = Infinity, y = 0, along = 0
    for (const { from, to, dx, dz, long, start } of legs) {
      const share = long ? clamp(((x - from[0]) * dx + (z - from[2]) * dz) / (long * long), 0, 1) : 0, d = Math.hypot(x - from[0] - dx * share, z - from[2] - dz * share)
      if (d < away) { away = d; y = lerp(from[1], to[1], share); along = start + share * long }
    }
    return { away, y, along }
  }
}
/** Two distances to a shore melt into one, without a corner. For water: the greater one counts. */
export function either(a: number, b: number, soft = 8) {
  const share = clamp(0.5 + (0.5 * (a - b)) / soft, 0, 1)
  return lerp(b, a, share) + soft * share * (1 - share)
}
/** Metres inside a pond. */
export const pond = (x: number, z: number, cx: number, cz: number, rx: number, rz: number) => { const dx = (x - cx) / rx, dz = (z - cz) / rz; return (1 - Math.hypot(dx, dz)) * Math.min(rx, rz) }

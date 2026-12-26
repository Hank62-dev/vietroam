import type { BufferGeometry } from 'three'

type Flat = [number, number]
interface Face { corners: number[][]; normal: number[]; flat: Flat[]; box: [left: number, right: number, low: number, high: number]; color: string }

const area = (shape: readonly Flat[]) => shape.reduce((sum, [x, y], i) => { const [u, v] = shape[(i + 1) % shape.length]!; return sum + x * v - u * y }, 0) / 2
const leftTurning = (shape: Flat[]) => (area(shape) < 0 ? [...shape].reverse() : shape)
/** Square metres that two triangles in one plane share. */
function shared(one: Flat[], other: Flat[]): number {
  const edge = leftTurning(other)
  let rest = leftTurning(one)
  for (let i = 0; i < 3 && rest.length > 2; i++) {
    const [px, py] = edge[i]!, [qx, qy] = edge[(i + 1) % 3]!, inside = ([x, y]: Flat) => (qx - px) * (y - py) - (qy - py) * (x - px)
    rest = rest.flatMap((from, k): Flat[] => {
      const to = rest[(k + 1) % rest.length]!, a = inside(from), b = inside(to), t = a / (a - b)
      return [...(a >= 0 ? [from] : []), ...(a * b < 0 ? [[from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t] as Flat] : [])]
    })
  }
  return rest.length > 2 ? Math.abs(area(rest)) : 0
}

/**
 * Faces of different colours that lie in one plane and look the same way: the graphics card cannot tell which one is in front,
 * and they flicker as one walks past. Says which colours meet where, for every pair that shares more than `least` square metres.
 */
export function flickers(geometries: readonly BufferGeometry[], least: number): string[] {
  const planes = new Map<string, Face[]>()
  for (const geometry of geometries) {
    const position = geometry.getAttribute('position'), paint = geometry.getAttribute('color'), { index } = geometry, count = index?.count ?? position.count
    for (let i = 0; i + 2 < count; i += 3) {
      const at = [i, i + 1, i + 2].map((k) => index?.getX(k) ?? k), corners = at.map((k) => [position.getX(k), position.getY(k), position.getZ(k)]), [a, b, c] = corners as [number[], number[], number[]]
      const u = b.map((v, k) => v - a[k]!), w = c.map((v, k) => v - a[k]!), cross = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!], long = Math.hypot(...cross)
      // Crumbs, and what one only sees from below
      if (long < 0.03 || cross[1]! / long < -0.7) continue
      const normal = cross.map((v) => v / long), [nx, ny, nz] = normal.map(Math.abs) as [number, number, number], away = normal.reduce((sum, v, k) => sum + v * a[k]!, 0)
      const flat = corners.map(([x, y, z]) => (ny > 0.6 ? [x, z] : nx > nz ? [z, y] : [x, y]) as Flat), xs = flat.map(([x]) => x), ys = flat.map(([, y]) => y)
      const key = [...normal.map((v) => Math.round(v * 200)), Math.round(away * 400)].join(), face: Face = { corners, normal, flat, box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], color: [paint.getX(at[0]!), paint.getY(at[0]!), paint.getZ(at[0]!)].map((v) => v.toFixed(2)).join('/') }
      const list = planes.get(key)
      if (list) list.push(face); else planes.set(key, [face])
    }
  }
  const found = new Map<string, { size: number; at: number[]; to: number[] }>()
  for (const faces of planes.values()) {
    faces.sort((one, other) => one.box[0] - other.box[0])
    faces.forEach((one, i) => {
      for (let k = i + 1; k < faces.length && faces[k]!.box[0] < one.box[1]; k++) {
        const other = faces[k]!
        if (one.color === other.color || one.box[3] <= other.box[2] || other.box[3] <= one.box[2]) continue
        if (other.corners.some((corner) => Math.abs(corner.reduce((sum, v, n) => sum + (v - one.corners[0]![n]!) * one.normal[n]!, 0)) > 0.003)) continue
        const size = shared(one.flat, other.flat), pair = [one.color, other.color].sort().join(' and '), so = found.get(pair)
        if (size > 0.01) found.set(pair, { size: (so?.size ?? 0) + size, at: so?.at ?? one.corners[0]!, to: so?.to ?? one.normal })
      }
    })
  }
  return [...found].filter(([, { size }]) => size > least).map(([pair, { size, at, to }]) => `${pair}: ${size.toFixed(1)} m² near ${at.map((v) => v.toFixed(1)).join(' ')}, facing ${to.map((v) => v.toFixed(1)).join(' ')}`)
}

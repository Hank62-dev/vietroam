import { Box3, BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, Euler, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, Matrix4, Quaternion, Shape, Sphere, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Vec3 } from './world'

// Small building set: coloured pieces that melt into one mesh, so that a whole object costs a single draw call.

/** What a piece is made of. A shader that knows these numbers draws the pattern; any other one ignores them. */
export const SURFACE = { plain: 0, brick: 1, planks: 2, paving: 3, facade: 4, plaster: 5, roof: 6, lamp: 7, asphalt: 8, leaves: 9, stripes: 10, glass: 11, steel: 12, broth: 13, bark: 14, trunk: 15, concrete: 16 } as const
export type Surface = keyof typeof SURFACE

interface Place {
  at?: Vec3
  turn?: Vec3
  scale?: Vec3 | number
  surface?: Surface
  /** Another colour that takes over towards the top. */
  fade?: string
}

const matrix = new Matrix4(), quaternion = new Quaternion(), euler = new Euler(), origin = new Vector3(), size = new Vector3()
const compose = ({ at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }: Place) => {
  size.set(...(typeof scale === 'number' ? [scale, scale, scale] as Vec3 : scale))
  return matrix.compose(origin.set(...at), quaternion.setFromEuler(euler.set(...turn)), size)
}

/** Paints a geometry and puts it in place. Its `uv` has to be in metres for patterns to have the right size. */
export function piece(geometry: BufferGeometry, color: string, place: Place = {}): BufferGeometry {
  const result = geometry.index ? geometry.toNonIndexed() : geometry
  const { count } = result.getAttribute('position'), positions = result.getAttribute('position'), uv = result.getAttribute('uv')
  const from = new Color(color), to = new Color(place.fade ?? color), mixed = new Color(), colors = new Float32Array(count * 3), surface = new Float32Array(count * 3)
  result.computeBoundingBox()
  const { min, max } = result.boundingBox!, type = SURFACE[place.surface ?? 'plain']
  for (let i = 0; i < count; i++) {
    mixed.lerpColors(from, to, place.fade ? (positions.getY(i) - min.y) / (max.y - min.y || 1) : 0).toArray(colors, i * 3)
    // Walls have windows, their tops do not.
    surface[i * 3] = place.surface === 'facade' && Math.abs(result.getAttribute('normal').getY(i)) > 0.5 ? 0 : type
    if (uv) { surface[i * 3 + 1] = uv.getX(i); surface[i * 3 + 2] = uv.getY(i) }
  }
  result.deleteAttribute('uv')
  result.applyMatrix4(compose(place))
  result.setAttribute('color', new BufferAttribute(colors, 3))
  result.setAttribute('surface', new BufferAttribute(surface, 3))
  return result
}

/** Turns unit uv into metres; u is 0 in the middle, v is 0 at the bottom. */
function measure(geometry: BufferGeometry, width: (vertex: number) => number, height: (vertex: number) => number) {
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * width(i), uv.getY(i) * height(i))
  return geometry
}

export const merge = (pieces: BufferGeometry[]) => mergeGeometries(pieces)!
/** The same shape in strips of `width` metres along x, so that the camera can skip those out of sight. The vertices are shared. */
export function strips(whole: BufferGeometry, width: number): BufferGeometry[] {
  const { index } = whole, position = whole.getAttribute('position'), count = index?.count ?? position.count, corner = (i: number) => index?.getX(i) ?? i
  const corners = new Map<number, number[]>()
  for (let i = 0; i < count; i += 3) {
    const abc = [corner(i), corner(i + 1), corner(i + 2)], key = Math.floor((position.getX(abc[0]!) + position.getX(abc[1]!) + position.getX(abc[2]!)) / 3 / width)
    if (!corners.has(key)) corners.set(key, [])
    corners.get(key)!.push(...abc)
  }
  return [...corners.values()].map((list) => {
    const strip = new BufferGeometry(), around = new Box3()
    for (const [name, attribute] of Object.entries(whole.attributes)) strip.setAttribute(name, attribute)
    strip.setIndex(list)
    for (const i of list) around.expandByPoint(origin.fromBufferAttribute(position, i))
    strip.boundingBox = around
    strip.boundingSphere = around.getBoundingSphere(new Sphere())
    return strip
  })
}
/** Moves finished pieces together, as one object. */
export const move = (pieces: BufferGeometry[], place: Place) => { for (const part of pieces) part.applyMatrix4(compose(place)); return pieces }
/** The same object in several places. */
export const copies = (pieces: BufferGeometry[], places: Place[]) => { const whole = merge(pieces); return places.map((place) => whole.clone().applyMatrix4(compose(place))) }

export const box = (w: number, h: number, d: number, color: string, place?: Place) =>
  // Corners 0 to 7 belong to the sides, 8 to 15 to top and bottom, the rest to front and back.
  piece(measure(new BoxGeometry(w, h, d), (i) => (i < 8 ? d : w), (i) => (i >= 8 && i < 16 ? d : h)), color, place)
/** A box with rounded edges, for cloth and leather. */
export const soft = (w: number, h: number, d: number, color: string, place?: Place, radius = Math.min(w, h, d) * 0.35) => piece(new RoundedBoxGeometry(w, h, d, 1, radius), color, place)
export const ball = (radius: number, color: string, place?: Place, detail = 12) => piece(new SphereGeometry(radius, detail, Math.round(detail * 0.7)), color, place)
export const blob = (radius: number, color: string, place?: Place, detail = 1) => piece(new IcosahedronGeometry(radius, detail), color, place)
export const capsule = (radius: number, length: number, color: string, place?: Place) => piece(new CapsuleGeometry(radius, length, 3, 8), color, place)
export const cone = (radius: number, height: number, color: string, place?: Place, sides = 16) => piece(measure(new ConeGeometry(radius, height, sides), () => 2 * Math.PI * radius, () => height), color, place)
export const rod = (top: number, bottom: number, height: number, color: string, place?: Place, sides = 10) =>
  piece(measure(new CylinderGeometry(top, bottom, height, sides), () => 2 * Math.PI * Math.max(top, bottom), () => height), color, place)
export const ring = (radius: number, tube: number, color: string, place?: Place, sides = 24, arc = Math.PI * 2) => piece(new TorusGeometry(radius, tube, 6, sides, arc), color, place)

/** An outline of radius and height, turned around the y axis like on a potter's wheel. */
export const turned = (outline: [radius: number, height: number][], color: string, place?: Place, sides = 24) => piece(new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), sides), color, place)

/** A flat outline in x and y with a thickness in z, centred on z. */
export function slab(outline: [x: number, y: number][], depth: number, color: string, place?: Place) {
  const geometry = new ExtrudeGeometry(new Shape(outline.map(([x, y]) => ({ x, y }) as never)), { depth, bevelEnabled: false, steps: 1 })
  return piece(geometry.translate(0, 0, -depth / 2), color, place)
}

/** A skin over a row of cross-sections that all have the same number of points. Turning the order of the points shows its other side. */
export function loft(sections: Vec3[][], color: string, place?: Place) {
  const across = sections[0]!.length, positions = sections.flat(2), uv: number[] = [], index: number[] = []
  for (const [i, section] of sections.entries()) for (let j = 0; j < section.length; j++) uv.push(j / across, i / sections.length)
  for (let i = 0; i + 1 < sections.length; i++) {
    for (let j = 0; j + 1 < across; j++) {
      const a = i * across + j, b = a + 1
      index.push(a, b, a + across, b, b + across, a + across)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return piece(geometry, color, place)
}

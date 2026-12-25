import { BoxGeometry, BufferAttribute, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, Euler, Matrix4, Quaternion, SphereGeometry, Vector3, type BufferGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Vec3 } from './world'

// Small building set: coloured pieces that melt into one mesh, so that a whole object costs a single draw call.

interface Place { at?: Vec3; turn?: Vec3; scale?: Vec3 | number }

const matrix = new Matrix4(), quaternion = new Quaternion(), euler = new Euler(), origin = new Vector3(), size = new Vector3()

export function piece(geometry: BufferGeometry, color: string, { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }: Place = {}): BufferGeometry {
  const result = geometry.index ? geometry.toNonIndexed() : geometry
  result.deleteAttribute('uv')
  size.set(...(typeof scale === 'number' ? [scale, scale, scale] as Vec3 : scale))
  result.applyMatrix4(matrix.compose(origin.set(...at), quaternion.setFromEuler(euler.set(...turn)), size))
  const { r, g, b } = new Color(color), count = result.getAttribute('position').count, colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
  result.setAttribute('color', new BufferAttribute(colors, 3))
  return result
}

export const merge = (pieces: BufferGeometry[]) => mergeGeometries(pieces)!

export const box = (w: number, h: number, d: number, color: string, place?: Place) => piece(new BoxGeometry(w, h, d), color, place)
/** A box with rounded edges, for cloth and leather. */
export const soft = (w: number, h: number, d: number, color: string, place?: Place, radius = Math.min(w, h, d) * 0.35) => piece(new RoundedBoxGeometry(w, h, d, 1, radius), color, place)
export const ball = (radius: number, color: string, place?: Place, detail = 12) => piece(new SphereGeometry(radius, detail, Math.round(detail * 0.7)), color, place)
export const capsule = (radius: number, length: number, color: string, place?: Place) => piece(new CapsuleGeometry(radius, length, 3, 8), color, place)
export const cone = (radius: number, height: number, color: string, place?: Place, sides = 16) => piece(new ConeGeometry(radius, height, sides), color, place)
export const rod = (top: number, bottom: number, height: number, color: string, place?: Place, sides = 10) => piece(new CylinderGeometry(top, bottom, height, sides), color, place)

import { BufferAttribute, BufferGeometry, type BufferGeometry as Geometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'

const TAU = Math.PI * 2

/** One stone that has dripped down from the ceiling (long < 0) or grown up from the floor. */
export function drip([x, y, z]: Vec3, thick: number, long: number, seed: number): Geometry {
  const around = 9, rows = 8, positions: number[] = [], index: number[] = []
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, r = thick * ((1 - t) ** (long < 0 ? 1.25 : 0.75) + 0.03) * (0.8 + 0.5 * noise2(t * 5 + seed, seed)) + (j === 0 ? thick * 0.7 : 0)
    for (let i = 0; i < around; i++) { const angle = (i / around) * TAU, own = r * (0.8 + 0.4 * noise2(i * 1.7 + seed, t * 2)); positions.push(x + Math.cos(angle) * own + t * 0.15 * thick * Math.sin(seed), y + long * t, z + Math.sin(angle) * own) }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) { const a = j * around + i, b = j * around + ((i + 1) % around); if (long < 0) index.push(a, b, a + around, b, b + around, a + around); else index.push(a, a + around, b, b, a + around, b + around) }
  const stone = new BufferGeometry()
  stone.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  stone.setIndex(index)
  stone.computeVertexNormals()
  return stone
}

/** Thin folds of stone that hang along a line, like cloth. */
export function curtain(from: Vec3, to: Vec3, deep: number, seed: number): Geometry {
  const across = 26, rows = 7, positions: number[] = [], index: number[] = [], dx = to[0] - from[0], dz = to[2] - from[2], long = Math.hypot(dx, dz)
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= across; i++) {
    const s = i / across, t = j / rows, fold = Math.sin(s * long * 3.2 + seed) * 0.22 * (0.4 + t) + (noise2(s * 6 + seed, t * 2) - 0.5) * 0.3, drop = deep * t * (0.55 + 0.6 * noise2(s * 9 + seed, 3)) * Math.sin(Math.PI * Math.min(s * 1.05 + 0.02, 1)) ** 0.35
    positions.push(from[0] + dx * s - (dz / long) * fold, from[1] + (to[1] - from[1]) * s - drop, from[2] + dz * s + (dx / long) * fold)
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < across; i++) { const a = j * (across + 1) + i, b = a + 1, c = a + across + 1, d = c + 1; index.push(a, b, c, b, d, c) }
  const sheet = new BufferGeometry()
  sheet.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  sheet.setIndex(index)
  sheet.computeVertexNormals()
  const back = sheet.clone()
  back.setIndex(index.map((_, i) => index[i - (i % 3) + (2 - (i % 3))]!))
  back.computeVertexNormals()
  return mergeGeometries([sheet, back])!
}

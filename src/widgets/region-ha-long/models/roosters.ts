import { BufferAttribute, BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { noise2 } from '@/shared/lib/noise'
import { lerp } from '@/shared/lib/math'

/** Height, how far the stone leans towards the other one, half its width along that line, and half across. */
type Slice = [y: number, lean: number, half: number, deep: number]
/** The cock stands upright with its beak out; the hen crouches in front of it. The sea has nearly eaten through their feet. */
const COCK: Slice[] = [[-8, 0, 3.4, 3], [-1, 0, 2.9, 2.5], [0.9, 0.1, 1.9, 1.7], [2.2, -0.1, 2.5, 2.1], [4, -0.7, 3.7, 2.7], [5.8, -0.9, 4, 2.8], [7.4, -0.1, 3.3, 2.4], [8.8, 0.9, 2.3, 1.9], [10, 1.7, 1.7, 1.5], [11, 2.3, 1.7, 1.2], [11.8, 2.1, 1.1, 0.9], [12.4, 1.8, 0.4, 0.4]]
const HEN: Slice[] = [[-8, 0, 3.2, 3], [-1, 0, 2.7, 2.4], [0.9, 0, 1.8, 1.7], [2.1, 0.1, 2.4, 2.1], [3.6, -0.4, 3.9, 2.7], [5.2, -1.1, 4.4, 2.7], [6.6, -0.8, 3.7, 2.3], [7.7, 0.9, 2.1, 1.7], [8.7, 1.9, 1.5, 1.3], [9.5, 2.3, 1.4, 1], [10.2, 2, 0.8, 0.7], [10.6, 1.8, 0.3, 0.3]]

function stone(slices: Slice[], x: number, way: 1 | -1, seed: number): BufferGeometry {
  const AROUND = 44, UP = 56, positions: number[] = [], index: number[] = []
  for (let j = 0; j <= UP; j++) {
    const u = (j / UP) * (slices.length - 1), k = Math.min(Math.floor(u), slices.length - 2), t = u - k, s = t * t * (3 - 2 * t), [y, lean, half, deep] = [0, 1, 2, 3].map((n) => lerp(slices[k]![n]!, slices[k + 1]![n]!, n ? s : t)) as Slice
    for (let i = 0; i < AROUND; i++) {
      const angle = (i / AROUND) * Math.PI * 2, c = Math.cos(angle), sn = Math.sin(angle), rough = 1 + (noise2(c * 2.2 + seed, sn * 2.2 + y * 0.35) - 0.5) * 0.4 + (noise2(c * 5 + seed, sn * 5 + y * 1.3) - 0.5) * 0.2, layer = (noise2(seed, y * 1.9) - 0.5) * 0.35
      positions.push(x + way * (lean + c * (half * rough + layer)), y, sn * (deep * rough + layer))
    }
  }
  positions.push(x + way * slices.at(-1)![1], slices.at(-1)![0] + 0.2, 0)
  for (let j = 0; j < UP; j++) for (let i = 0; i < AROUND; i++) {
    const a = j * AROUND + i, b = j * AROUND + ((i + 1) % AROUND), four = way > 0 ? [a, a + AROUND, b, b, a + AROUND, b + AROUND] : [a, b, a + AROUND, b, b + AROUND, a + AROUND]
    index.push(...four)
  }
  for (let i = 0; i < AROUND; i++) { const a = UP * AROUND + i, b = UP * AROUND + ((i + 1) % AROUND), top = (UP + 1) * AROUND; index.push(...(way > 0 ? [a, top, b] : [a, b, top])) }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** Two rocks that face each other over a few metres of water. */
export const roosters = () => mergeGeometries([stone(COCK, -6, 1, 2.3), stone(HEN, 6, -1, 8.1)])!

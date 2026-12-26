import { IcosahedronGeometry, Float32BufferAttribute, type BufferGeometry } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { piece, type Place } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'

/** A rock as the weather leaves it: about `size` metres from the middle outwards, with broken faces and rounded edges. The same seed is always the same rock. */
export function boulder(size: number, seed: number, color: string, place: Place = {}, detail = 3): BufferGeometry {
  const ball = mergeVertices(new IcosahedronGeometry(1, detail).deleteAttribute('uv').deleteAttribute('normal')), at = ball.getAttribute('position'), uv: number[] = []
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i), broad = noise2(x * 1.25 + seed * 3.1, y * 1.25 + z * 0.9 + 20) - 0.5, side = noise2(z * 1.5 - seed * 1.7, x * 1.1 - y * 0.8 + 40) - 0.5, fine = noise2(x * 4.1 + seed, z * 3.7 + y * 4.3) - 0.5
    // Steps in the noise become ledges and faces.
    const push = 0.94 + broad * 0.62 + Math.round(side * 5) * 0.075 + fine * 0.12
    at.setXYZ(i, x * push * size, y * push * size, z * push * size)
    uv.push((x * 0.8 + z * 0.7) * size, (y + z * 0.25) * size)
  }
  ball.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  ball.computeVertexNormals()
  return piece(ball, color, { surface: 'rock', ...place })
}

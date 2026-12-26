import type { BufferGeometry } from 'three'
import type { Ground, WorldShape } from '@/shared/lib/world'
import { TRUNK, trunks } from '@/shared/nature/lib/trunks'
import { createHonTreGeometry, createMainlandGeometry, createSeaBedGeometry } from './land-geometry'
import { BLOCKS } from './layout'
import { FRANGIPANIS, SHADE_TREES } from './plants'

const ground = (geometry: BufferGeometry): Ground => ({
  positions: new Float32Array(geometry.getAttribute('position').array),
  indices: new Uint32Array(geometry.getIndex()!.array),
})

/** Physics uses the same meshes that are drawn, so feet always meet the picture. */
export function createLand() {
  const mainland = createMainlandGeometry(), honTre = createHonTreGeometry(), seaBed = createSeaBedGeometry()
  const shape: WorldShape = { grounds: [ground(mainland), ground(honTre), ground(seaBed)], blocks: [...BLOCKS, ...trunks(SHADE_TREES, TRUNK.shade), ...trunks(FRANGIPANIS, TRUNK.frangipani)], edge: { x: [-450, 700], z: [-1250, 296] } }
  return { mainland, honTre, seaBed, shape }
}

export const nhaTrangLand = createLand()
export const nhaTrangShape = nhaTrangLand.shape

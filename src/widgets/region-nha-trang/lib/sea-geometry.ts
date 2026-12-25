import { PlaneGeometry } from 'three'

const HALF = 1200

/** Sea surface with small triangles near the beach and large ones at the horizon. */
export function createSeaGeometry(segments = 140) {
  const geometry = new PlaneGeometry(2, 2, segments, segments).rotateX(-Math.PI / 2), position = geometry.getAttribute('position')
  const spread = (t: number) => Math.sign(t) * Math.abs(t) ** 2.2 * HALF
  for (let i = 0; i < position.count; i++) position.setXYZ(i, spread(position.getX(i)), 0, spread(position.getZ(i)))
  return geometry
}

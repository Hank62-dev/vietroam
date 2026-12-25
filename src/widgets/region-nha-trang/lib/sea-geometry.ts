import { PlaneGeometry } from 'three'

const HALF = 3400

/** Sea surface whose triangles are a few hands wide in front of the camera and large at the horizon. */
export function createSeaGeometry(segments = 240) {
  const geometry = new PlaneGeometry(2, 2, segments, segments).rotateX(-Math.PI / 2), position = geometry.getAttribute('position')
  const spread = (t: number) => Math.sign(t) * (0.016 * Math.abs(t) + 0.984 * Math.abs(t) ** 4.2) * HALF
  for (let i = 0; i < position.count; i++) position.setXYZ(i, spread(position.getX(i)), 0, spread(position.getZ(i)))
  return geometry
}

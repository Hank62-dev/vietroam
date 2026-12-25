import { Color, Float32BufferAttribute, PlaneGeometry, type BufferGeometry } from 'three'
import { fbm2 } from '@/shared/lib/noise'
import { sandHeight } from './terrain'

/** Flat grid on the x-z plane whose heights and colours come from a function of the position. */
function land(width: number, depth: number, columns: number, rows: number, at: (x: number, z: number, color: Color) => number): BufferGeometry {
  const geometry = new PlaneGeometry(width, depth, columns, rows).rotateX(-Math.PI / 2)
  const position = geometry.getAttribute('position'), colors: number[] = [], color = new Color()
  for (let i = 0; i < position.count; i++) {
    position.setY(i, at(position.getX(i), position.getZ(i), color))
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

const DRY = new Color('#ecd9ad'), WET = new Color('#b99a6b'), GRASS = new Color('#7f9a4a')

export const createBeachGeometry = () => land(700, 120, 200, 60, (x, z, color) => {
  const y = sandHeight(x, z)
  color.lerpColors(WET, DRY, Math.min(Math.max((y - 0.05) / 0.45, 0), 1))
  if (z > 32) color.lerp(GRASS, Math.min((z - 32) / 8, 1) * 0.85)
  return y
})

const FOREST = new Color('#2f6340'), SUNNY = new Color('#7fa356'), ROCK = new Color('#8b8168')

/** A forested island: tallest in the middle, sinking below the sea at its edges. */
export const createIslandGeometry = (width: number, depth: number, height: number, seed: number) => land(width, depth, 90, 40, (x, z, color) => {
  const u = x / (width / 2), v = z / (depth / 2)
  const mound = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v)
  const rough = fbm2(x * 0.018 + seed, z * 0.018 + seed, 5)
  const y = height * Math.pow(mound, 0.8) * (0.3 + 1.1 * rough) - 3
  color.lerpColors(FOREST, SUNNY, fbm2(x * 0.06 + seed, z * 0.06, 3))
  if (y < 3) color.lerp(ROCK, 0.8)
  return y
})

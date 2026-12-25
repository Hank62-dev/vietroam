import { Color, Float32BufferAttribute, PlaneGeometry, type BufferGeometry } from 'three'
import { fbm2 } from '@/shared/lib/noise'
import { groundHeight, ISLAND, ISLAND_PLAZA, islandHeight, moundHeight, shoreZ } from './terrain'

interface Area { x?: number; z?: number; width: number; depth: number; columns: number; rows: number }

/** Grid on the x-z plane whose heights and colours come from a function of the world position. */
function land({ x = 0, z = 0, width, depth, columns, rows }: Area, at: (x: number, z: number, color: Color) => number): BufferGeometry {
  const geometry = new PlaneGeometry(width, depth, columns, rows).rotateX(-Math.PI / 2).translate(x, 0, z)
  const position = geometry.getAttribute('position'), colors: number[] = [], color = new Color()
  for (let i = 0; i < position.count; i++) {
    position.setY(i, at(position.getX(i), position.getZ(i), color))
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

const DRY = new Color('#ecd9ad'), WET = new Color('#b99a6b'), GRASS = new Color('#7f9a4a'), FOREST = new Color('#2f6340'), SUNNY = new Color('#7fa356'), ROCK = new Color('#8b8168')
const share = (value: number) => Math.min(Math.max(value, 0), 1)

const forest = (color: Color, x: number, z: number, seed: number) => color.lerpColors(FOREST, SUNNY, fbm2(x * 0.05 + seed, z * 0.05, 3))

/** `coarse` leaves out points: 3 makes the cells three times as long. */
export const createMainlandGeometry = (coarse = 1) => land({ z: 140, width: 1800, depth: 340, columns: 450 / coarse, rows: Math.round(85 / coarse) }, (x, z, color) => {
  const y = groundHeight(x, z)
  color.lerpColors(WET, DRY, share((y - 0.05) / 0.45)).lerp(GRASS, share((z - shoreZ(x) - 24) / 6) * 0.85)
  if (z > 150) color.lerp(forest(new Color(), x, z, 2), share((z - 150) / 40))
  return y
})

export const createHonTreGeometry = (coarse = 1) => land({ ...ISLAND, columns: 128 / coarse, rows: 60 / coarse }, (x, z, color) => {
  const y = islandHeight(x, z)
  forest(color, x, z, ISLAND.seed)
  if (y < 3) color.lerp(ROCK, 0.8)
  color.lerp(GRASS, share((ISLAND_PLAZA.radius + 8 - Math.hypot(x - ISLAND_PLAZA.x, z - ISLAND_PLAZA.z)) / 10))
  return y
})

/** An island that is only seen from afar. Built around its own centre. */
export const createFarIslandGeometry = (width: number, depth: number, height: number, seed: number) => land({ width, depth, columns: 60, rows: 28 }, (x, z, color) => {
  const y = moundHeight(x, z, width, depth, height, seed)
  forest(color, x, z, seed)
  if (y < 3) color.lerp(ROCK, 0.8)
  return y
})

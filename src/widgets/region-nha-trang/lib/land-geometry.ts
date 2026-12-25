import { BufferGeometry, Color, Float32BufferAttribute, PlaneGeometry } from 'three'
import { fbm2 } from '@/shared/lib/noise'
import { fromPark, groundHeight, ISLAND, ISLAND_PLAZA, islandHeight, moundHeight, shoreZ } from './terrain'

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

/** Closes a piece of land down to `floor`, so that nobody swims or dives in below it. */
function withSides(top: BufferGeometry, columns: number, rows: number, floor: number): BufferGeometry {
  const places = [...top.getAttribute('position').array], normals = [...top.getAttribute('normal').array], colors = [...top.getAttribute('color').array], index = [...top.getIndex()!.array], across = columns + 1
  const line = (count: number, at: (k: number) => number) => Array.from({ length: count + 1 }, (_, k) => at(k))
  const sides: [number[], number, number][] = [
    [line(columns, (k) => rows * across + k), 0, 1], [line(columns, (k) => columns - k), 0, -1], [line(rows, (k) => (rows - k) * across + columns), 1, 0], [line(rows, (k) => k * across), -1, 0],
  ]
  for (const [edge, nx, nz] of sides) for (const [k, i] of edge.entries()) {
    const next = places.length / 3
    for (const y of [places[i * 3 + 1]!, floor]) { places.push(places[i * 3]!, Math.max(y, floor), places[i * 3 + 2]!); normals.push(nx, 0, nz); colors.push(ROCK.r, ROCK.g, ROCK.b) }
    if (k) index.push(next - 2, next - 1, next + 1, next - 2, next + 1, next)
  }
  const closed = new BufferGeometry()
  for (const [name, list] of [['position', places], ['normal', normals], ['color', colors]] as const) closed.setAttribute(name, new Float32BufferAttribute(list, 3))
  return closed.setIndex(index)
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

/** The floor of the bay beyond the beach, for those who swim out. */
export const createSeaBedGeometry = () => land({ z: -92, width: 1000, depth: 124, columns: 160, rows: 24 }, (x, z, color) => {
  color.copy(DRY)
  return groundHeight(x, z) + (fbm2(x * 0.05, z * 0.05) - 0.5) * 0.9 * share((-30 - z) / 8)
})

export const createHonTreGeometry = (coarse = 1) => withSides(land({ ...ISLAND, columns: 128 / coarse, rows: 60 / coarse }, (x, z, color) => {
  const y = islandHeight(x, z)
  forest(color, x, z, ISLAND.seed)
  if (y < 3) color.lerp(ROCK, 0.8)
  color.lerp(GRASS, share((ISLAND_PLAZA.radius + 8 - fromPark(x, z)) / 10))
  // The beach of the hotel
  if (x > ISLAND_PLAZA.x + 92) color.lerp(DRY, share((z - ISLAND_PLAZA.z - 27) / 5) * share((x - ISLAND_PLAZA.x - 92) / 5) * share((ISLAND.x + 235 - x) / 12))
  return y
}), 128 / coarse, 60 / coarse, -9)

/** An island that is only seen from afar. Built around its own centre. */
export const createFarIslandGeometry = (width: number, depth: number, height: number, seed: number) => land({ width, depth, columns: 60, rows: 28 }, (x, z, color) => {
  const y = moundHeight(x, z, width, depth, height, seed)
  forest(color, x, z, seed)
  if (y < 3) color.lerp(ROCK, 0.8)
  return y
})

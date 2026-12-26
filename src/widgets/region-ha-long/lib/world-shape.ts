import { BufferGeometry, Color, Float32BufferAttribute, PlaneGeometry } from 'three'
import { smoothstep } from '@/shared/lib/math'
import { fbm2 } from '@/shared/lib/noise'
import type { Ground, WorldShape } from '@/shared/lib/world'
import { caveShell } from '../models/cave'
import { TRUNK, trunks } from '@/shared/nature/lib/trunks'
import { karst } from '@/shared/nature/models/karst'
import { roosters } from '../models/roosters'
import { insideCave } from './cave'
import { NEAR } from './islands'
import { BLOCKS, ROOSTERS } from './layout'
import { PALMS, SHADE_TREES } from './plants'
import { BED, groundHeight, offShore, onSand } from './terrain'

const DRY = new Color('#e8dcbc'), WET = new Color('#b39d74'), GRASS = new Color('#6f8f45'), FOREST = new Color('#2c5a3a'), ROCK = new Color('#87826f')

/** Ti Tốp with the shallows around it. `coarse` leaves out points: 3 makes the cells three times as long. */
export function createIsland(coarse = 1): BufferGeometry {
  const cells = Math.round(150 / coarse), geometry = new PlaneGeometry(180, 180, cells, cells).rotateX(-Math.PI / 2).translate(0, 0, 66)
  const position = geometry.getAttribute('position'), colors: number[] = [], color = new Color()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i), y = groundHeight(x, z), off = offShore(x, z)
    position.setY(i, y)
    color.lerpColors(WET, DRY, smoothstep(0.05, 0.5, y))
    if (!onSand(x, z) && off < -1 && off > -15) color.lerp(ROCK, 0.7)
    color.lerp(GRASS, smoothstep(13, 18, -off) * 0.9).lerp(FOREST, smoothstep(4, 9, y) * (0.6 + 0.4 * fbm2(x * 0.06, z * 0.06)))
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}
/** The floor of the bay, for those who dive. */
export function createSeaBed(): BufferGeometry {
  const geometry = new PlaneGeometry(1000, 900, 50, 45).rotateX(-Math.PI / 2).translate(0, 0, -110), position = geometry.getAttribute('position'), colors: number[] = []
  for (let i = 0; i < position.count; i++) { position.setY(i, BED - 0.15 + (fbm2(position.getX(i) * 0.03, position.getZ(i) * 0.03) - 0.6) * 1.4); colors.push(WET.r, WET.g, WET.b) }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

/** Where the cave runs, no stone of the island may be. The walls of the cave close the gap. */
export const hollow = (margin: number) => (x: number, y: number, z: number) => insideCave(x, y, z) > -margin

const ground = (geometry: BufferGeometry): Ground => ({ positions: new Float32Array(geometry.getAttribute('position').array), indices: new Uint32Array(geometry.getIndex()!.array) })

/** Physics uses the same meshes that are drawn, or the same shapes with fewer points where nobody walks. */
export function createLand() {
  const island = createIsland(), seaBed = createSeaBed(), cave = caveShell()
  const stones = NEAR.filter(({ solid }) => solid).map(({ towers, hollow: open }) => karst(towers, 'solid', open ? hollow(3) : undefined)), pair = roosters().translate(...ROOSTERS)
  const shape: WorldShape = { grounds: [island, seaBed, cave, ...stones, pair].map(ground), blocks: [...BLOCKS, ...trunks(PALMS, TRUNK.coconut), ...trunks(SHADE_TREES, TRUNK.shade)], edge: { x: [-345, 345], z: [-475, 215] } }
  return { island, seaBed, cave, pair, shape }
}
export const haLongLand = createLand()

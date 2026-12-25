import type { BufferGeometry } from 'three'
import { GONDOLA } from '@/entities/cable-car'
import { blob, box, cone, merge, rod } from '@/shared/lib/mesh-kit'
import type { Block, Vec3 } from '@/shared/lib/world'
import { basketBoat, bench, boat, crate, lampPosts, lotusTower, parasols, scooter, seating, stall } from '../models/beach'
import { pylon, station } from '../models/cableway'
import { chamTower, mandapa } from '../models/cham'
import { castle, fountain, lookout, wheelLegs } from '../models/island'
import { museumHall, tank, whale } from '../models/museum'
import { frangipanis, hedge, house, shadeTrees } from '../models/town'
import { BASKETS, BENCHES, BLOCKS, BOATS, CABLE, CASTLE, COLUMNS, FOUNTAIN, HOTELS, JOURNAL_SPOT, LOOKOUT, LOTUS, MARKET, MUSEUM, PLATFORMS, PYLON_TOPS, STALLS, TANKS, TOWERS, WHEEL_AXLE } from './layout'
import { groundHeight, ISLAND_PLAZA, TEMPLE_HILL, TOWN } from './terrain'

const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
const onTown = (x: number, z: number): Vec3 => [x, TOWN, z], onLand = (x: number, z: number): Vec3 => [x, groundHeight(x, z), z]

const draw = ({ shape, position: [x, y, z], size: [w, h, d], color, rotation, surface }: Block) =>
  shape === 'box' ? box(w, h, d, color, { at: [x, y + h / 2, z], turn: rotation, surface }) : rod(w / 2, w / 2, h, color, { at: [x, y + h / 2, z], turn: rotation, surface }, 24)
/** Blocks that are drawn as they are, between two longitudes. */
const plain = (modern: boolean, from: number, to: number, far = false) => BLOCKS.filter((block) => !block.hidden && !!block.modern === modern && block.position[0] >= from && block.position[0] < to && block.position[2] < -400 === far).map(draw)

const AWNINGS = ['#c0392b', '#2e7d6b', '#d98e2b', '#2c6e91'], GOODS = ['clay', 'shells', 'grill', 'fruit', 'pot'] as const, PAINTS = ['#b23a35', '#2f4f6f', '#e9e4d8', '#3a3f43', '#5f8f7a']
export const LAMPS = range(14, (i) => onTown(-150 + i * 40, 42.6)), { x: DX, y: DY, z: DZ } = ISLAND_PLAZA

export interface Part {
  id: string
  modern: boolean
  build: () => BufferGeometry
  /** Metres at which it can no longer be told apart. */
  reach: number
  /** What is left of it from there on. */
  buildFar?: () => BufferGeometry
}
const part = (id: string, modern: boolean, reach: number, build: () => BufferGeometry[], far?: () => BufferGeometry[]): Part => ({ id, modern, reach, build: () => merge(build()), buildFar: far && (() => merge(far())) })

/** Everything built by people, in parts that the camera can skip one by one. */
export const SCENERY: Part[] = [
  part('sand', false, 260, () => [
    ...BOATS.slice(0, 2).flatMap(({ at, turn, paint }) => boat(paint, { at, turn: [0, turn, 0.03] })), ...BASKETS.flatMap(basketBoat), ...crate(JOURNAL_SPOT), ...BENCHES.slice(0, 9).flatMap(bench), ...plain(false, -160, 1000),
    ...stall(STALLS[0], '#c0392b', 'pot'), ...stall(STALLS[1], '#2e7d6b', 'grill'), ...seating(onTown(17, 37.4), '#c8412f'), ...seating(onTown(20.6, 36.2), '#2f6fb0'), ...seating(onTown(27, 36.8), '#c8412f'),
  ]),
  part('sea front', true, 300, () => [
    ...lampPosts(LAMPS), ...parasols(range(9, (i) => onLand(44 + i * 9, 13 + (i % 2) * 5))), ...range(11, (i) => hedge(onTown(-118 + i * 40, 43.2), 14, 1, ['#e0669a', '#f0b24a', '#e2725b'][i % 3]!)).flat(),
    ...lotusTower(LOTUS), ...plain(true, -160, 1000),
    // Gate of the night market
    ...[-3.4, 3.4].map((side) => rod(0.14, 0.18, 5.2, '#9c2b22', { at: [99 + side, TOWN + 2.6, 56.6] }, 10)), box(7.6, 0.2, 0.3, '#9c2b22', { at: [99, TOWN + 5.2, 56.6] }), box(6.6, 1.4, 0.12, '#7d211a', { at: [99, TOWN + 4.4, 56.6] }),
    ...range(13, (i) => scooter(PAINTS[i % 5]!, { at: onTown(-70 + i * 1.05 + (i > 6 ? 78 : 0), 55.6), turn: [0, 1.45 + Math.sin(i * 3) * 0.08, 0] })).flat(),
  ]),
  part('shade', false, 380, () => shadeTrees(range(17, (i) => onTown(-146 + i * 21.5, i % 2 ? 56.8 : 58))), () => range(17, (i) => blob(2.6, '#4c7a35', { at: [-146 + i * 21.5, TOWN + 4.6, i % 2 ? 56.8 : 58] }, 0))),
  ...[0, 1].map((half) => part(`hotels ${half}`, true, 5000, () => HOTELS.filter(({ at }) => at[0] < 60 === (half === 0)).flatMap(({ at, size, paint, near }, i) => house(at, size, paint, near, i)))),
  part('night market', false, 240, () => [
    ...MARKET.flatMap((at, i) => stall(at, AWNINGS[i % 4]!, i === 0 ? 'clay' : GOODS[i % 5]!)), ...range(7, (i) => seating(onTown(84.5 + i * 5.6, 62.6 + (i % 2) * 0.9), i % 2 ? '#2f6fb0' : '#c8412f')).flat(),
  ]),
  part('temple', false, 420, () => [
    ...plain(false, -1000, -160), ...TOWERS.flatMap(({ at, width, height }) => chamTower(at, width, height)), ...mandapa(COLUMNS), ...bench(BENCHES[9]!),
    ...frangipanis([[-16, -9], [16, -11], [18, 11], [-17, 1], [3, 15]].map(([x, z]) => onLand(TEMPLE_HILL.x + x!, TEMPLE_HILL.z + z!))),
    // Low walls along the stairs
    ...[-3.4, 3.4].flatMap((side) => range(27, (i) => { const z = TEMPLE_HILL.z - TEMPLE_HILL.foot + i + 0.5; return box(0.5, 0.9, 1.04, '#9c6b56', { at: [TEMPLE_HILL.x + side, groundHeight(TEMPLE_HILL.x, z) + 0.42, z], surface: 'brick' }) })),
  ], () => TOWERS.flatMap(({ at: [x, y, z], width, height }) => [box(width, height * 0.45, width, '#a06f59', { at: [x, y + height * 0.22, z] }), cone(width * 0.62, height * 0.58, '#a06f59', { at: [x, y + height * 0.7, z], turn: [0, Math.PI / 4, 0] }, 4)])),
  part('temple boards', true, 120, () => plain(true, -1000, -160)),
  part('town station', true, 5000, () => station([230, TOWN, 72], PLATFORMS[0].position[1] + GONDOLA.hang)),
  ...PYLON_TOPS.map((top, i) => part(`pylon ${i}`, true, 200, () => pylon(top), () => pylon(top, true))),
  part('island', true, 5000, () => [
    ...plain(true, -1000, 1000, true), ...station([DX, DY, DZ + 18], PLATFORMS[1].position[1] + GONDOLA.hang), ...castle(CASTLE), ...fountain(FOUNTAIN), ...lookout(LOOKOUT), ...wheelLegs([WHEEL_AXLE[0], DY, WHEEL_AXLE[2]], WHEEL_AXLE[1] - DY),
    ...lampPosts([[-14, -2], [14, -2], [-14, -24], [14, -24]].map(([x, z]): Vec3 => [DX + x!, DY, DZ + z!])), ...[[-15, -13], [15, -13]].flatMap(([x, z]) => hedge([DX + x!, DY, DZ + z!], 7, 2, '#f0b24a')),
  ]),
  part('island shore', false, 260, () => [
    ...boat(BOATS[2]!.paint, { at: BOATS[2]!.at, turn: [0, BOATS[2]!.turn, 0.03] }), ...bench(BENCHES[10]!), ...shadeTrees([[-26, 22], [-32, 8], [26, 10], [44, 6], [-8, -34], [12, -36]].map(([x, z]): Vec3 => [DX + x!, DY, DZ + z!])),
  ]),
  part('museum', false, 260, () => [...museumHall(MUSEUM.at, MUSEUM.size[0], MUSEUM.size[2], MUSEUM.size[1]), ...whale([MUSEUM.at[0], TOWN + 5.6, MUSEUM.at[2]]), ...TANKS.flatMap((at, i) => tank(at, i * 3)), ...frangipanis([onTown(362, 60), onTown(418, 60)])], () => [
    box(MUSEUM.size[0], MUSEUM.size[1], MUSEUM.size[2], '#e6c98a', { at: [MUSEUM.at[0], TOWN + MUSEUM.size[1] / 2, MUSEUM.at[2]] }), box(MUSEUM.size[0] - 12, 4, MUSEUM.size[2] - 14, '#a5553f', { at: [MUSEUM.at[0], TOWN + MUSEUM.size[1] + 1.8, MUSEUM.at[2]] }),
  ]),
]

/** The rope, a little above the cabins. */
export const ROPE = CABLE.path.map(({ x, y, z }): Vec3 => [x, y + GONDOLA.hang, z])

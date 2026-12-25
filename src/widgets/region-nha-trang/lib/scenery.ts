import type { BufferGeometry } from 'three'
import { GONDOLA } from '@/entities/cable-car'
import { box, cone, merge, move, rod } from '@/shared/lib/mesh-kit'
import type { Block, Vec3 } from '@/shared/lib/world'
import { aquariumShell } from '../models/aquarium'
import { basketBoat, bench, boat, crate, lampPosts, parasols, stall } from '../models/beach'
import { pylon, station, stationFar } from '../models/cableway'
import { chamTower, mandapa, yard } from '../models/cham'
import { colonnade, domes, fountain, hotelWings, lookout, pool, wheelLegs } from '../models/island'
import { lotusTower, lotusTowerFar } from '../models/lotus'
import { table } from '../models/meal'
import { collection, museumHall, whale } from '../models/museum'
import { carouselYard, castle, castleFar, gate, promenade, rainbowSlide, squareFar, stoneArch, townhouses } from '../models/park'
import { house, planter } from '../models/town'
import { bar, barFar, cafe, cafeFar } from '../models/venues'
import { AQUARIUM } from './aquarium'
import { BASKETS, BENCHES, BLOCKS, BOATS, CABLE, COLUMNS, FOUNTAIN, HOTELS, JOURNAL_SPOT, LOOKOUT, LOTUS, MARKET, MUSEUM, PLATFORMS, PYLON_TOPS, STALLS, TOWERS, WHALE, WHEEL_AXLE } from './layout'
import { inPark, PARASOLS, PARK_BEDS } from './park'
import { HEDGES } from './plants'
import { TABLES } from './tables'
import { groundHeight, hasPost, ISLAND_PLAZA, islandHeight, LAMP_ROW, TEMPLE_HILL, TOWN } from './terrain'

const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
const onTown = (x: number, z: number): Vec3 => [x, TOWN, z], onLand = (x: number, z: number): Vec3 => [x, groundHeight(x, z), z]

const draw = ({ shape, position: [x, y, z], size: [w, h, d], color, rotation, surface }: Block) =>
  shape === 'box' ? box(w, h, d, color, { at: [x, y + h / 2, z], turn: rotation, surface }) : rod(w / 2, w / 2, h, color, { at: [x, y + h / 2, z], turn: rotation, surface }, 24)
/** Blocks that are drawn as they are, between two longitudes. */
const plain = (modern: boolean, from: number, to: number, far = false) => BLOCKS.filter((block) => !block.hidden && !!block.modern === modern && block.position[0] >= from && block.position[0] < to && block.position[2] < -400 === far).map(draw)

const AWNINGS = ['#c0392b', '#2e7d6b', '#d98e2b', '#2c6e91'], GOODS = ['clay', 'shells', 'grill', 'fruit', 'pot'] as const
export const LAMPS = range(LAMP_ROW.count * 2, (i) => (i < LAMP_ROW.count ? onTown(LAMP_ROW.from + i * LAMP_ROW.step, LAMP_ROW.z) : onTown(LAMP_ROW.from + LAMP_ROW.shift + (i - LAMP_ROW.count) * LAMP_ROW.step, LAMP_ROW.across))).filter(([x, , z]) => z < 50 || hasPost(x)), { x: DX, y: DY, z: DZ } = ISLAND_PLAZA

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

/** From the axes of the park to those of the world. */
const inPlace = (pieces: BufferGeometry[]) => move(pieces, { at: [DX, DY, DZ] })

/** Everything built by people, in parts that the camera can skip one by one. */
export const SCENERY: Part[] = [
  part('sand', false, 260, () => [
    ...BOATS.slice(0, 2).flatMap(({ at, turn, paint }) => boat(paint, { at, turn: [0, turn, 0.03] })), ...BASKETS.flatMap(basketBoat), ...crate(JOURNAL_SPOT), ...BENCHES.slice(0, 9).flatMap(bench), ...plain(false, -160, 1000),
    ...stall(STALLS[0], '#c0392b', 'pot'), ...stall(STALLS[1], '#2e7d6b', 'grill'), ...TABLES.filter(({ at }) => at[2] < 50).flatMap(({ at }) => table(at)),
  ]),
  part('sea front', true, 300, () => [
    ...lampPosts(LAMPS), ...parasols(range(9, (i) => onLand(44 + i * 9, 13 + (i % 2) * 5))), ...HEDGES.long.flatMap(({ at }) => planter(at, 14, 1)),
    ...plain(true, -160, 1000),
    // Gate of the night market
    ...[-3.4, 3.4].map((side) => rod(0.14, 0.18, 5.2, '#9c2b22', { at: [99 + side, TOWN + 2.6, 56.6] }, 10)), box(7.6, 0.2, 0.3, '#9c2b22', { at: [99, TOWN + 5.2, 56.6] }), box(6.6, 1.4, 0.12, '#7d211a', { at: [99, TOWN + 4.4, 56.6] }),
  ]),
  part('cafe', true, 190, cafe, cafeFar), part('bar', true, 210, bar, barFar),
  part('lotus tower', true, 220, () => lotusTower(LOTUS), () => lotusTowerFar(LOTUS)),
  ...[0, 1].map((half) => part(`hotels ${half}`, true, 5000, () => HOTELS.filter(({ at }) => at[0] < 60 === (half === 0)).flatMap(({ at, size, paint, near }, i) => house(at, size, paint, near, i)))),
  part('night market', false, 240, () => [
    ...MARKET.flatMap((at, i) => stall(at, AWNINGS[i % 4]!, i === 0 ? 'clay' : GOODS[i % 5]!)), ...TABLES.filter(({ at }) => at[2] > 50).flatMap(({ at }) => table(at)),
  ]),
  part('temple', false, 150, () => [
    ...plain(false, -1000, -160), ...TOWERS.flatMap(chamTower), ...yard((x, z) => [TEMPLE_HILL.x + x, TOWN + TEMPLE_HILL.height + 0.05, TEMPLE_HILL.z + z]), ...mandapa(COLUMNS), ...bench(BENCHES[9]!),
    // Low walls along the stairs
    ...[-3.4, 3.4].flatMap((side) => range(27, (i) => { const z = TEMPLE_HILL.z - TEMPLE_HILL.foot + i + 0.5; return box(0.5, 0.9, 1.04, '#9c6b56', { at: [TEMPLE_HILL.x + side, groundHeight(TEMPLE_HILL.x, z) + 0.42, z], surface: 'brick' }) })),
  ], () => TOWERS.flatMap(({ at: [x, y, z], width, height }) => [box(width, height * 0.45, width, '#a06f59', { at: [x, y + height * 0.22, z] }), cone(width * 0.62, height * 0.58, '#a06f59', { at: [x, y + height * 0.7, z], turn: [0, Math.PI / 4, 0] }, 4)])),
  part('temple boards', true, 120, () => plain(true, -1000, -160)),
  part('town station', true, 420, () => station([230, TOWN, 72], PLATFORMS[0].position[1] + GONDOLA.hang), () => stationFar([230, TOWN, 72])),
  ...PYLON_TOPS.map((top, i) => part(`pylon ${i}`, true, 200, () => pylon(top), () => pylon(top, true))),
  part('island station', true, 420, () => station([DX, DY, DZ + 14], PLATFORMS[1].position[1] + GONDOLA.hang, { through: true, turn: Math.PI }), () => stationFar([DX, DY, DZ + 14])),
  part('island grounds', true, 900, () => [
    ...plain(true, -1000, 1000, true), ...inPlace(promenade()), ...fountain(FOUNTAIN), ...lookout(LOOKOUT),
    ...lampPosts([[-14, 2], [14, 2], [-15, -26], [15, -26], [-40, -8], [40, -8], [-56, 1], [74, -3], [110, -3], [-90, 8], [120, 6], [-60, 42], [-15, 42], [20, 42], [62, 42]].map(([x, z]) => inPark(x!, z!))), ...PARK_BEDS.flatMap(({ x, z, turn }) => move(planter([0, 0, 0], 7, 2), { at: inPark(x, z), turn: [0, turn, 0] })),
  ]),
  part('island square', true, 330, () => inPlace([...gate(), ...townhouses(), ...carouselYard()]), () => inPlace(squareFar())),
  part('island castle', true, 330, () => inPlace([...castle(), ...stoneArch()]), () => inPlace(castleFar())),
  part('island gardens', true, 420, () => [...inPlace([...domes(), ...colonnade()]), ...wheelLegs([WHEEL_AXLE[0], DY, WHEEL_AXLE[2]], WHEEL_AXLE[1] - DY)], () => [...inPlace(domes(true)), ...[-1, 1].map((way) => rod(0.8, 1.6, 45, '#d9532c', { at: [WHEEL_AXLE[0] + way * 6.5, DY + 21.5, WHEEL_AXLE[2]], turn: [0, 0, way * 0.294] }, 6))]),
  part('island hotel', true, 330, () => [...inPlace([...hotelWings(), ...pool()]), ...parasols(PARASOLS)], () => inPlace([...hotelWings(true), ...pool(true)])),
  part('rainbow slide', true, 5000, () => inPlace(rainbowSlide((x, z) => islandHeight(DX + x, DZ + z) - DY))),
  part('island shore', false, 260, () => [
    ...boat(BOATS[2]!.paint, { at: BOATS[2]!.at, turn: [0, BOATS[2]!.turn, 0.03] }), ...BENCHES.slice(10).flatMap(bench),
  ]),
  part('museum', false, 260, () => [...museumHall(MUSEUM.at, MUSEUM.size[0], MUSEUM.size[2], MUSEUM.size[1]), ...move(aquariumShell(), { at: AQUARIUM.at })], () => [
    box(MUSEUM.size[0], MUSEUM.size[1], MUSEUM.size[2], '#e6c98a', { at: [MUSEUM.at[0], TOWN + MUSEUM.size[1] / 2, MUSEUM.at[2]] }), box(MUSEUM.size[0] - 12, 4, MUSEUM.size[2] - 14, '#a5553f', { at: [MUSEUM.at[0], TOWN + MUSEUM.size[1] + 1.8, MUSEUM.at[2]] }), box(AQUARIUM.wide, AQUARIUM.high, AQUARIUM.deep, '#e6c98a', { at: [AQUARIUM.at[0], AQUARIUM.at[1] + AQUARIUM.high / 2, AQUARIUM.at[2] + AQUARIUM.deep / 2] }),
  ]),
  part('collection', false, 26, () => [...whale(WHALE), ...collection([MUSEUM.at[0], TOWN + 0.2, MUSEUM.at[2]], MUSEUM.size[0], MUSEUM.size[2])]),
]

/** The rope, a little above the cabins. */
export const ROPE = CABLE.path.map(({ x, y, z }): Vec3 => [x, y + GONDOLA.hang, z])

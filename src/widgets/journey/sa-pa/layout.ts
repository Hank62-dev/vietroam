import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily } from '@/features/locals'
import { box, move, rod } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { Blades } from '@/shared/nature/Grass'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { scatter } from '@/shared/nature/lib/scatter'
import { bench, stall } from '@/shared/nature/models/beach'
import { boulder } from '@/shared/nature/models/boulder'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import { before, drawRow, oldLamp, parkedAlong, row, rowBlocks, type Placed } from '@/shared/nature/models/street'
import type { Parked, Walk } from '../kit/plan'
import { dense, ribbon, slopes, solid, steps, wall } from '../kit/ways'
import { BRIDGE, BRIDGE_X, BRIDGE_Y, DOWN, FIELDS, HOMES, inLevel, land, LANES, onTerrace, onWay, riceAt, streamZ, SUMMIT, terraces, TOWN, UP, VIEW } from './land'
import { basket, dryWall } from '../ha-giang/models'
import { dyeing, grill, hangingBridge, plankHouse, pumpkins, stoneChurch } from './models'

const { height, offShore } = land, Y = 30.02, STONE = '#a29b8c'
export const CHURCH: Vec3 = [10, 30, 146], WHEEL: Vec3 = [22, 1.7, streamZ(22) + 3.4]
/** The church looks north, over the square. */
const HOUSES = HOMES.map(({ x, z, y }, i) => ({ at: [x, y, z + 1.6] as Vec3, turn: Math.PI + [0.12, -0.1, 0.16, -0.14][i]! }))
const CREAM = ['#dcc48a', '#cfb37a', '#e3d3a8', '#c9a06a', '#b9c4b0'], street = (from: [number, number], to: [number, number], seed: number) => row({ from, to, y: 30, styles: ['french', 'wood', 'french', 'old'], floors: [2, 3], walls: CREAM, shutters: ['#3a6a58', '#5a4030', '#2f5d6a'], goods: ['cafe', 'silk', 'baskets', 'hats', 'cafe', 'pots'], awnings: [null, '#8a3a2e', '#2f6d6a'], width: [5, 7.5], depth: 9, seed })
export const ROWS: Placed[][] = [street([-36, 172], [-36, 112], 21), street([57, 112], [57, 172], 22)]

export const TABLES: Table[] = [
  { at: [-24, Y, 126], foodId: 'com-lam', view: Math.PI * 0.75, chairs: '#2d63a8' }, { at: [-24, Y, 131], chairs: '#c23a2c' }, { at: [44, Y, 126], foodId: 'ca-hoi', view: -Math.PI * 0.75, chairs: '#2f7d55' }, { at: [44, Y, 131], chairs: '#2d63a8' },
]
export const COUNTERS = { lam: [-28.6, Y, 127.6] as Vec3, hoi: [48.6, Y, 127.6] as Vec3 }, STALLS: Vec3[] = [[-14, Y, 113], [30, Y, 113]]
export const LOOM: Vec3 = [-7, VIEW.y, 86.6]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'muong-hoa': { at: [SUMMIT.x + 5.4, SUMMIT.y, SUMMIT.z + 1], turn: Math.PI }, 'cat-cat': { at: [-3, VIEW.y, 90.6], turn: Math.PI / 2 }, 'nha-tho-da': { at: [18, 30, 137], turn: Math.PI }, fansipan: { at: [2, 30, 107.6], turn: Math.PI },
}
export const BENCHES = [{ at: [-1.4, VIEW.y, 84.2] as Vec3, yaw: 0 }, { at: [-2, 30, 124] as Vec3, yaw: Math.PI, taken: true }, { at: [22, 30, 124] as Vec3, yaw: Math.PI }, { at: [SUMMIT.x - 4, SUMMIT.y, SUMMIT.z + 2.6] as Vec3, yaw: Math.PI }]

const deckLong = BRIDGE[0] - BRIDGE[1]
export const BLOCKS: Block[] = [
  ...ROWS.flatMap(rowBlocks), ...HOUSES.flatMap(({ at: [x, y, z], turn }) => [wall([x, y, z], [9, 4, 5.4], turn)]), wall([CHURCH[0], 30, CHURCH[2] + 12], [10.2, 8, 24.4]), wall([CHURCH[0], 30, CHURCH[2] + 17.3], [17.2, 8, 6.6]), wall([CHURCH[0], 30, CHURCH[2] - 2.2], [5.2, 13, 5.2]),
  solid([BRIDGE_X, BRIDGE_Y - 0.12, (BRIDGE[0] + BRIDGE[1]) / 2], [1.9, 0.12, deckLong], '#8a6d4c', { hidden: true }), ...[-1, 1].map((k) => wall([BRIDGE_X + k * 1.02, BRIDGE_Y, (BRIDGE[0] + BRIDGE[1]) / 2], [0.12, 1.5, deckLong])),
  ...slopes(DOWN, 2.8), ...slopes(UP, 2.2), ...LANES.flatMap((lane) => slopes(lane, 1.9)), wall([LOOM[0], VIEW.y, LOOM[2]], [5, 1.2, 0.5]), wall([LOOM[0] - 1.05, VIEW.y, LOOM[2] - 1.3], [2, 0.7, 0.9]), wall([LOOM[0] + 1.6, VIEW.y, LOOM[2] - 1.5], [1.5, 1.4, 1.1]),
  wall(COUNTERS.lam, [0.9, 1, 2.1]), wall(COUNTERS.hoi, [0.9, 1, 2.1]), ...STALLS.map((at) => wall(at, [2.8, 2.6, 1.1])), ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)),
]

const LAMP_POSTS: Vec3[] = [[-10, 30, 118], [30, 30, 118], [-10, 30, 138], [30, 30, 138], [-28, 30, 116], [49, 30, 116], [5, 30, 109]]
const stretch = (field: (typeof FIELDS)[number], f: number) => { const count = Math.ceil((field.to - field.from) / 54), long = (field.to - field.from) / count; return range(count, (i) => part(`terraces ${f} ${i}`, false, 600, () => terraces(field, field.from + i * long, field.from + (i + 1) * long))) }
export const SCENERY: Part[] = [
  ...FIELDS.flatMap(stretch), part('church', false, 420, () => move(stoneChurch(), { at: CHURCH, turn: [0, Math.PI, 0] })), ...ROWS.map((houses, i) => part(`street ${i}`, i === 1, 130, () => drawRow(houses), () => drawRow(houses, true))),
  ...HOUSES.map(({ at, turn }, i) => part(`house ${i}`, false, 260, () => move(plankHouse(8.6, 5), { at, turn: [0, turn, 0] }))),
  part('square', false, 260, () => [box(84, 0.06, 32, '#a39b8c', { at: [10.5, 30, 126], surface: 'tiles' }), box(17, 0.07, 9, '#b0a896', { at: [10, 30, 138], surface: 'tiles' })]),
  part('paths', false, 220, () => [...steps(DOWN, 2.6, STONE), ...steps(UP, 2, STONE), ...LANES.map((lane) => ribbon(dense(lane, 2), 1.7, '#9b8f78', 'paving', 0.05))]), part('bridge', false, 260, () => hangingBridge(BRIDGE_X, BRIDGE_Y, BRIDGE)),
  part('wheel stand', false, 160, () => [-1, 1].flatMap((k) => [rod(0.1, 0.13, 3.6, '#4c3a2c', { at: [WHEEL[0], 0.1, WHEEL[2] + k * 0.75], surface: 'trunk' }, 8), rod(0.06, 0.07, 3, '#4c3a2c', { at: [WHEEL[0] + 0.8, 0.4, WHEEL[2] + k * 0.75], turn: [0, 0, 0.5], surface: 'trunk' }, 7)])),
  part('dyeing', false, 120, () => [...dyeing(LOOM, Math.PI), ...pumpkins([-29, HOMES[0]!.y + 0.3, 30.5]), ...pumpkins([33, HOMES[1]!.y + 0.3, 34.4])]), part('fence', false, 90, () => [...railing([VIEW.x - 8.6, VIEW.y, 82.8], [VIEW.x + 4, VIEW.y, 82.8], '#8a7a5c'), ...railing([SUMMIT.x - 7, SUMMIT.y, SUMMIT.z + 4.6], [SUMMIT.x - 1.6, SUMMIT.y, SUMMIT.z + 4.6], '#8a7a5c')]),
  // Stones picked out of the fields, piled up around the yards
  part('yards', false, 170, () => HOMES.flatMap(({ x, y, z, hx, hz }, i) => [...dryWall([x - hx - 0.6, y, z + hz], [x - hx - 0.6, y, z - hz], 0.8), ...dryWall([x + hx + 0.6, y, z + hz], [x + hx + 0.6, y, z - 1], 0.8), ...basket([x + 2.4, y, z - 3.4], i % 2 ? 'corn' : 'greens')])),
  part('kitchen', true, 100, () => [...move(grill([0, 0, 0]), { at: COUNTERS.lam, turn: [0, Math.PI / 2, 0] }), ...move(grill([0, 0, 0]), { at: COUNTERS.hoi, turn: [0, -Math.PI / 2, 0] }), ...stall(STALLS[0]!, '#2e5d8b', 'fruit'), ...stall(STALLS[1]!, '#8a3a2e', 'clay')]),
  part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))), part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', false, 160, () => LAMP_POSTS.flatMap(oldLamp)),
  part('stream stones', false, 170, () => range(150, (i) => { const x = -165 + i * 2.2, side = i % 2 ? 1 : -1, r = 0.25 + chance(i) ** 2 * 1.1, z = streamZ(x) + side * (1.2 + chance(i + 60) * 5); return boulder(r, i, ['#98948a', '#85827a', '#a8a498'][i % 3]!, { at: [x, Math.max(height(x, z), -0.7) + r * 0.3, z], turn: [0, i * 2, 0], scale: [1.15, 0.7, 0.95] }, r > 0.6 ? 4 : 2) }).filter((_, i) => Math.abs(-165 + i * 2.2 - BRIDGE_X) > 3 && Math.abs(-165 + i * 2.2 - WHEEL[0]) > 4)),
]

const free = (x: number, z: number, margin = 2) => offShore(x, z) < -1.5 && !onTerrace(x, z) && onWay(x, z) > margin && ![TOWN, VIEW, SUMMIT, ...HOMES].some((level) => inLevel(level, x, z, 1))
const on = (x: number, z: number): Vec3 => [x, height(x, z) - 0.08, z]
const strew = (count: number, seed: number, scale: number, margin: number): PlantSpot[] => range(count, (i) => { const x = -165 + noise2(i * 12.98 + seed, seed * 7.1) * 330, z = -165 + noise2(i * 7.77 + seed * 3, i * 0.37 + 9) * 330; return { at: on(x, z), turn: i * 2.3, scale: scale * (0.7 + chance(i + seed) * 0.7) } }).filter(({ at: [x, , z] }) => free(x, z, margin))
export const TREES: PlantSpot[] = [...[[-20, 118], [40, 119], [-20, 140], [42, 142], [-4, 141], [27, 143]].map(([x, z], i): PlantSpot => ({ at: [x!, 30, z!], turn: i * 1.9, scale: 0.7 + chance(i) * 0.25 })), ...[[-46, 26], [-44, 76], [54, 28], [56, 78], [22, 60], [-14, 50], [-12, 72], [24, 26]].map(([x, z], i): PlantSpot => ({ at: on(x!, z!), turn: i * 2.1, scale: 0.6 + chance(i + 8) * 0.35 }))]
export const PEACH: PlantSpot[] = [[-19, 42], [22, 47], [-22, 71], [28, 74], [-9.6, 91.6], [SUMMIT.x - 7, SUMMIT.z - 2]].map(([x, z], i) => ({ at: on(x!, z!), turn: i * 2, scale: 0.8 }))
export const BUSHES = strew(1000, 1, 0.8, 1.8), FERNS = strew(700, 2, 0.8, 1.6)
export const WOODS = [scatter(700, 3, [-168, 168], [-168, -116], height, (_, x, z) => free(x, z, 5) && !(Math.abs(x) < 14 && z > -132)), scatter(420, 8, [-168, 168], [80, 168], height, (_, x, z) => free(x, z, 5) && !inLevel(TOWN, x, z, 5) && Math.abs(x - 6) > 24), scatter(110, 5, [-50, 64], [22, 102], height, (_, x, z) => free(x, z, 4.5) && HOMES.every((home) => !inLevel(home, x, z, 4)) && !(Math.abs(x - 1) < 15 && z > 44) && noise2(x * 0.05, z * 0.05) > 0.45)].map((trees) => trees.map((tree) => ({ ...tree, size: tree.size * 0.75 })))
export const grass = (x: number, z: number) => { const crop = riceAt(x, z); if (crop) return crop !== 'water' && onWay(x, z) > 1.2; return !onTerrace(x, z) && offShore(x, z) < -2 && onWay(x, z) > 1.5 && !inLevel(TOWN, x, z, -0.5) && !inLevel(VIEW, x, z) }
export const blades: Blades = (x, z) => { const crop = riceAt(x, z); return crop === 'ripe' ? { paint: [3.1, 1.7, 0.75], tall: 0.62 } : crop === 'green' ? { paint: [1.35, 1.35, 0.9], tall: 0.42 } : null }

export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 18 })), ...HOUSES.map(({ at: [x, y, z] }): Lamp => ({ at: [x, y + 2.2, z - 3.6], power: 0.7, reach: 10, color: '#ffb765' })), ...ROWS.flatMap((houses) => houses.filter(({ look }) => look.goods).map((placed): Lamp => ({ at: before(placed, 0, 2.4, 0.6), power: 0.5, reach: 9, color: '#ffc27a' })))]
export const POOLS: Pool[] = [{ at: [10, 37, 134], power: 60, reach: 34, color: '#ffcf8a' }, { at: [-24, 33.4, 128], power: 26, reach: 18, color: '#ffb765' }, { at: [44, 33.4, 128], power: 26, reach: 18, color: '#ffb765' }]
export const PARKED: Parked[] = parkedAlong([32, 30.05, 109], [44, 30.05, 109], 0, 4)
export const canDrive = (x: number, z: number) => inLevel(TOWN, x, z, -2)

const DAY = [6, 21] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 1700), act: i % 2 ? 'breathe' : 'talk', hours: DAY } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [7, 21], meal } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'raptor', at: [-10, 62, 0], radius: 45, count: 3 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([8.3, 30.03, 127.8], 2170),
  ...group([0, Y, 118], 3, 1), ...group([24, Y, 131], 2, 2), ...group([-16, Y, 134], 3, 3), ...group([-29, HOMES[2]!.y - 0.02, 57.6], 2, 5), { at: [-2.4, 30, 124], yaw: Math.PI, look: someone(1741, 'woman'), act: 'look', hours: DAY }, { at: [-1.6, 30, 124], yaw: Math.PI, look: someone(1745, 'man'), act: 'sit', hours: DAY },
  { at: [4, Y, 129], yaw: Math.PI + 0.3, look: someone(1748, 'man'), act: 'picture', hours: DAY }, { at: [3.4, VIEW.y, 83.8], yaw: 0, look: someone(1751, 'woman'), act: 'picture', hours: DAY }, { at: [SUMMIT.x + 2.4, SUMMIT.y, SUMMIT.z + 3], yaw: Math.PI, look: someone(1755, 'man'), act: 'picture', hours: DAY },
  guest(1, 1, 1760, 'eat', 'com-lam'), guest(1, -1, 1763, 'eat', 'com-lam'), guest(3, 1, 1766, 'eat', 'ca-hoi'), guest(3, -1, 1769, 'table', 'ca-hoi'),
]
const up = (points: Vec3[]) => points.map(([x, y, z]): Vec3 => [x, y + 0.03, z])
export const WALKS: Walk[] = [{ points: up(DOWN.slice(1, 8)), count: 8, seed: 1800, hours: DAY, wide: 0.5 }, { points: up(UP.slice(1, 8)), count: 6, seed: 1830, hours: [6, 18], wide: 0.2 }, { points: [[-30, Y, 121], [50, Y, 121]], count: 12, seed: 1850, hours: DAY, wide: 1.2 }, { points: [[-31, Y, 114], [-31, Y, 140]], count: 4, seed: 1880, hours: DAY, wide: 0.5 }]

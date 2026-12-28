import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, someone, daily } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
import { box, move, rod } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { scatter } from '@/shared/nature/lib/scatter'
import { bench, stall } from '@/shared/nature/models/beach'
import { BOAT_HALF } from '@/shared/nature/models/boats'
import { boulder } from '@/shared/nature/models/boulder'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { table } from '@/shared/nature/models/meal'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import type { Road } from '../kit/roads'
import { dense, ribbon, slopes, solid, steps, track, wall } from '../kit/ways'
import { BEACH, CLIMB, climbAt, FIELD, inLevel, KNOLL, land, LANDING, LOOKOUT, riverX, ROAD, roadX, roadY, steep, TRAIL, trailAt, YARD } from './land'
import { basket, buckwheat, dryWall, earthHouse, milestone } from './models'

const { height, offShore } = land, TOP = 64, STONE = '#a29b8c', DECK = '#8a7257'

/** Houses in the yard look east, over the road to the gorge. */
export const HOUSES: { at: Vec3; w: number }[] = [{ at: [-99, TOP, -34], w: 11 }, { at: [-99, TOP, -10], w: 11 }]
export const TABLES: Table[] = [
  { at: [-89.4, TOP, -36.6], foodId: 'chao-au-tau', view: -Math.PI / 2 - 0.5, chairs: '#2d63a8' }, { at: [-89.4, TOP, -31.6], chairs: '#c23a2c' }, { at: [-89.4, TOP, -12.6], foodId: 'thang-co', view: -Math.PI / 2 - 0.5, chairs: '#c23a2c' }, { at: [-89.4, TOP, -7.4], chairs: '#2f7d55' },
]
export const COUNTERS = { chao: [-92.6, TOP, -27.4] as Vec3, co: [-92.6, TOP, -17.4] as Vec3 }, STALL: Vec3 = [-87, TOP, -22.4]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'ma-pi-leng': { at: [LOOKOUT.x + 1, TOP, -30.4], turn: Math.PI / 2 }, 'hanh-phuc': { at: [-83, TOP, 5], turn: -Math.PI / 2 }, 'tu-san': { at: [LANDING.x + 0.6, LANDING.y, 107], turn: -Math.PI / 2 }, 'nha-trinh-tuong': { at: [-85, TOP, -38.6], turn: Math.PI / 2 },
}
export const BENCHES = [{ at: [LOOKOUT.x + 4, TOP, -16] as Vec3, yaw: -Math.PI / 2 }, { at: [LOOKOUT.x + 4, TOP, -24] as Vec3, yaw: -Math.PI / 2, taken: true }, { at: [KNOLL[0] - 1.4, KNOLL[1], KNOLL[2] + 2.4] as Vec3, yaw: -0.7 }, { at: [BEACH.x - 2, BEACH.y, -112] as Vec3, yaw: -Math.PI / 2 }]
export const STONE_AT: Vec3 = [-84.5, TOP, 0]

// ——— The boat ———
const lane = (z: number, side: number): [number, number] => [riverX(z) + side * 4.2, z]
export const WAY: [x: number, z: number][] = [lane(100, -1), lane(108, -1), [riverX(114), 114], lane(108, 1), ...range(17, (i) => lane(98 - i * 15, 1)), [riverX(-152), -152], ...range(16, (i) => lane(-144 + i * 15, -1))]
const DOCK: Vec3 = [riverX(100) - 9.6, 0.7, 100], NORTH: Vec3 = [riverX(-118) - 9.6, 0.7, -118]
export const STOPS: Stop[] = [
  { name: t('Bến Nho Quế'), berth: lane(100, -1), ashore: { position: [DOCK[0], 0.92, 100], yaw: -Math.PI / 2 } }, { name: t('Bãi đá dưới vách Tu Sản'), berth: lane(-118, -1), ashore: { position: [NORTH[0], 0.92, -118], yaw: -Math.PI / 2 } },
]
export const FLEET: Vessel[] = range(4, (i): Vessel => ({ kind: 'boat', x: riverX(84 - i * 4.6) - 9.2, z: 84 - i * 4.6, yaw: 0.2 + chance(i) * 0.2, half: BOAT_HALF })).filter(({ x, z }) => offShore(x, z) > 0.4)

// ——— Stone at the edge of the road ———
const edges = range(74, (i) => -186 + i * 5).filter((z) => !(z > -36 && z < -4) && !(z > 52 && z < 64))
const edgeAt = (z: number): Vec3 => [roadX(z) + 4.1, roadY(z), z]
const along = (z: number) => Math.atan2(roadX(z + 2) - roadX(z - 2), 4)
const RAIL: [Vec3, Vec3][] = [[[LOOKOUT.x - 6, TOP, -33], [LOOKOUT.x + 6.4, TOP, -33]], [[LOOKOUT.x + 6.4, TOP, -33], [LOOKOUT.x + 6.4, TOP, -7]], [[LOOKOUT.x + 6.4, TOP, -7], [LOOKOUT.x - 6, TOP, -7]]]
const WALLS: [Vec3, Vec3][] = [[[-81.4, TOP, -43], [-81.4, TOP, -30]], [[-81.4, TOP, -14], [-81.4, TOP, -3]]]
const HEDGES: [Vec3, Vec3][] = [[[-105, TOP, -44], [-82, TOP, -44]], [[FIELD.x + 10.6, FIELD.y, -87], [FIELD.x + 10.6, FIELD.y, -63]]]
const between = ([a, b]: [Vec3, Vec3], high: number, thick = 0.4) => wall([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], [Math.abs(a[0] - b[0]) + thick, high, Math.abs(a[2] - b[2]) + thick])

export const BLOCKS: Block[] = [
  ...edges.map((z) => wall(edgeAt(z), [0.5, 2.4, 5.6], along(z))), ...RAIL.map((rail) => between(rail, 2.2, 0.2)), ...[...WALLS, ...HEDGES].map((line) => between(line, 1, 0.6)),
  ...HOUSES.flatMap(({ at: [x, y, z], w }) => [wall([x, y, z], [6, 5, w]), solid([x + 0.9, y - 0.1, z], [9.4, 0.4, w + 1.4], STONE, { hidden: true }), ...slopes([[x + 6.6, y, z], [x + 5.5, y + 0.3, z]], 4)]), wall([COUNTERS.chao[0] - 0.7, TOP, COUNTERS.chao[2]], [0.9, 1, 1.8]), wall([COUNTERS.co[0] - 0.7, TOP, COUNTERS.co[2]], [0.9, 1, 1.8]), wall(STALL, [1.1, 2.4, 2.8]),
  wall(STONE_AT, [1.6, 2.4, 3.6]), ...slopes(TRAIL, 2.8), ...slopes(CLIMB, 2.4), solid([DOCK[0] - 1.2, 0.7, DOCK[2]], [6, 0.2, 5], DECK), solid([NORTH[0] - 1.2, 0.7, NORTH[2]], [6, 0.2, 4], DECK),
  ...slopes([[DOCK[0] - 3.6, 0.9, DOCK[2]], [DOCK[0] - 6.4, LANDING.y + 0.02, DOCK[2]]], 4), ...slopes([[NORTH[0] - 3.6, 0.9, NORTH[2]], [NORTH[0] - 6.4, BEACH.y + 0.02, NORTH[2]]], 3.6),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)),
]
export const riverStones = [...range(26, (i) => ({ at: [BEACH.x + (chance(i) - 0.4) * 14, BEACH.y, BEACH.z + (chance(i + 40) - 0.5) * 34] as Vec3, r: 0.3 + chance(i + 80) ** 2 * 1.3 })), ...range(18, (i) => ({ at: [LANDING.x + (chance(i + 100) - 0.6) * 12, LANDING.y, LANDING.z + (chance(i + 140) - 0.5) * 30] as Vec3, r: 0.3 + chance(i + 180) ** 2 * 1 }))].map(({ at: [x, , z], r }) => ({ at: [x, height(x, z), z] as Vec3, r })).filter(({ at: [x, , z] }) => trailAt(x, z).away > 3.4 && Math.abs(z - NORTH[2]) > 3 && Math.abs(z - DOCK[2]) > 3.4 && BENCHES.every((b) => Math.hypot(b.at[0] - x, b.at[2] - z) > 2.4) && Object.values(BOARD_SPOTS).every((b) => Math.hypot(b.at[0] - x, b.at[2] - z) > 2.4))
BLOCKS.push(...riverStones.filter(({ r }) => r > 0.6).map(({ at, r }): Block => ({ shape: 'cylinder', position: [at[0], at[1] - 0.3, at[2]], size: [r * 1.7, r + 0.2, r * 1.7], color: '#000000', hidden: true })))

/** Rough stones along the way down, laid close where the path turns. They lie half in the bank, so nobody stumbles over them. */
const trailStones = dense(TRAIL, 1.1).flatMap(([x, y, z], i, all) => {
  const next = all[Math.min(i + 1, all.length - 1)]!, before = all[Math.max(i - 1, 0)]!, long = Math.hypot(next[0] - before[0], next[2] - before[2]) || 1, nx = -(next[2] - before[2]) / long, nz = (next[0] - before[0]) / long
  return [-1, 1].filter((side) => chance(i * 2 + side + 300) < 0.62).map((side, k) => { const aside = side * (1.5 + 0.22 * chance(i + k * 50 + 400)); return { at: [x + nx * aside, y - 0.02, z + nz * aside] as Vec3, r: 0.15 + 0.17 * chance(i * 3 + k + 500) } })
})
const flowers = range(1250, (i): Vec3 => [FIELD.x + ((i * 0.61803) % 1 - 0.5) * 2 * (FIELD.hx - 0.6), FIELD.y - 0.05, FIELD.z + ((i * 0.754877) % 1 - 0.5) * 2 * (FIELD.hz - 0.6)]).filter(([x, , z]) => Math.abs(x - FIELD.x - 1.5 * Math.sin(z * 0.3)) > 0.8)
export const LEAVES: PlantSpot[] = flowers.filter((_, i) => i % 2 === 0).map((at, i) => ({ at, turn: i * 2.3, scale: 0.3 + chance(i) * 0.12 }))
const deck = ([x, y, z]: Vec3, deep: number) => [box(6, 0.14, deep, DECK, { at: [x - 1.2, y + 0.13, z], surface: 'planks' }), ...[-1, 1].flatMap((s) => [-3.8, 1.4].map((a) => rod(0.1, 0.12, 3.6, '#5d4a38', { at: [x + a, 0, z + s * (deep / 2 - 0.1)], surface: 'bark' }, 8)))]
const pan = ([x, y, z]: Vec3, broth: string) => [box(0.8, 0.85, 1.7, '#8f8b80', { at: [x - 0.7, y + 0.42, z], surface: 'stone' }), rod(0.52, 0.36, 0.3, '#2c2b2a', { at: [x - 0.7, y + 1, z] }, 20), rod(0.48, 0.48, 0.02, broth, { at: [x - 0.7, y + 1.13, z], surface: 'broth' }, 20), rod(0.02, 0.02, 0.8, '#8a6a44', { at: [x - 0.7, y + 1.35, z + 0.2], turn: [0.5, 0, 0] }, 6), box(0.3, 0.12, 0.6, '#ff6a2a', { at: [x - 0.32, y + 0.14, z], surface: 'lamp' })]
const LAMP_POSTS: Vec3[] = [[-82.4, TOP, -29], [-82.4, TOP, -15], [LOOKOUT.x - 5.6, TOP, -33.6], [LOOKOUT.x + 5.8, TOP, -28.2], [LOOKOUT.x + 5.8, TOP, -11.8]]

export const SCENERY: Part[] = [
  part('road', false, 420, () => [ribbon(ROAD.slice(0, -1), 6.6, '#55575a', 'asphalt', 0.02), ...ROAD.slice(0, -1).filter((_, i) => i % 1 === 0).map(([x, y, z]) => box(0.12, 0.012, 1.8, '#e8e4d6', { at: [x, y + 0.03, z], turn: [0, along(z), 0] }))]),
  part('edge stones', false, 200, () => range(148, (i) => -186 + i * 2.5).filter((z) => !(z > -35 && z < -5) && !(z > 54 && z < 62)).flatMap((z, i) => { const [x, y] = edgeAt(z); return [box(0.42, 0.72, 0.5, '#d9d4c6', { at: [x, y + 0.3, z], turn: [0, along(z), 0], surface: 'concrete' }), box(0.44, 0.18, 0.52, i % 2 ? '#a83a2e' : '#d9d4c6', { at: [x, y + 0.5, z], turn: [0, along(z), 0] })] })),
  part('lookout', false, 200, () => [box(13.4, 0.1, 26.2, '#9f9786', { at: [LOOKOUT.x, TOP - 0.03, LOOKOUT.z], surface: 'tiles' })]), part('railing', true, 160, () => RAIL.flatMap(([a, b]) => railing(a, b, STONE, 2))),
  ...HOUSES.map(({ at, w }, i) => part(`house ${i}`, false, 260, () => move(earthHouse(w, 6), { at, turn: [0, Math.PI / 2, 0] }))),
  part('stone walls', false, 150, () => [...[...WALLS, ...HEDGES].flatMap(([a, b]) => dryWall(a, b))]),
  part('milestone', false, 180, () => milestone(STONE_AT, Math.PI / 2)), part('buckwheat', false, 110, () => flowers.flatMap((at, i) => buckwheat(at, i))),
  part('baskets', false, 70, () => [...basket([-91.6, TOP, -38.8], 'corn'), ...basket([-90.9, TOP, -39.2], 'greens'), ...basket([-85.6, TOP, -19.6], 'corn'), ...basket([-85.4, TOP, -18.9]), ...basket([-92, TOP, -4.4], 'greens')]),
  part('kitchen', true, 90, () => [...pan(COUNTERS.chao, '#6f5a4a'), ...pan(COUNTERS.co, '#8a5a34'), ...move(stall([0, 0, 0], '#7a4f86', 'fruit'), { at: STALL, turn: [0, Math.PI / 2, 0] })]), part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))),
  part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => move(bench([0, 0, 0]), { at, turn: [0, yaw, 0] }))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))),
  part('trail', false, 200, () => [track(dense(TRAIL, 1.6), 2.5, '#a08d72', 'asphalt'), ...trailStones.map(({ at, r }, i) => boulder(r, i, ['#a7a296', '#8f8b80', '#9b968a'][i % 3]!, { at, turn: [0, i * 2.1, 0], scale: [1.15, 0.8, 0.95] }, 2))]), part('climb', false, 200, () => steps(CLIMB, 2.2, STONE, { rail: '#7d786c' })), part('landings', true, 260, () => [...deck(DOCK, 5), ...deck(NORTH, 4)]),
  part('river stones', false, 200, () => riverStones.map(({ at: [x, y, z], r }, i) => boulder(r, i, ['#a7a296', '#8f8b80', '#b5b0a3'][i % 3]!, { at: [x, y + r * 0.25, z], turn: [0, i * 2, 0], scale: [1.1, 0.72, 0.95] }, r > 0.6 ? 4 : 2))),
  part('lamps', true, 200, () => LAMP_POSTS.flatMap(([x, y, z]) => [rod(0.06, 0.09, 3.4, '#4a4640', { at: [x, y + 1.7, z] }, 8), rod(0.24, 0.05, 0.2, '#3a3733', { at: [x, y + 3.5, z] }, 12), rod(0.15, 0.15, 0.06, '#ffdca0', { at: [x, y + 3.38, z], surface: 'lamp' }, 12)])),
]

const free = (x: number, z: number, margin = 2.4) => offShore(x, z) < -3 && Math.abs(x - roadX(z)) > 5.6 && trailAt(x, z).away > margin && climbAt(x, z).away > margin && [YARD, LOOKOUT, FIELD, LANDING, BEACH].every((level) => !inLevel(level, x, z, 1.5)) && Math.hypot(x - KNOLL[0], z - KNOLL[2]) > 6
const on = (x: number, z: number): Vec3 => [x, height(x, z) - 0.1, z]
const strew = (count: number, seed: number, scale: number, most: number): PlantSpot[] => range(count, (i) => { const x = -170 + noise2(i * 12.98 + seed, seed * 7.1) * 200, z = -180 + noise2(i * 7.77 + seed * 3, i * 0.37 + 9) * 360; return { at: on(x, z), turn: i * 2.3, scale: scale * (0.7 + chance(i + seed) * 0.7) } }).filter(({ at: [x, , z] }) => free(x, z) && steep(x, z) < most)
export const BUSHES = strew(620, 1, 1, 1.6), FERNS = strew(520, 2, 0.85, 2)
export const TREES: PlantSpot[] = [[-103, -22], [-104, 4], [-84, -47], [-104, -46], [LANDING.x - 7.5, 115], [BEACH.x - 5, -130]].map(([x, z], i) => ({ at: on(x!, z!), turn: i * 1.9, scale: 0.6 + chance(i) * 0.25 }))
export const WOOD = scatter(900, 3, [-186, -20], [-186, 186], height, (y, x, z) => y > 6 && free(x, z, 4) && steep(x, z) < 1.35 && !(x > -100 && x < roadX(z) + 26 && Math.abs(z + 20) < 34) && Math.hypot(x - KNOLL[0], z - KNOLL[2]) > 22).map((tree) => ({ ...tree, size: tree.size * 0.6 }))
export const grass = (x: number, z: number) => offShore(x, z) < -4 && x < -14 && Math.abs(x - roadX(z)) > 4.6 && trailAt(x, z).away > 1.8 && climbAt(x, z).away > 1.6 && !inLevel(YARD, x, z) && !inLevel(LOOKOUT, x, z) && !inLevel(FIELD, x, z) && !inLevel(LANDING, x, z) && !inLevel(BEACH, x, z) && steep(x, z) < 1.15

export const LAMPS: Lamp[] = [...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.3, z], reach: 16 })), ...HOUSES.map(({ at: [x, y, z] }): Lamp => ({ at: [x + 4.4, y + 2.6, z], power: 0.9, reach: 12, color: '#ffb765' }))]
export const POOLS: Pool[] = [...LAMP_POSTS.slice(3).map(([x, y, z]): Pool => ({ at: [x - 0.5, y + 3.2, z], power: 22, reach: 15, color: '#ffd49a' })), ...HOUSES.map(({ at: [x, y, z] }) => ({ at: [x + 6, y + 3, z] as Vec3, power: 30, reach: 20, color: '#ffb765' }))]
export const ROADS: Road[] = [{ points: ROAD.slice(0, -1), bikes: 9, cars: 2, lanes: { bike: 1.9, car: 1.5 }, pace: 0.8 }]
export const PARKED: Parked[] = range(4, (i): Parked => ({ at: [LOOKOUT.x - 4.4, TOP + 0.03, -30 + i * 1.1], yaw: -Math.PI / 2, paint: ['#a8322a', '#2c4a6e', '#2a2c2e', '#c9992f'][i]! }))
export const canDrive = (x: number, z: number) => Math.abs(x - roadX(z)) < 3.5 || trailAt(x, z).away < 1.2 || inLevel(YARD, x, z, 4) || inLevel(LOOKOUT, x, z, 1)

const DAY = [6, 19] as [number, number], facing = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]; return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 1500), act: i % 2 ? 'breathe' : 'talk', hours: DAY } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: [7, 20], meal } }
/** Who is in the sky by day. */
export const BIRDS: Flock[] = [{ kind: 'raptor', at: [-20, 92, -20], radius: 45, count: 4 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily([-98.2, 63.95, -24.9], 2100),
  ...group([-86, TOP, -27], 3, 1), ...group([-84.6, TOP, -9], 2, 2), ...group([LOOKOUT.x - 1, TOP, -11], 3, 3), ...group([LANDING.x - 1, LANDING.y, 95], 2, 4), { at: [BENCHES[1]!.at[0], TOP, BENCHES[1]!.at[2]], yaw: -Math.PI / 2, look: someone(1541, 'woman'), act: 'look', hours: DAY },
  { at: [LOOKOUT.x + 5.4, TOP, -29], yaw: -Math.PI / 2, look: someone(1545, 'man'), act: 'picture', hours: DAY }, { at: [LOOKOUT.x + 5.3, TOP, -12.4], yaw: -Math.PI / 2 - 0.4, look: someone(1549, 'woman'), act: 'picture', hours: DAY }, { at: [BEACH.x, BEACH.y, -124], yaw: -Math.PI / 2 + 0.3, look: someone(1553, 'man'), act: 'picture', hours: DAY },
  guest(1, 1, 1560, 'eat', 'chao-au-tau'), guest(1, -1, 1563, 'eat', 'chao-au-tau'), guest(3, 1, 1566, 'eat', 'thang-co'), guest(3, -1, 1569, 'table', 'thang-co'),
]
const up = (points: Vec3[]) => points.map(([x, y, z]): Vec3 => [x, y + 0.03, z])
export const WALKS: Walk[] = [{ points: up(TRAIL), count: 9, seed: 1600, hours: DAY, wide: 0.4 }, { points: [[-84, TOP, -40], [-84, TOP, 2]], count: 3, seed: 1640, hours: DAY, wide: 0.4 }, { points: up(CLIMB.slice(0, 4)), count: 2, seed: 1660, hours: DAY, wide: 0.2 }]

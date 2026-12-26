import { t } from '@/shared/i18n'
import type { Block, Spot, Vec3 } from '@/shared/lib/world'
import { MOUTHS } from './cave'
import { CLIMB, FLAT, groundHeight, PEAK } from './terrain'

const box = (position: Vec3, size: Vec3, color: string, more: Partial<Block> = {}): Block => ({ shape: 'box', position, size, color, surface: 'planks', ...more })
const wall = (position: Vec3, size: Vec3, rotation?: Vec3): Block => ({ shape: 'box', position, size, color: '#000000', hidden: true, rotation })
export const DECK = '#8a7257', PALE = '#a58c6c'

/** The pier of Ti Tốp. */
export const PIER = { x: 31, from: 13, to: -17, y: 1.5, wide: 3.4 }
const pier: Block[] = [
  box([PIER.x, PIER.y - 0.16, (PIER.from + PIER.to) / 2], [PIER.wide, 0.16, PIER.from - PIER.to], DECK), box([PIER.x, PIER.y - 0.16, PIER.to - 1.5], [8, 0.16, 5], DECK),
  // Down to the sand
  box([PIER.x, PIER.y - 0.62, PIER.from + 1], [PIER.wide, 0.3, 2.4], DECK), box([PIER.x, PIER.y - 0.32, PIER.from + 0.6], [PIER.wide, 0.3, 1.4], DECK),
]

/** The walk along the foot of the cliff, from the jetty to both mouths of the cave. */
export const WALK = { y: 2.2, z: -128.5, from: -262, to: -114, deep: 3 }
export const JETTY = { x: -196, from: -130, to: -114 }
const ramp = (from: Vec3, to: Vec3, wide: number): Block => {
  const dx = to[0] - from[0], dy = to[1] - from[1], long = Math.hypot(dx, dy)
  return { shape: 'box', position: [(from[0] + to[0]) / 2 + (dy / long) * 0.15, (from[1] + to[1]) / 2 - 0.15 - (dx / long) * 0.15, from[2]], size: [long, 0.3, wide], color: '#9a9282', surface: 'concrete', rotation: [0, 0, Math.atan2(dy, dx)], hidden: true }
}
/** Stairs up to the mouths: foot, head. */
export const CAVE_STAIRS: { from: Vec3; to: Vec3 }[] = [{ from: [-116, WALK.y, -132], to: [-135.5, MOUTHS[0].at[1], -132] }, { from: [-231, WALK.y, -132], to: [-253, MOUTHS[1].at[1], -132] }]
const LANDINGS = MOUTHS.map(({ at: [x, y] }) => ({ x: x - 0.5, y, z: -134.4 }))
const cave: Block[] = [
  box([(WALK.from + WALK.to) / 2, WALK.y - 0.2, WALK.z], [WALK.to - WALK.from, 0.2, WALK.deep], DECK), box([JETTY.x, WALK.y - 0.75, (JETTY.from + JETTY.to) / 2 + 1], [5, 0.2, JETTY.to - JETTY.from - 3], DECK),
  box([JETTY.x, WALK.y - 0.45, JETTY.from + 3.6], [5, 0.2, 1], DECK),
  ...CAVE_STAIRS.map(({ from, to }) => ramp(from, to, 3)), box([-115, WALK.y - 0.2, -132], [2.6, 0.2, 4], DECK), box([-230, WALK.y - 0.2, -132], [2.6, 0.2, 4], DECK),
  ...LANDINGS.map(({ x, y, z }): Block => ({ shape: 'box', position: [x, y - 0.5, z - 0.9], size: [10.4, 0.5, 9.8], color: '#9a9282', surface: 'concrete' })),
  // Railings that keep people out of the water
  wall([(WALK.from + JETTY.x) / 2 - 1.3, WALK.y, WALK.z + WALK.deep / 2], [JETTY.x - WALK.from - 2.6, 1, 0.1]), wall([(WALK.to + JETTY.x) / 2 + 1.3, WALK.y, WALK.z + WALK.deep / 2], [WALK.to - JETTY.x - 2.6, 1, 0.1]),
  ...LANDINGS.map(({ x, y, z }) => wall([x - 1.5, y, z + 4], [7.4, 1, 0.1])),
]

/** The floating village. Everything of it swims on barrels, in the lee of the rocks. */
export const VILLAGE = { x: 160, z: -160, y: 0.75 }
export interface Raft { x: number; z: number; w: number; d: number; house?: { paint: string; trim: string; roof: string; /** The door looks to +z (1) or to -z (-1). */ front: 1 | -1 } }
const raft = (x: number, z: number, w: number, d: number, paint?: string, trim = '#f2ead6', roof = '#7d8f94', front: 1 | -1 = 1): Raft => ({ x: VILLAGE.x + x, z: VILLAGE.z + z, w, d, house: paint ? { paint, trim, roof, front } : undefined })
/** The first one is the eating house where the boats land. */
export const RAFTS: Raft[] = [
  raft(0, 0, 20, 13), raft(21, -1, 11, 10, '#3f9c98', '#f2ead6', '#a5553f'), raft(38, 3, 11, 10, '#5b9a55', '#f0d98a', '#7d8f94'), raft(37, -14, 11, 10, '#d9803a', '#f6ecd2', '#8a4a3a'), raft(20, -18, 11, 10, '#4a83b5', '#f2ead6', '#7d8f94'),
  raft(2, -20, 13, 10, '#e2b84c', '#3f7f9a', '#a5553f'), raft(-16, -17, 10, 10, '#4fa58a', '#f2ead6', '#8a4a3a'), raft(22, 16, 13, 13), raft(-1, 17, 10, 9, '#b8606a', '#f6ecd2', '#7d8f94', -1),
]
/** Planks from raft to raft. */
export const PLANKS: { from: [number, number]; to: [number, number] }[] = ([[10, -1, 15.5, -1], [26.5, 1, 32.5, 1], [33.2, -2, 33.2, -9], [31.5, -15, 25.5, -17], [16.3, -6, 16.3, -13], [14.5, -19, 8.5, -19], [1, -6.5, 1, -15], [-4.5, -19, -11, -18], [21.5, 4, 21.5, 9.5], [-1, 6.5, -1, 12.5]] as const)
  .map(([a, b, c, d]) => ({ from: [VILLAGE.x + a, VILLAGE.z + b], to: [VILLAGE.x + c, VILLAGE.z + d] }))
export const HOUSE = { w: 7.4, d: 5.2, h: 2.7, back: 1.6 }
/** From the boat to the eating house. */
export const GANGWAY = { from: 138.2, to: VILLAGE.x - 9.8, z: VILLAGE.z + 3, wide: 2.2 }
const village: Block[] = [
  box([(GANGWAY.from + GANGWAY.to) / 2, VILLAGE.y - 0.14, GANGWAY.z], [GANGWAY.to - GANGWAY.from, 0.14, GANGWAY.wide], DECK),
  ...RAFTS.map(({ x, z, w, d }) => box([x, VILLAGE.y - 0.14, z], [w, 0.14, d], DECK)),
  ...PLANKS.map(({ from, to }) => { const dx = to[0] - from[0], dz = to[1] - from[1]; return box([(from[0] + to[0]) / 2, VILLAGE.y - 0.13, (from[1] + to[1]) / 2], [Math.hypot(dx, dz) + 0.8, 0.12, 1.5], PALE, { rotation: [0, Math.atan2(-dz, dx), 0] }) }),
  ...RAFTS.flatMap(({ x, z, house }) => (house ? [wall([x, VILLAGE.y, z - house.front * HOUSE.back], [HOUSE.w, HOUSE.h, HOUSE.d])] : [])),
  wall([VILLAGE.x + 5.2, VILLAGE.y, VILLAGE.z - 4.2], [6.4, 2.6, 3]),
]

/** Six posts and two roofs on the summit. */
export const PAVILION: Vec3 = [PEAK.x, PEAK.y, PEAK.z + 1]
export const POSTS = Array.from({ length: 6 }, (_, i): [number, number] => { const angle = (i / 6) * Math.PI * 2 + Math.PI / 6; return [PAVILION[0] + Math.cos(angle) * 3.5, PAVILION[2] + Math.sin(angle) * 3.5] })
/** Looks out over the whole bay, from the end of the steps. */
export const TERRACE = { from: -15, to: 0.4, z: 73.6, deep: 6.4 }
/** What one really walks on, below the drawn steps. */
const climb: Block[] = CLIMB.slice(1).flatMap((to, i): Block[] => {
  const from = CLIMB[i]!, dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], flat = Math.hypot(dx, dz), long = Math.hypot(flat, dy), yaw = Math.atan2(-dz, dx), tilt = Math.atan2(dy, flat), up = flat / long, back = dy / long
  const sunk = (n: number) => (from[n]! + to[n]!) / 2
  return [
    // Its top face passes through both ends.
    { shape: 'box', position: [sunk(0) + (dx / flat) * back * 0.15, sunk(1) - up * 0.15 - 0.15 + 0.03, sunk(2) + (dz / flat) * back * 0.15], size: [long, 0.3, 2.8], color: '#a59c8a', surface: 'concrete', rotation: [0, yaw, tilt], hidden: true },
  ]
})
const summit: Block[] = [
  { shape: 'box', position: [(TERRACE.from + TERRACE.to) / 2, PEAK.y - 0.12, TERRACE.z], size: [TERRACE.to - TERRACE.from, 0.16, TERRACE.deep], color: '#a59c8a', surface: 'tiles' },
  // It stands on masonry, and a landing joins it to the steps and to the pavilion.
  { shape: 'box', position: [(TERRACE.from + TERRACE.to) / 2, PEAK.y - 3.62, TERRACE.z + 0.1], size: [TERRACE.to - TERRACE.from - 0.3, 3.5, TERRACE.deep - 0.4], color: '#8f8778', surface: 'stone' },
  { shape: 'box', position: [-1.45, PEAK.y - 0.13, 78.7], size: [6.5, 0.16, 4.2], color: '#a59c8a', surface: 'tiles' }, { shape: 'box', position: [-1.45, PEAK.y - 2.53, 78.7], size: [6.3, 2.4, 3.9], color: '#8f8778', surface: 'stone' },
  wall([(TERRACE.from + TERRACE.to) / 2, PEAK.y, TERRACE.z - TERRACE.deep / 2 + 0.1], [TERRACE.to - TERRACE.from, 1, 0.14]), wall([TERRACE.from + 0.1, PEAK.y, TERRACE.z], [0.14, 1, TERRACE.deep]),
  { shape: 'cylinder', position: [PAVILION[0], PEAK.y - 0.4, PAVILION[2]], size: [9.4, 0.62, 9.4], color: '#b3a68e', surface: 'concrete' },
  ...POSTS.map(([x, z]): Block => ({ shape: 'cylinder', position: [x, PEAK.y, z], size: [0.36, 3.6, 0.36], color: '#9c3b2c', hidden: true })),
]

export const BENCHES: Vec3[] = [
  [-13, groundHeight(-13, 27), 27], [-22, groundHeight(-22, 22.5), 22.5], [-11.6, PEAK.y + 0.04, 73.2], [-7.6, PEAK.y + 0.04, 75.6],
]
/** The drinks stall behind the beach. */
export const STALL: Vec3 = [-4, FLAT, 30.4]
const beach: Block[] = [wall([STALL[0], STALL[1], STALL[2]], [2.8, 2.6, 1.1]), ...BENCHES.map(([x, y, z]) => wall([x, y, z + 0.05], [1.8, 0.46, 0.5]))]

/** Boards that tell about a place: a post with a panel on it. */
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'dao-ti-top': { at: [6.4, FLAT, 28.6], turn: 0.25 }, 'vinh-ha-long': { at: [-3.2, PEAK.y, 71.4], turn: 0 }, 'hang-sung-sot': { at: [-136.7, MOUTHS[0].at[1], -136.6], turn: -Math.PI / 2 },
  'lang-chai': { at: [VILLAGE.x - 8.6, VILLAGE.y, VILLAGE.z - 5.4], turn: 0 }, 'hon-trong-mai': { at: [VILLAGE.x - 12.4, VILLAGE.y, VILLAGE.z - 21.2], turn: 0 },
}
const boards = Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4]))

export const BLOCKS: Block[] = [...pier, ...cave, ...village, ...climb, ...summit, ...beach, ...boards]

export const SPOTS: Spot[] = [
  { id: 'ti-top', name: t('Bãi Ti Tốp'), position: [2, groundHeight(2, 25), 25], yaw: 0 },
  { id: 'dinh-ti-top', name: t('Đỉnh Ti Tốp'), position: [-2.6, PEAK.y, 77.6], yaw: 0 },
  { id: 'ben-hang', name: t('Hang Sửng Sốt'), position: [JETTY.x, WALK.y, WALK.z], yaw: 0.9 },
  { id: 'cua-van', name: t('Làng chài nổi'), position: [VILLAGE.x - 8, VILLAGE.y, VILLAGE.z + 0.6], yaw: -0.6 },
]

/** Hòn Trống Mái, the cock and the hen. */
export const ROOSTERS: Vec3 = [132, 0, -262]

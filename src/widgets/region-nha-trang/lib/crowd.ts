import type { Act } from '@/entities/character'
import type { BodyName, Look } from '@/shared/config/look'
import type { Hours } from '@/shared/lib/hours'
import { clamp, easeShare, smoothstep } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import { BASKETS, BENCHES, BOATS, JOURNAL_SPOT, LOTUS, MARKET } from './layout'
import { PALMS } from './palms'
import { chairAt } from './seats'
import { TABLES } from './tables'
import { BAR, CAFE, CAFE_TABLES, SOFAS } from './venues'
import { groundHeight, ISLAND_PLAZA, shoreZ, TEMPLE_HILL, TOWN } from './terrain'

const chance = (i: number) => { const s = Math.sin(i * 53.9 + 8.3) * 43758.5453; return s - Math.floor(s) }
const pick = <T>(list: readonly T[], i: number) => list[Math.floor(chance(i) * list.length)]!

const MEN: BodyName[] = ['male-adult-01', 'male-adult-09', 'male-adult-14', 'wood-male-01'], WOMEN: BodyName[] = ['female-adult-02', 'female-adult-03', 'female-adult-05', 'female-adult-09', 'female-adult-12'], RUNNERS: BodyName[] = ['sports-male-04', 'sports-female-02']
const SHIRTS = [undefined, '#e8e4da', '#8fb0c4', '#c9604a', '#3e5c78', '#d9b65a', '#6f8f5f', '#b98a9a', '#4a4f55', '#dcd0b8'], TROUSERS = [undefined, undefined, '#2b2f36', '#5a5246', '#39485c', '#8b8068']
/** Someone different for every number. */
export function someone(i: number, kind: 'any' | 'man' | 'woman' | 'runner' | 'child' = 'any'): Look {
  const body = kind === 'child' ? 'male-child-01' : pick(kind === 'runner' ? RUNNERS : kind === 'man' ? MEN : kind === 'woman' ? WOMEN : chance(i + 0.5) < 0.5 ? MEN : WOMEN, i)
  return { body, shirt: pick(SHIRTS, i * 3 + 1), trousers: pick(TROUSERS, i * 5 + 2), tan: 0.25 + chance(i * 7) * 0.5, hat: kind !== 'runner' && kind !== 'child' && body !== 'wood-male-01' && chance(i * 11) < 0.12 }
}

/** Someone who stays in one place. */
export interface Stander { at: Vec3; yaw: number; look: Look; act: Act; hours?: Hours; meal?: string }
const DAY: Hours = [5.2, 22.5], EVENING: Hours = [17, 23], OPEN: Hours = [16, 24]
const facing = (from: Vec3, to: Vec3) => Math.atan2(from[0] - to[0], from[2] - to[2])

/** People in a circle who talk to each other. */
function group(x: number, z: number, count: number, seed: number, hours: Hours = DAY): Stander[] {
  const y = z < 34 && z > -100 ? groundHeight(x, z) : TOWN, middle: Vec3 = [x, y, z]
  return Array.from({ length: count }, (_, i): Stander => {
    const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]
    return { at, yaw: facing(at, middle), look: someone(seed * 10 + i), act: i % 2 ? 'breathe' : 'talk', hours }
  })
}
/** The body rests a little in front of the middle of a seat. */
const onBench = (bench: number, side: number, seed: number, act: Act, kind?: 'man' | 'woman'): Stander => { const [x, y, z] = BENCHES[bench]!; return { at: [x + side, y, z - 0.06], yaw: 0, look: someone(seed, kind), act, hours: DAY } }
const atTable = (table: number, side: 1 | -1, seed: number, act: Act, meal: string, hours: Hours): Stander => { const [x, y, z] = chairAt(TABLES[table]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, meal, hours } }
const onSand = (x: number, z: number): Vec3 => [x, groundHeight(x, z), z]
const posing = onSand(16, 13), taking = onSand(16.6, 16.4), child = onSand(-9.5, 9.5), other = onSand(-8.4, 9.2), parent = onSand(-8.6, 11.2)

/** Benches that somebody already sits on. */
export const TAKEN_BENCHES = [2, 5, 7]

export const STANDERS: Stander[] = [
  onBench(2, -0.42, 3, 'look', 'man'), onBench(2, 0.42, 14, 'sit', 'woman'), onBench(5, 0.1, 21, 'sit', 'man'), onBench(7, -0.4, 33, 'look'), onBench(7, 0.42, 38, 'look'),
  atTable(1, -1, 41, 'eat', 'bun-cha-ca', DAY), atTable(1, 1, 46, 'table', 'bun-cha-ca', DAY), atTable(3, 1, 52, 'eat', 'nem-nuong', DAY), atTable(3, -1, 57, 'table', 'nem-nuong', DAY),
  ...[5, 6, 7, 8, 9].flatMap((table, i) => [atTable(table, 1, 60 + i * 5, i % 2 ? 'table' : 'eat', i % 2 ? 'nem-nuong' : 'banh-can', EVENING), ...(i % 3 ? [atTable(table, -1, 63 + i * 5, i % 2 ? 'eat' : 'table', 'banh-can', EVENING)] : [])]),
  ...group(6, 40.6, 3, 2), ...group(-31, 40.5, 2, 5), ...group(68, 40.4, 2, 7), ...group(52, 17, 3, 9), ...group(-46.6, 29.5, 2, 12), ...group(-70.5, 30.6, 3, 27), ...group(214, 52, 3, 15), ...group(106, 61.6, 2, 18, EVENING), ...group(379, 57, 3, 22),
  // Holiday pictures, and a child digging in the sand
  { at: posing, yaw: facing(posing, taking), look: someone(71, 'woman'), act: 'breathe', hours: [6, 18.5] }, { at: taking, yaw: facing(taking, posing), look: someone(73, 'man'), act: 'picture', hours: [6, 18.5] },
  { at: child, yaw: facing(child, other), look: someone(75, 'child'), act: 'crouch', hours: [6, 18.5] }, { at: other, yaw: facing(other, child), look: { ...someone(77, 'child'), shirt: '#d9a53a' }, act: 'crouch', hours: [6, 18.5] }, { at: parent, yaw: facing(parent, child), look: someone(79, 'woman'), act: 'phone', hours: [6, 18.5] },
  // Waiting for the bus
  { at: [56.4, TOWN, 42.4], yaw: Math.PI, look: someone(81, 'woman'), act: 'phone', hours: DAY }, { at: [59.6, TOWN, 42.2], yaw: Math.PI + 0.5, look: someone(84, 'man'), act: 'breathe', hours: DAY },
  // Sellers of the night market, and people in front of their goods
  ...MARKET.slice(1).map(([x, y, z], i): Stander => ({ at: [x + 0.3, y, z + 1.25], yaw: 0, look: { ...someone(90 + i * 3), hat: i % 4 === 0 }, act: i % 3 ? 'work' : 'talk', hours: EVENING })),
  ...MARKET.filter((_, i) => i % 3 === 2).map(([x, y, z], i): Stander => ({ at: [x - 0.4, y, z - 1.35], yaw: Math.PI, look: someone(130 + i * 3), act: i % 2 ? 'phone' : 'breathe', hours: EVENING })),
  // The café on the beach, by day and in the evening
  { at: [CAFE.at[0] + 5.6, CAFE.at[1], CAFE.at[2] + 2.2], yaw: 0, look: { ...someone(501, 'woman'), shirt: '#3a4a44', hat: false }, act: 'work', hours: [6, 23.5] }, { at: [CAFE.at[0] + 4.1, CAFE.at[1], CAFE.at[2] + 2.3], yaw: 0.2, look: { ...someone(507, 'man'), shirt: '#3a4a44', hat: false }, act: 'work', hours: [6, 23.5] },
  { at: [CAFE.at[0] + 4.9, CAFE.at[1], CAFE.at[2] + 0.1], yaw: Math.PI, look: { ...someone(512), hat: false }, act: 'phone', hours: [7, 22.5] },
  ...CAFE_TABLES.flatMap(({ x, z, turn }, i) => ([-1, 1] as const).filter((side) => (i + side) % 3 !== 0).map((side): Stander => ({ at: [CAFE.at[0] + x + side * 0.62 * Math.cos(turn), CAFE.at[1], CAFE.at[2] + z - side * 0.62 * Math.sin(turn)], yaw: turn + side * (Math.PI / 2), look: { ...someone(520 + i * 7 + side), hat: false }, act: (i + (side > 0 ? 1 : 0)) % 2 ? 'table' : 'sit', hours: [6.5, 23] }))),
  // The bar at the end of the pier
  { at: [BAR.at[0] + 1.2, BAR.at[1], BAR.at[2] + 0.95], yaw: Math.PI, look: { ...someone(561, 'man'), shirt: '#24282c', hat: false }, act: 'work', hours: OPEN }, { at: [BAR.at[0] - 1, BAR.at[1], BAR.at[2] - 0.95], yaw: 0, look: { ...someone(566, 'woman'), shirt: '#24282c', hat: false }, act: 'work', hours: OPEN }, { at: [BAR.at[0] + 6.6, BAR.at[1], BAR.at[2] + 5.75], yaw: 0, look: { ...someone(571, 'man'), hat: false }, act: 'work', hours: OPEN },
  ...[[-1.8, -2.55, Math.PI], [-0.6, -2.6, Math.PI + 0.4], [1.7, -2.55, Math.PI - 0.3], [-3.75, 1.2, -1.57], [3.8, -0.6, 1.4], [1.9, 2.75, 0]].map(([x, z, yaw], i): Stander => ({ at: [BAR.at[0] + x!, BAR.at[1], BAR.at[2] + z!], yaw: yaw!, look: { ...someone(580 + i * 5), hat: false }, act: (['breathe', 'talk', 'phone'] as const)[i % 3]!, hours: OPEN })),
  ...SOFAS.filter((_, i) => i !== 1 && i !== 2).flatMap(({ x, z, yaw }, i) => ([-0.5, 0.5] as const).filter((side) => i < 3 || side > 0).map((side): Stander => ({ at: [BAR.at[0] + x + side * Math.cos(yaw), BAR.at[1], BAR.at[2] + z - side * Math.sin(yaw)], yaw, look: { ...someone(620 + i * 9 + side * 4), hat: false }, act: side > 0 ? 'look' : 'sit', hours: OPEN }))),
  ...[[4.2, 5.2], [5.4, 3.6], [3.1, 4.4]].map(([x, z], i): Stander => ({ at: [BAR.at[0] + x!, BAR.at[1], BAR.at[2] + z!], yaw: 2.4 + i * 1.8, look: { ...someone(660 + i * 6), hat: false }, act: i % 2 ? 'breathe' : 'talk', hours: [18.5, 24] })),
  // Visitors: quiet ones at the towers, others at the station and on the island
  ...[[-6, -12], [-4.9, -12.3], [6, -9]].map(([x, z], i): Stander => { const at: Vec3 = [TEMPLE_HILL.x + x!, groundHeight(TEMPLE_HILL.x + x!, TEMPLE_HILL.z + z!), TEMPLE_HILL.z + z!]; return { at, yaw: Math.PI + 0.3 - i * 0.2, look: { ...someone(150 + i * 4), hat: i === 2 }, act: 'breathe', hours: [6, 18] } }),
  ...[[-9, -3], [-8, -2.4], [13, -4]].map(([x, z], i): Stander => ({ at: [ISLAND_PLAZA.x + x!, ISLAND_PLAZA.y, ISLAND_PLAZA.z + z!], yaw: i * 1.9 + 0.6, look: someone(170 + i * 4), act: (['talk', 'breathe', 'picture'] as const)[i]!, hours: DAY })),
]

/** Someone on the way. All of them stay near the player, like the traffic. */
export interface Stroller {
  readonly path: 'promenade' | 'shore' | 'market'
  readonly look: Look
  readonly way: 1 | -1
  readonly lane: number
  readonly wish: number
  readonly seed: number
  x: number
  y: number
  z: number
  speed: number
  yaw: number
  /** Steps aside for others. */
  aside: number
}

const NEAR = { promenade: 85, shore: 80, market: 26 }
const ROUND: [x: number, z: number, radius: number][] = [
  [LOTUS[0], LOTUS[2], 6.4], ...BOATS.slice(0, 2).map(({ at }): [number, number, number] => [at[0], at[2], 2.7]), ...BASKETS.map(([x, , z]): [number, number, number] => [x, z, 1.5]), [JOURNAL_SPOT[0], JOURNAL_SPOT[2], 1.1],
  [16.3, 14.7, 2.6], [-9, 10, 2], ...PALMS.map(({ position: [x, , z] }): [number, number, number] => [x, z, 0.75]),
]
/** The lane of someone at `x`, with a bow around whatever stands in it. */
export function laneAt(path: Stroller['path'], lane: number, x: number): number {
  let z = path === 'promenade' ? 38.4 + lane : path === 'shore' ? shoreZ(x) + 5.4 + lane : 64.45 + lane * 0.4
  if (path === 'market') return z
  for (const [ox, oz, radius] of ROUND) {
    const reach = radius + 4, away = Math.abs(x - ox)
    if (away > reach || Math.abs(z - oz) > radius) continue
    // Always past on the side of the sea for things on the sand, and on the side of the town on the promenade.
    const side = path === 'shore' && radius < 3 ? (z < oz ? -1 : 1) : 1, clear = oz + side * (radius + 0.25 * Math.abs(z - oz))
    z += (clear - z) * (1 - smoothstep(radius * 0.8, reach, away))
  }
  return z
}

export function createStrollers(share: number): Stroller[] {
  const list: Stroller[] = [], add = (path: Stroller['path'], look: Look, way: 1 | -1, lane: number, wish: number, x: number) => {
    const seed = list.length
    list.push({ path, look, way, lane, wish, seed, x, y: 0, z: laneAt(path, lane, x), speed: wish, yaw: way > 0 ? -Math.PI / 2 : Math.PI / 2, aside: 0 })
  }
  const some = (count: number) => Math.max(Math.round(count * share), 1)
  for (let i = 0; i < some(10); i++) {
    const way = i % 2 ? 1 : -1, x = (i / some(10)) * 170 - 85 + chance(i) * 9, lane = way > 0 ? 0.35 + chance(i + 3) * 0.5 : -0.75 - chance(i + 3) * 0.4, wish = 1.05 + chance(i + 7) * 0.45
    add('promenade', someone(200 + i * 3), way, lane, wish, x)
    if (i % 3 === 0) add('promenade', someone(202 + i * 3, i % 2 ? 'woman' : 'man'), way, lane + 0.62, wish, x + 0.15)
    if (i % 5 === 1) add('promenade', someone(203 + i * 3, 'child'), way, lane - 0.55, wish, x - 0.1)
  }
  for (let i = 0; i < some(4); i++) add('promenade', someone(260 + i * 3, 'runner'), i % 2 ? 1 : -1, i % 2 ? 1.35 : -1.45, 2.7 + chance(i + 20) * 0.7, i * 40 - 70)
  for (let i = 0; i < some(5); i++) add('shore', someone(280 + i * 3, i % 3 === 2 ? 'runner' : 'any'), i % 2 ? 1 : -1, i % 3 === 2 ? 0.4 : 1.4 + (i % 2) * 0.8, i % 3 === 2 ? 2.9 : 0.75 + chance(i + 30) * 0.3, i * 31 - 70)
  for (let i = 0; i < some(6); i++) add('market', someone(310 + i * 3), i % 2 ? 1 : -1, i % 2 ? 0.8 : -0.8, 0.65 + chance(i + 40) * 0.35, 85 + i * 6)
  return list
}

/** On which stretch people walk: up to the river on one side, the museum on the other. */
const ENDS = { promenade: [-190, 372], shore: [-150, 330], market: [80, 121] } as const

export function stepStrollers(all: Stroller[], player: { x: number; z: number }, delta: number) {
  if (delta <= 0) return
  for (const one of all) {
    const { path, way } = one, [low, high] = ENDS[path], centre = path === 'market' ? 100 : clamp(player.x, low + NEAR[path], high - NEAR[path])
    // Others in front: past them, or for a moment slower.
    let push = 0, wish = one.wish
    const meet = (x: number, z: number, room: number) => {
      const ahead = (x - one.x) * way, beside = one.z - z
      if (ahead < -0.4 || ahead > 1 + one.speed || Math.abs(beside) > room) return
      push += (beside >= 0 ? 1 : -1) * (room - Math.abs(beside))
      if (ahead < 0.8 && ahead > 0 && Math.abs(beside) < 0.35) wish = 0
    }
    meet(player.x, player.z, 0.95)
    for (const other of all) if (other !== one && other.path === path && (other.way !== way || other.wish < one.wish - 0.2)) meet(other.x, other.z, 0.6)
    one.aside += (clamp(push, -1.1, 1.1) - one.aside) * easeShare(push ? 3 : 1.2, delta)
    one.speed += (wish - one.speed) * easeShare(4, delta)

    const before = one.z
    one.x += way * one.speed * delta
    const off = one.x - centre
    let jumped = false
    if (Math.abs(off) > NEAR[path] + 1) { one.x = centre - Math.sign(off) * NEAR[path]; jumped = true }
    one.z = laneAt(path, one.lane, one.x) + one.aside
    one.y = path === 'shore' ? groundHeight(one.x, one.z) : TOWN + 0.04
    const yaw = Math.atan2(-way * Math.max(one.speed, 0.3) * delta, jumped ? 0 : -(one.z - before)), turn = yaw - one.yaw
    one.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(8, delta)
  }
}

/** Whether people are out here at this hour. */
export const OUT: Record<Stroller['path'], Hours> = { promenade: [4.8, 23.5], shore: [5, 19.5], market: EVENING }

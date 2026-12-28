import type { Act } from '@/entities/character'
import { chairAt, daily, flyers, someone, type Stander } from '@/features/locals'
import type { Hours } from '@/shared/lib/hours'
import type { Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { KiteSpot } from '@/shared/nature/Kites'
import { CAVE } from './cave'
import { BENCHES, JETTY, VILLAGE, WALK } from './layout'
import { TABLES } from './tables'
import { groundHeight, PEAK } from './terrain'

const DAY: Hours = [6, 18.6], LONG: Hours = [6, 21.5]
const facing = (from: Vec3, to: Vec3) => Math.atan2(from[0] - to[0], from[2] - to[2])
const sand = (x: number, z: number): Vec3 => [x, groundHeight(x, z), z], top = (x: number, z: number): Vec3 => [PEAK.x + x, PEAK.y, PEAK.z + z], raft = (x: number, z: number): Vec3 => [VILLAGE.x + x, VILLAGE.y, VILLAGE.z + z]
/** Two or three who talk with each other. */
const group = ([x, y, z]: Vec3, count: number, seed: number, hours: Hours = DAY): Stander[] => Array.from({ length: count }, (_, i) => {
  const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.62, y, z + Math.cos(angle) * 0.62]
  return { at, yaw: facing(at, [x, y, z]), look: someone(seed * 10 + i + 700), act: i % 2 ? 'breathe' : 'talk', hours }
})
const atTable = (table: number, side: 1 | -1, seed: number, act: Act, meal: string): Stander => { const [x, y, z] = chairAt(TABLES[table]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * (Math.PI / 2), look: { ...someone(seed), hat: false }, act, hours: LONG, meal } }
const inCave = (section: number, aside: number, yaw: number, seed: number, act: Act): Stander => { const { at: [x, y, z], side } = CAVE[section]!; return { at: [x + side[0] * aside, y, z + side[1] * aside], yaw, look: { ...someone(seed), hat: false }, act, hours: [7, 18] } }
const posing = sand(-24, 14.5), taking = sand(-22.4, 17), child = sand(8, 23.4), other = sand(9.1, 23), parent = sand(8.7, 25.2)

/** Black kites over the summit, and egrets low over the water. */
export const BIRDS: Flock[] = [{ kind: 'raptor', at: [PEAK.x, PEAK.y + 26, PEAK.z - 10], radius: 42, count: 6 }, { kind: 'egret', at: [-4, 5, -2], radius: 16, count: 7 }]
export const KITES: KiteSpot[] = [{ at: sand(-1, 20.5), wind: 0.15 }, { at: sand(20.5, 23), wind: -0.2 }]
export const STANDERS: Stander[] = [
  // Exercise at dawn, a rest at noon, an evening together
  ...daily(sand(-14, 23.5), 3400).map((who) => ({ ...who, at: sand(who.at[0], who.at[2]) })), ...flyers(KITES, 3470),
  // The beach
  { at: [BENCHES[1]![0] - 0.4, BENCHES[1]![1], BENCHES[1]![2] - 0.06], yaw: 0, look: someone(702, 'woman'), act: 'look', hours: DAY }, { at: [BENCHES[1]![0] + 0.42, BENCHES[1]![1], BENCHES[1]![2] - 0.06], yaw: 0, look: someone(707, 'man'), act: 'sit', hours: DAY },
  { at: posing, yaw: facing(posing, taking), look: someone(711, 'woman'), act: 'breathe', hours: DAY }, { at: taking, yaw: facing(taking, posing), look: someone(714, 'man'), act: 'picture', hours: DAY },
  { at: child, yaw: facing(child, other), look: someone(717, 'child'), act: 'crouch', hours: DAY }, { at: other, yaw: facing(other, child), look: { ...someone(719, 'child'), shirt: '#4f9ab0' }, act: 'crouch', hours: DAY }, { at: parent, yaw: facing(parent, child), look: someone(723), act: 'phone', hours: DAY },
  ...group(sand(-7.5, 25.6), 3, 3), ...group(sand(15, 21), 2, 6),
  // The summit
  { at: [-13.4, PEAK.y + 0.04, 71.5], yaw: 0.25, look: someone(731, 'man'), act: 'picture', hours: DAY }, { at: [-4.8, PEAK.y + 0.04, 74.6], yaw: 0.2, look: someone(735, 'woman'), act: 'breathe', hours: DAY }, ...group(top(1.3, 2.4), 3, 9),
  // The cave and its jetty
  ...group([JETTY.x + 6, WALK.y, WALK.z], 2, 12, [7, 18]), inCave(30, 0.9, 2.2, 741, 'picture'), inCave(33, -0.8, -0.6, 744, 'breathe'), inCave(56, 0.8, 2.6, 748, 'talk'), inCave(57, -0.2, -0.4, 752, 'breathe'), inCave(80, -0.9, 0.5, 756, 'picture'), inCave(83, 0.7, 2.9, 759, 'phone'),
  // The floating village: guests, and those who mend nets
  atTable(2, 1, 761, 'eat', 'cha-muc'), atTable(2, -1, 764, 'table', 'bun-be-be'), atTable(3, 1, 768, 'eat', 'bun-be-be'), atTable(5, -1, 771, 'table', 'cha-muc'), atTable(5, 1, 776, 'eat', 'cha-muc'),
  { at: raft(18, 11.6), yaw: 0.4, look: { ...someone(781, 'woman'), hat: true }, act: 'crouch', hours: DAY }, { at: raft(26.4, 14.8), yaw: 1.9, look: { ...someone(784, 'man'), hat: true }, act: 'work', hours: DAY }, { at: raft(17, 3), yaw: 2.6, look: someone(788, 'woman'), act: 'crouch', hours: DAY },
  { at: raft(40.4, 6), yaw: 3, look: someone(792, 'man'), act: 'breathe', hours: DAY }, { at: raft(0, -15.9), yaw: 2.8, look: { ...someone(795, 'man'), hat: true }, act: 'crouch', hours: DAY }, { at: raft(-13, -13), yaw: 0.2, look: someone(797, 'child'), act: 'crouch', hours: DAY },
]

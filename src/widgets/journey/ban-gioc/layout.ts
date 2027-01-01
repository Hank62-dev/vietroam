import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import { chairAt, daily, inDress, someone, TAY } from '@/features/locals'
import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
import { box, move, rod } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Flock } from '@/shared/nature/Birds'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { Blades } from '@/shared/nature/Grass'
import type { KiteSpot } from '@/shared/nature/Kites'
import { part, type Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import { scatter } from '@/shared/nature/lib/scatter'
import { bench, stall } from '@/shared/nature/models/beach'
import { chance, infoBoards, railing, range } from '@/shared/nature/models/build'
import { boulder } from '@/shared/nature/models/boulder'
import { drying, mortar, sacks } from '@/shared/nature/models/highland'
import { table } from '@/shared/nature/models/meal'
import { oldLamp, parkedAlong } from '@/shared/nature/models/street'
import { coursesOf } from '@/shared/nature/models/tunnel'
import { basket, dryWall } from '../ha-giang/models'
import type { Vessel } from '../kit/fleet'
import type { Parked, Walk } from '../kit/plan'
import { bend, type Road } from '../kit/roads'
import { post, ribbon, slopes, solid, wall } from '../kit/ways'
import { bare, BRIDGE_X, CURTAINS, edgeAt, FORGE, GROVE, inLevel, inRice, isRipe, land, LEDGE, MARKET, MOUTH, onRoad, onWay, PLAIN, POOL, QUAY, ROAD, STEPS, stream, TUNNELS, VILLAGE, WHEEL_YARD, YARD } from './land'
import { archBridge, canopy, chestnutPan, cliff, culvert, duckRoast, fallen, flume, forge, HOUSE, landing, RAFT_HALF, sheets, steamTable, stoneHouse, wheelStand } from './models'

const { height, offShore } = land, Y = PLAIN + 0.02, V = YARD + 0.02, S = Math.PI, W = S / 2
const on = (x: number, z: number, sunk = 0.08): Vec3 => [x, height(x, z) - sunk, z]

// ——— On the water ———
const DECK_Y = 0.7, JETTY = { x: -12, z0: -44.2, z1: -49.4 }, ROCK_LANDING: Vec3 = [-7.5, DECK_Y, -96.4]
export const STOPS: Stop[] = [{ name: t('Bến bè'), berth: [-12, -51.6], ashore: { position: [JETTY.x, DECK_Y + 0.02, -47], yaw: 0 } }, { name: t('Chân thác'), berth: [-7.5, -91.4], ashore: { position: [ROCK_LANDING[0], DECK_Y + 0.02, -96], yaw: -0.9 } }]
/** Once around the pool, along the side falls and then in front of the great ones. */
export const WAY: [x: number, z: number][] = [[-12, -51.6], [-30, -54], [-41, -64], [-39, -78], [-28, -88], [-7.5, -91.4], [6, -90.4], [22, -86], [33, -74], [26, -60], [6, -53]]
export const FLEET: Vessel[] = [
  { kind: 'red', x: -22, z: -47.4, yaw: 0.1, half: RAFT_HALF }, { kind: 'blue', x: 1, z: -46.6, yaw: -0.15, half: RAFT_HALF }, { kind: 'blue', x: 48, z: -72, yaw: 0, half: RAFT_HALF, crew: 3, guests: [[0.9, 0.58, 0.6], [-0.4, 0.58, -0.6]], round: { rx: 6, rz: 9, speed: 0.6, start: 1 } },
]

// ——— Houses, stalls, the forge ———
interface Home { x: number; z: number }
const HOMES: Home[] = [[-77, 86], [-61.5, 86.6], [-46, 86], [-14, 86], [2, 86.6], [-69, 101], [-30, 99.6], [-7, 101]].map(([x, z]) => ({ x: x!, z: z! }))
const inHome = ({ x, z }: Home, ax: number, up: number, az: number): Vec3 => [x - ax, YARD + up, z - az]
export const COUNTERS = { vit: [14, PLAIN, 4.4] as Vec3, banh: [30, PLAIN, 4.4] as Vec3, de: [46, PLAIN, 4.4] as Vec3 }, STALL: Vec3 = [56.4, PLAIN, 6]
export const TABLES: Table[] = [
  { at: [11.4, Y, 8.6], foodId: 'vit-quay', view: S * 0.8, chairs: '#c23a2c' }, { at: [16.4, Y, 8.6], chairs: '#2d63a8' }, { at: [27.4, Y, 8.6], foodId: 'banh-cuon-canh', view: S * 0.8, chairs: '#2f7d55' }, { at: [32.4, Y, 8.6], chairs: '#2f7d55' }, { at: [43.4, Y, 8.6], foodId: 'hat-de', view: S * 0.8, chairs: '#6a4a2e' }, { at: [48.4, Y, 8.6], chairs: '#6a4a2e' },
]
export const WHEELS: Vec3[] = [[16, 1.65, 44.6], [22.4, 1.65, 44.2]]
export const BOARD_SPOTS: Record<string, { at: Vec3; turn: number }> = {
  'thac-ban-gioc': { at: [-4.4, 1.5, -36.8], turn: 0 }, 'nguom-ngao': { at: [-90.4, PLAIN, 8.6], turn: 0.7 }, 'khuoi-ky': { at: [-25.6, YARD, 70.6], turn: 0 }, 'phuc-sen': { at: [-59.6, PLAIN, 28.6], turn: 0 }, 'con-nuoc': { at: [8.4, PLAIN, 35.2], turn: -0.5 }, 'rung-de': { at: [24, YARD, 72], turn: 0.3 },
}
export const BENCHES = [{ at: [-19.4, 1.5, -37.4] as Vec3, yaw: 0 }, { at: [LEDGE.x + 3.4, LEDGE.y, LEDGE.z - 2.4] as Vec3, yaw: -1.1 }, { at: [-38, YARD, 72.4] as Vec3, yaw: 0, taken: true }, { at: [22, PLAIN, 38.4] as Vec3, yaw: S }]
const LEDGE_RAIL: [Vec3, Vec3] = [[LEDGE.x + 7, LEDGE.y, LEDGE.z - 5.6], [LEDGE.x + 7, LEDGE.y, LEDGE.z + 1.4]], QUAY_RAILS: [Vec3, Vec3][] = [[[-23.4, 1.5, -41.6], [-14, 1.5, -41.6]], [[-10, 1.5, -41.6], [-1, 1.5, -41.6]]]
const fence = ([a, b]: [Vec3, Vec3]) => wall([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], [Math.hypot(b[0] - a[0], b[2] - a[2]), 1.1, 0.15], Math.atan2(-(b[2] - a[2]), b[0] - a[0]))
const BRIDGE = { z: 51, long: 17.4, y: PLAIN + 0.05 }
const SACKS: Vec3 = [-52.4, YARD, 78.4], MORTAR: Vec3 = [-20.4, YARD, 79.4], MATS: [x: number, z: number, w: number, d: number][] = [[-66, 74, 5, 3], [-58, 75, 4, 3], [-4, 79, 5, 2.4]]
/** Low walls of stones without mortar, with a gap where the path comes up. */
const YARD_WALLS: [Vec3, Vec3][] = [[[-82, YARD, 67.6], [-34, YARD, 67.6]], [[-26, YARD, 67.6], [8, YARD, 67.6]]]

const COURSES = coursesOf(TUNNELS[0]!).courses
/** Stones that have grown up from the floor of the cave, along its walls. */
export const PILLARS = COURSES.slice(4, -4).flatMap(({ at: [x, z], side: [sx, sz], half }, i) => (i % 6 === 5 || chance(i + 70) > 0.62 ? [] : [chance(i + 20) > 0.5 ? 1 : -1].map((way) => { const px = x + sx * half * way * 0.74, pz = z + sz * half * way * 0.74, long = 0.5 + chance(i + 40) ** 1.6 * 3.4; return { at: [px, height(px, pz) - 0.15, pz] as Vec3, thick: 0.16 + long * 0.13, long } })))

export const BLOCKS: Block[] = [
  ...HOMES.flatMap((home) => [wall(inHome(home, 0, 0, 0), [HOUSE.w, 6, HOUSE.d + 0.7]), wall(inHome(home, -HOUSE.w / 2 + 3.2, 0, HOUSE.d / 2 + 0.65), [4.9, 2, 1.3])]),
  solid([BRIDGE_X, BRIDGE.y - 0.4, BRIDGE.z], [3.4, 0.4, BRIDGE.long], '#8f8a7c', { hidden: true }), ...[-1, 1].map((k) => wall([BRIDGE_X + k * 1.58, BRIDGE.y, BRIDGE.z], [0.4, 1, BRIDGE.long - 1.2])),
  solid([JETTY.x, DECK_Y - 0.2, (JETTY.z0 + JETTY.z1) / 2], [3.2, 0.2, JETTY.z0 - JETTY.z1], '#9c7c52', { hidden: true }), ...slopes([[JETTY.x, 1.47, -41.3], [JETTY.x, DECK_Y, -44.3]], 3), solid([ROCK_LANDING[0], DECK_Y - 0.2, ROCK_LANDING[2]], [7, 0.2, 6], '#9c7c52', { hidden: true }),
  ...Object.values(COUNTERS).map((at) => wall(at, [2.3, 1, 0.9])), wall([COUNTERS.vit[0] - 1.75, PLAIN, COUNTERS.vit[2] + 0.1], [0.9, 1, 0.9]), wall(STALL, [2.8, 2.6, 1.1]),
  wall([FORGE.x, PLAIN, FORGE.z + 2.6], [7.8, 2.5, 0.3]), wall([FORGE.x - 2.5, PLAIN, FORGE.z + 1.4], [1.9, 1.6, 1.3]), wall([FORGE.x + 0.3, PLAIN, FORGE.z + 1.6], [3, 0.8, 0.7]), wall([FORGE.x + 2.9, PLAIN, FORGE.z + 1.6], [1.4, 0.4, 0.4]),
  ...WHEELS.map(([x, , z]) => wall([x, -1, z], [4.6, 5, 1.8])), ...YARD_WALLS.map(([a, b]) => wall([(a[0] + b[0]) / 2, YARD, a[2]], [b[0] - a[0], 0.95, 0.6])), fence(LEDGE_RAIL), ...QUAY_RAILS.map(fence), wall([SACKS[0] + 0.95, YARD, SACKS[2]], [2.8, 0.9, 1]), post(MORTAR, 0.6, 0.7),
  ...Object.values(BOARD_SPOTS).map(({ at }) => wall(at, [0.4, 1.4, 0.4])), ...BENCHES.map(({ at, yaw }) => wall(at, [1.8, 0.46, 0.5], yaw)),
  ...PILLARS.map(({ at, thick, long }) => post(at, thick * 1.8, long)),
]

// ——— Ways ———
const MAIN_ROAD = bend(ROAD, 4).map(([x, , z]): Vec3 => [x, height(x, z) + 0.07, z])
export const ROADS: Road[] = [{ points: MAIN_ROAD, bikes: 9, cars: 2, lanes: { bike: 2.1, car: 1.5 }, pace: 0.65 }]
export const canDrive = (x: number, z: number) => onRoad(x, z) || inLevel(MARKET, x, z, -1) || inLevel(FORGE, x, z, -1) || inLevel(MOUTH, x, z, -1) || (inLevel(VILLAGE, x, z, -1) && z > 69 && z < 79)
export const PARKED: Parked[] = [...parkedAlong([38, PLAIN + 0.04, 13.4], [45, PLAIN + 0.04, 13.4], 0, 4), ...parkedAlong([-58, PLAIN + 0.04, 26.4], [-55, PLAIN + 0.04, 26.4], 0, 9), ...parkedAlong([-84, PLAIN + 0.04, 15.6], [-80, PLAIN + 0.04, 15.6], S, 2)]

// ——— What one sees ———
const facing = (at: Vec3, turn: number, pieces: ReturnType<typeof canopy>) => move(pieces, { at, turn: [0, turn, 0] })
const LAMP_POSTS: Vec3[] = [[-9, PLAIN, 14.2], [4, PLAIN, 13.6], [22, PLAIN, 13.8], [38.4, PLAIN, 14.6], [-50, PLAIN, 25], [-74, PLAIN, 26], [-16.6, 1.5, -35.6], [-7, 1.5, -35.6], [-34, YARD, 70], [-54, YARD, 71], [-8, YARD, 71], [12, YARD, 73], [-94.6, PLAIN, 9.4]]
/** Small lights along the floor of the cave, warm and cool by turns. */
const CAVE_LIGHTS = COURSES.filter((_, i) => i % 6 === 3).map(({ at: [x, z], side: [sx, sz], half }, i) => { const way = i % 2 ? 1 : -1; return { x: x + sx * half * 0.84 * way, z: z + sz * half * 0.84 * way, paint: ['#ffb46a', '#8fe0c8', '#ffd08a', '#b9a4ff'][i % 4]! } })
/** Where the stream runs at some place along the valley. */
const streamZ = (x: number) => { let best = 50, away = Infinity; for (let z = 36; z < 60; z += 0.5) { const far = stream(x, z).away; if (far < away) { away = far; best = z } } return best }
const streamStones = () => range(150, (i) => ({ x: -172 + i * 1.8, i })).filter(({ x }) => Math.abs(x - BRIDGE_X) > 3.4 && Math.abs(x - 67) > 9 && Math.abs(x - 19) > 6.5 && x < 92).map(({ x, i }) => { const z = streamZ(x) + (i % 2 ? 1 : -1) * (2.6 + chance(i + 60) * 3), r = 0.22 + chance(i) ** 2 * 0.8; return boulder(r, i, ['#98948a', '#85827a', '#a8a498'][i % 3]!, { at: [x, Math.max(height(x, z), -0.6) + r * 0.3, z], turn: [0, i * 2, 0], scale: [1.15, 0.7, 0.95] }, 2) })
export const SCENERY: Part[] = [
  part('cliff', false, 900, cliff), part('river above', false, 900, sheets), part('fallen stones', false, 260, fallen), part('stream stones', false, 180, streamStones),
  ...HOMES.map((home, i) => part(`stone house ${i}`, false, 300, () => facing([home.x, YARD, home.z], S, stoneHouse(i)))),
  part('bridge', false, 220, () => facing([BRIDGE_X, BRIDGE.y, BRIDGE.z], 0, archBridge(3.5, BRIDGE.long))), part('yard walls', false, 200, () => YARD_WALLS.flatMap(([a, b]) => dryWall(a, b, 0.9))),
  part('yard', false, 130, () => [...sacks(SACKS, 6), ...mortar(MORTAR), ...MATS.flatMap(([x, z, w, d], i) => drying([x, YARD, z], w, d, i % 2 ? ['#d9a63a', '#e2b75a'] : ['#c9a65a', '#d8b86a'])), ...basket([-55, YARD, 77.6], 'corn'), ...basket([-54, YARD, 76.8], 'greens'), ...basket([27, YARD, 82]), ...basket([33.4, YARD, 90])]),
  part('wheel stands', false, 180, () => [...WHEELS.flatMap(wheelStand), ...flume([[17, 3.95, 43.7], [9, 3.75, 41.6], [2, 3.5, 40.4]])]), part('ways', false, 300, () => [ribbon(bend([[BRIDGE_X, PLAIN, 21], [BRIDGE_X, PLAIN, 42]], 3).map(([x, , z]): Vec3 => [x, height(x, z), z]), 2.6, '#a08f70', 'paving', 0.04), ribbon(bend([[BRIDGE_X, 0, 60.4], [BRIDGE_X, 0, 64], [BRIDGE_X, 0, 68]], 1).map(([x, , z]): Vec3 => [x, height(x, z), z]), 2.6, '#a08f70', 'paving', 0.05)]),
  part('road', true, 420, () => [ribbon(MAIN_ROAD, 6.2, '#55534f', 'asphalt', 0.01), ...facing([67.2, 0, 44], 0.1, culvert(13.4))]),
  part('landings', true, 260, () => [...facing([JETTY.x, DECK_Y, -46.8], 0, landing(3.2, 5.2)), ...facing([JETTY.x, 1.04, -42.8], 0, [box(3.1, 0.09, 3.1, '#9c7c52', { turn: [-0.25, 0, 0], surface: 'planks' })]), ...facing(ROCK_LANDING, 0, landing(7, 6)), ...railing([-10.9, DECK_Y, -99.2], [-4.1, DECK_Y, -99.2], '#7a5c40'), ...QUAY_RAILS.flatMap(([a, b]) => railing(a, b, '#7a5c40')), ...railing(...LEDGE_RAIL, '#7a5c40')]),
  part('forge', true, 220, () => facing([FORGE.x, PLAIN, FORGE.z], 0, forge())),
  part('stalls', true, 240, () => [...[14, 30, 46].flatMap((x) => facing([x, PLAIN, 6.8], 0, canopy(10, 8.4))), ...move(duckRoast(), { at: COUNTERS.vit }), ...move(steamTable(), { at: COUNTERS.banh }), ...move(chestnutPan(), { at: COUNTERS.de }), ...stall(STALL, '#2f5d4a', 'fruit')]),
  part('tables', true, 90, () => TABLES.flatMap(({ at }) => table(at))), part('benches', true, 90, () => BENCHES.flatMap(({ at, yaw }) => facing(at, yaw, bench([0, 0, 0])))), part('boards', true, 90, () => infoBoards(Object.values(BOARD_SPOTS))), part('lamps', true, 170, () => LAMP_POSTS.flatMap(oldLamp)),
  part('cave lights', true, 70, () => CAVE_LIGHTS.map(({ x, z, paint }) => rod(0.1, 0.13, 0.24, paint, { at: [x, height(x, z) + 0.1, z], surface: 'lamp' }, 8))),
]

// ——— Plants ———
const POINTS: [x: number, z: number, room: number][] = [...Object.values(BOARD_SPOTS).map(({ at }): [number, number, number] => [at[0], at[2], 3]), ...BENCHES.map(({ at }): [number, number, number] => [at[0], at[2], 2.4]), ...LAMP_POSTS.map(([x, , z]): [number, number, number] => [x, z, 1.4]), ...WHEELS.map(([x, , z]): [number, number, number] => [x, z, 5])]
const LEVELS = [VILLAGE, GROVE, MARKET, QUAY, LEDGE, FORGE, WHEEL_YARD, MOUTH], onBridge = (x: number, z: number) => Math.abs(x - BRIDGE_X) < 3.4 && z > 40 && z < 62
const inCave = (x: number, z: number) => (land.plan.dark?.(x, z) ?? 0) > 0 || (x < -92 && x > -152 && z > -84 && z < 14)
const free = (x: number, z: number, margin: number) => onWay(x, z) > margin && !onRoad(x, z, margin) && !inRice(x, z) && !onBridge(x, z) && !inCave(x, z) && !LEVELS.some((level) => inLevel(level, x, z, 0.6)) && !POINTS.some(([px, pz, room]) => Math.hypot(px - x, pz - z) < room)
const fields = (x: number, z: number) => x > -64 && x < 60 && z > -42 && z < 13
/** Keeps what one looks at from the fields and from the bridge open. */
const seen = (x: number, z: number) => fields(x, z) || (Math.abs(x - BRIDGE_X) < 26 && z > 24 && z < 68) || (z > 30 && z < 44 && x > -24 && x < 50)
const strew = (count: number, seed: number, scale: number, keep: (x: number, z: number) => boolean): PlantSpot[] => range(count, (i): [number, number, number] => [-172 + noise2(i * 12.98 + seed, seed * 7.1) * 344, -172 + noise2(i * 7.77 + seed * 3, i * 0.37 + 9) * 344, i]).filter(([x, z]) => keep(x, z)).map(([x, z, i]) => ({ at: on(x, z), turn: i * 2.3, scale: scale * (0.75 + chance(i + seed) * 0.55) }))
/** The chestnuts of Trùng Khánh: old trees in rows on swept ground. */
export const CHESTNUTS: PlantSpot[] = range(20, (i): [number, number, number] => [26 + (i % 4) * 8.4 + (chance(i) - 0.5) * 2, 68.5 + Math.floor(i / 4) * 8 + (chance(i + 30) - 0.5) * 2, i]).filter(([x, z]) => Math.hypot(x - 24, z - 74) > 4.6 && x < 57).map(([x, z, i]): PlantSpot => ({ at: [x, YARD - 0.1, z], turn: i * 1.9, scale: 1.05 + chance(i + 4) * 0.35 }))
/** On the steep steps of the rock grow only ferns and bushes; trees have to stay back. */
const onSteps = (x: number, z: number) => { const back = -((1 - Math.hypot((x - POOL.x) / POOL.rx, (z - POOL.z) / POOL.rz)) * POOL.rz); return z < POOL.z - 8 && back < 19 }
export const TREES: PlantSpot[] = [...[[-82, 75], [-87, 94], [-53, 103], [15, 98], [14.6, 80], [-20, 106], [24, -35], [-34, -37]].map(([x, z], i): PlantSpot => ({ at: on(x!, z!, 0.1), turn: i * 1.7, scale: 0.9 + chance(i) * 0.4 })), ...range(34, (i): PlantSpot => { const t = (i * 0.618) % 1, [x, z] = edgeAt(t, 18.6 + chance(i) * 5); return { at: on(x, z, 0.4), turn: i * 1.9, scale: 0.75 + chance(i + 7) * 0.7 } }).filter((_, i) => !CURTAINS[2]!.some(([a, b]) => (i * 0.618) % 1 > a - 0.015 && (i * 0.618) % 1 < b + 0.015)), ...strew(560, 12, 1, (x, z) => offShore(x, z) < -4 && free(x, z, 4) && !seen(x, z) && !onSteps(x, z) && noise2(x * 0.04 + 2, z * 0.04) > 0.42)]
export const BUSHES = [
  ...strew(2300, 1, 0.85, (x, z) => offShore(x, z) < -1.6 && free(x, z, 2) && !seen(x, z)),
  // The rock between the falls is green all over.
  ...range(260, (i): [number, number, number] => [(i * 0.618) % 1, i % 3, i]).filter(([t, k]) => !CURTAINS[k]!.some(([a, b]) => t > a - 0.012 && t < b + 0.012)).map(([t, k, i]): PlantSpot => { const [x, z] = edgeAt(t, STEPS[k]!.back + 0.2 + chance(i) * 4.5); return { at: [x, Math.max(height(x, z), STEPS[k]!.top - 0.6) - 0.1, z], turn: i * 1.7, scale: 0.9 + chance(i + 3) * 1.1 } }),
], FERNS = [
  ...strew(900, 2, 0.95, (x, z) => offShore(x, z) < -0.8 && free(x, z, 1.8) && !fields(x, z)),
  ...range(420, (i): PlantSpot => { const a = Math.PI * (1.09 + 0.82 * chance(i)), back = [2.6, 9.6, 16.8][i % 3]! + chance(i + 9) * 3.6, h = 1 + back / POOL.rz, x = POOL.x + POOL.rx * h * Math.cos(a), z = POOL.z + POOL.rz * h * Math.sin(a); return { at: on(x, z, 0.15), turn: i * 2.1, scale: 1 + chance(i + 50) * 0.9 } }),
]
const outside = (_: number, x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) > 179 && !(Math.abs(z - 22) < 12 && x < 0) && !(Math.abs(x - 68) < 12 && z > 0) && offShore(x, z) < -6
export const WOODS = [scatter(700, 3, [-430, 430], [-430, -179], height, outside), scatter(420, 7, [179, 430], [-180, 300], height, outside), scatter(460, 9, [-430, -179], [-180, 300], height, outside), scatter(420, 11, [-300, 300], [179, 400], height, outside)].map((trees) => trees.map((tree) => ({ ...tree, at: [tree.at[0], tree.at[1] - 1.2, tree.at[2]] as Vec3, size: tree.size * 1.3 + 0.6 })))
const inHouse = (x: number, z: number) => HOMES.some((home) => Math.abs(x - home.x) < HOUSE.w / 2 + 0.5 && Math.abs(z - home.z) < HOUSE.d / 2 + 1.6)
export const grass = (x: number, z: number) => inRice(x, z) || (offShore(x, z) < -1.4 && !bare(x, z) && !inHouse(x, z) && !inCave(x, z) && !inLevel(MARKET, x, z, 0) && onWay(x, z) > 1.5 && !onRoad(x, z, 0.3) && !onSteps(x, z))
export const blades: Blades = (x, z) => (inRice(x, z) ? (isRipe(x, z) ? { paint: [3.1, 1.75, 0.75], tall: 0.66 } : { paint: [1.3, 1.35, 0.85], tall: 0.5 }) : null)

// ——— Where somebody can lend a hand ———
export const ANVILS: Vec3[] = [[-68.9, Y, 30.9], [-65.9, Y, 30.2], [-62.9, Y, 30.9]].map(([x, , z]): Vec3 => [x!, Y - 0.02, z!])
export const BURRS: Vec3[] = [[29.8, V, 72.4], [38, V, 76.6], [46.6, V, 80.4], [38.4, V, 88.6], [30, V, 84.8]].map(([x, , z]): Vec3 => [x!, YARD, z!]), RIMS: Vec3[] = [[10.4, PLAIN, 38.8], [14.2, PLAIN, 34.8], [18.6, PLAIN, 34.6]]

// ——— Light and life ———
export const LAMPS: Lamp[] = [
  ...LAMP_POSTS.map(([x, y, z]): Lamp => ({ at: [x, y + 3.8, z], reach: 16 })), ...CAVE_LIGHTS.map(({ x, z, paint }): Lamp => ({ at: [x, height(x, z) + 1, z], color: paint, power: 0.34, reach: 10 })), ...[14, 30, 46].map((x): Lamp => ({ at: [x, PLAIN + 2.6, 7], color: '#ffb765', power: 0.9, reach: 12 })),
  ...HOMES.map((home): Lamp => ({ at: inHome(home, -1, 3.4, HOUSE.d / 2 + 0.8), color: '#ffb765', power: 0.6, reach: 10 })), { at: [FORGE.x - 2, PLAIN + 1.4, FORGE.z + 0.6], color: '#ff9a55', power: 1, reach: 12 },
]
export const POOLS: Pool[] = [{ at: [-30, YARD + 3, 76], power: 20, reach: 18, color: '#ffb067' }, { at: [22, PLAIN + 2.9, 9], power: 28, reach: 20, color: '#ffcf8a' }, { at: [FORGE.x - 2, PLAIN + 1.8, FORGE.z - 0.6], power: 22, reach: 13, color: '#ff9a55' }, { at: [-12, 4.4, -38], power: 20, reach: 18, color: '#ffd9a0' }]
export const GLINTS = [...LAMP_POSTS.slice(6, 8), LAMP_POSTS[8]!].map(([x, y, z]) => ({ at: [x, y + 3.6, z] as Vec3 }))

const DAY = [6, 19] as [number, number], WORK = [6, 17.5] as [number, number], towards = (a: Vec3, b: Vec3) => Math.atan2(a[0] - b[0], a[2] - b[2])
const group = ([x, y, z]: Vec3, count: number, seed: number, hours = DAY): Stander[] => range(count, (i) => { const angle = (i / count) * Math.PI * 2 + seed, at: Vec3 = [x + Math.sin(angle) * 0.7, y, z + Math.cos(angle) * 0.7]; return { at, yaw: towards(at, [x, y, z]), look: someone(seed * 10 + i + 5100), act: i % 2 ? 'breathe' : 'talk', hours } })
const guest = (index: number, side: 1 | -1, seed: number, act: Stander['act'], meal: string): Stander => { const [x, y, z] = chairAt(TABLES[index]!.at, side); return { at: [x - side * 0.06, y, z], yaw: side * W, look: { ...someone(seed), hat: false }, act, hours: [6.5, 20], meal } }
const reaping = (x: number, z: number, yaw: number, seed: number): Stander => ({ at: [x, height(x, z) + 0.02, z], yaw, look: { ...someone(seed, 'woman'), hat: true }, act: 'work', hours: WORK })
export const BIRDS: Flock[] = [{ kind: 'egret', at: [10, 8, -18], radius: 26, count: 9 }, { kind: 'swift', at: [-4, 26, -98], radius: 24, count: 16 }]
export const KITES: KiteSpot[] = [{ at: [-44, height(-44, -27.4) + 0.02, -27.4], wind: 0.5 }]
export const STANDERS: Stander[] = [
  ...daily([-62, YARD + 0.02, 70.6], 5190), ...inDress([...group([-22, V, 73], 3, 1), ...group([8, V, 78.6], 2, 2), { at: [-66, V, 77], yaw: 0.3, look: someone(5201, 'woman'), act: 'work', hours: WORK }, { at: [-38.5, YARD, 72.3], yaw: 0, look: { ...someone(5204, 'man'), hat: false }, act: 'sit', hours: DAY }], TAY),
  ...group([24.6, Y, 12.6], 3, 4), ...group([-5, 1.52, -39.6], 2, 5), ...group([-77, Y, 17], 2, 6),
  reaping(-26, -14, 0.6, 5240), reaping(-23.4, -12, 2.2, 5243), reaping(6, -24, 1.1, 5246), reaping(9, -21.6, -0.7, 5249), reaping(36, -20, 2.8, 5252),
  { at: [-17, 1.5, -40.2], yaw: -0.15, look: someone(5260, 'woman'), act: 'picture', hours: DAY }, { at: [LEDGE.x + 5.6, LEDGE.y, LEDGE.z + 0.4], yaw: -1.3, look: someone(5263, 'man'), act: 'picture', hours: DAY }, { at: [-5, DECK_Y + 0.02, -98], yaw: -0.5, look: someone(5266, 'woman'), act: 'phone', hours: WORK },
  guest(1, 1, 5290, 'eat', 'vit-quay'), guest(1, -1, 5293, 'table', 'vit-quay'), guest(3, 1, 5296, 'eat', 'banh-cuon-canh'), guest(3, -1, 5299, 'table', 'banh-cuon-canh'), guest(5, 1, 5302, 'eat', 'hat-de'),
]
const up = (points: readonly [number, number][]) => points.map(([x, z]): Vec3 => [x, height(x, z) + 0.04, z])
export const WALKS: Walk[] = [
  { points: up([[-14, 14], [-15, 0], [-13, -20], [-12.4, -33]]), count: 6, seed: 5400, hours: DAY, wide: 0.6 }, { points: up([[-66, 72], [-34, 72.6], [-10, 75], [20, 75.6]]), count: 5, seed: 5430, hours: DAY, wide: 0.5 }, { points: up([[-40, 25.4], [-20, 24.6], [6, 23.6], [40, 26]]), count: 4, seed: 5460, hours: DAY, wide: 0.2 },
]

import { BufferAttribute, BufferGeometry, IcosahedronGeometry, type BufferGeometry as Geometry } from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ball, box, rod } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { CAVE, CAVE_LAMPS, SECTIONS } from '../lib/cave'

const TAU = Math.PI * 2, range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
const chance = (i: number) => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s) }

/** Half the width of the paved way through. */
export const WAY = 1.5

/** Height of the bare ground beside the way, above its middle. */
const rubble = (aside: number, half: number, x: number, z: number) => { const off = Math.max(Math.abs(aside) - WAY - 0.4, 0); return off <= 0 ? 0 : Math.min(off * 0.28, 1.1) * noise2(x * 0.45, z * 0.45) * 1.7 - 0.16 * Math.min(off, 1) + 0.9 * Math.max((Math.abs(aside) / half) ** 6 - 0.2, 0) }
/** Height of the ceiling over a place in a section, 0 at the walls. */
const vault = (aside: number, half: number, high: number) => high * Math.max(1 - (Math.abs(aside) / half) ** 2.6, 0) ** 0.42

/** Walls, floor and ceiling as one tube, seen from inside. */
export function caveShell(): Geometry {
  const FLOOR = 20, ROOF = 36, across = FLOOR + ROOF, positions: number[] = [], index: number[] = []
  for (const { at: [x, y, z], side: [sx, sz], half, high } of CAVE) for (let j = 0; j < across; j++) {
    if (j < FLOOR) {
      const aside = -half + (2 * half * j) / FLOOR, px = x + sx * aside, pz = z + sz * aside
      positions.push(px, y + rubble(aside, half, px, pz), pz)
    } else {
      const angle = ((j - FLOOR) / ROOF) * Math.PI, c = Math.cos(angle), aside = half * Math.sign(c) * Math.abs(c) ** 0.8, up = high * Math.sin(angle) ** 0.75
      const px = x + sx * aside, pz = z + sz * aside, rough = (noise2(px * 0.32 + up * 0.2, pz * 0.32 + up * 0.35) - 0.5) * 2.4 + (noise2(px * 1.1 + up, pz * 1.1 - up) - 0.5) * 0.7, push = Math.min(Math.sin(angle) * 3, 1)
      // Bumps go outwards, away from the way.
      positions.push(px + sx * c * rough * push, y + up + Math.sin(angle) * rough * 0.7 + (j === FLOOR ? rubble(half, half, px, pz) : 0), pz + sz * c * rough * push)
    }
  }
  for (let i = 0; i < SECTIONS; i++) for (let j = 0; j < across; j++) {
    const a = i * across + j, b = i * across + ((j + 1) % across)
    index.push(a, a + across, b, b, a + across, b + across)
  }
  const shell = new BufferGeometry()
  shell.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  shell.setIndex(index)
  shell.computeVertexNormals()
  // Whichever way round it was sewn: the floor has to look up.
  const normal = shell.getAttribute('normal'), middle = Math.round(SECTIONS / 2) * across + FLOOR / 2
  if (normal.getY(middle) < 0) { shell.setIndex(index.map((_, i) => index[i - (i % 3) + (2 - (i % 3))]!)); shell.computeVertexNormals() }
  return shell
}

/** One stone that has dripped down from the ceiling (long < 0) or grown up from the floor. */
function drip([x, y, z]: Vec3, thick: number, long: number, seed: number): Geometry {
  const around = 9, rows = 8, positions: number[] = [], index: number[] = []
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, r = thick * ((1 - t) ** (long < 0 ? 1.25 : 0.75) + 0.03) * (0.8 + 0.5 * noise2(t * 5 + seed, seed)) + (j === 0 ? thick * 0.7 : 0)
    for (let i = 0; i < around; i++) { const angle = (i / around) * TAU, own = r * (0.8 + 0.4 * noise2(i * 1.7 + seed, t * 2)); positions.push(x + Math.cos(angle) * own + t * 0.15 * thick * Math.sin(seed), y + long * t, z + Math.sin(angle) * own) }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) { const a = j * around + i, b = j * around + ((i + 1) % around); if (long < 0) index.push(a, b, a + around, b, b + around, a + around); else index.push(a, a + around, b, b, a + around, b + around) }
  const stone = new BufferGeometry()
  stone.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  stone.setIndex(index)
  stone.computeVertexNormals()
  return stone
}

/** Thin folds of stone that hang along a line, like cloth. */
function curtain(from: Vec3, to: Vec3, deep: number, seed: number): Geometry {
  const across = 26, rows = 7, positions: number[] = [], index: number[] = [], dx = to[0] - from[0], dz = to[2] - from[2], long = Math.hypot(dx, dz)
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= across; i++) {
    const s = i / across, t = j / rows, fold = Math.sin(s * long * 3.2 + seed) * 0.22 * (0.4 + t) + (noise2(s * 6 + seed, t * 2) - 0.5) * 0.3, drop = deep * t * (0.55 + 0.6 * noise2(s * 9 + seed, 3)) * Math.sin(Math.PI * Math.min(s * 1.05 + 0.02, 1)) ** 0.35
    positions.push(from[0] + dx * s - (dz / long) * fold, from[1] + (to[1] - from[1]) * s - drop, from[2] + dz * s + (dx / long) * fold)
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < across; i++) { const a = j * (across + 1) + i, b = a + 1, c = a + across + 1, d = c + 1; index.push(a, b, c, b, d, c) }
  const sheet = new BufferGeometry()
  sheet.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  sheet.setIndex(index)
  sheet.computeVertexNormals()
  const back = sheet.clone()
  back.setIndex(index.map((_, i) => index[i - (i % 3) + (2 - (i % 3))]!))
  back.computeVertexNormals()
  return mergeGeometries([sheet, back])!
}

/** Everything that has dripped here for thousands of years. Nothing of it stands on the way. */
export function dripstone(): Geometry {
  const stones: Geometry[] = []
  for (let i = 0; i < 460; i++) {
    const section = CAVE[6 + Math.floor(chance(i) * (SECTIONS - 11))]!, { at: [x, y, z], side: [sx, sz], half, high } = section, aside = (chance(i + 500) * 1.8 - 0.9) * half, roof = vault(aside, half, high)
    const long = Math.min((0.35 + chance(i + 900) ** 2.4 * 3.4) * (high / 8), roof - (Math.abs(aside) < WAY + 0.8 ? 3 : 1.2))
    if (long < 0.2) continue
    stones.push(drip([x + sx * aside, y + roof + 0.5, z + sz * aside], 0.1 + long * (0.08 + 0.09 * chance(i + 1300)), -long - 0.5, i * 1.7))
  }
  for (let i = 0; i < 130; i++) {
    const { at: [x, y, z], side: [sx, sz], half, high } = CAVE[8 + Math.floor(chance(i + 2000) * (SECTIONS - 16))]!, way = chance(i + 2100) < 0.5 ? -1 : 1, room = half - WAY - 1.6
    if (room < 1) continue
    const aside = way * (WAY + 1.3 + chance(i + 2200) * room), px = x + sx * aside, pz = z + sz * aside, roof = vault(aside, half, high), whole = i % 9 === 0 && roof > 3
    // Now and then stone from above and from below has met.
    const tall = whole ? roof + 0.6 : Math.min((0.3 + chance(i + 2300) ** 2 * 2.6) * (high / 9), roof - 0.6)
    if (tall < 0.2) continue
    stones.push(drip([px, y + rubble(aside, half, px, pz) - 0.12, pz], 0.16 + tall * (whole ? 0.09 : 0.16 + 0.1 * chance(i + 2400)), tall, i * 2.3 + 90))
    if (whole) stones.push(drip([px, y + roof + 0.5, pz], 0.5 + tall * 0.05, -tall - 0.4, i * 3.1))
  }
  for (const [i, k] of [20, 34, 47, 57, 73, 79, 87].entries()) {
    const { at: [x, y, z], side: [sx, sz], half, high } = CAVE[k]!, way = i % 2 ? 1 : -1, a = way * half * 0.42, b = way * half * 0.86, point = (aside: number): Vec3 => [x + sx * aside, y + vault(aside, half, high) + 0.4, z + sz * aside]
    stones.push(curtain(point(a), point(b), high * 0.55, i * 5))
  }
  return mergeGeometries(stones)!
}

const STONE = '#8f8778', RAIL = '#6d5a45'
/** The paved way with its railing, steps where it climbs, and the housings of the lamps. */
export function caveWay(): Geometry[] {
  const parts: Geometry[] = []
  for (let i = 0; i < SECTIONS; i++) {
    const { at: [x, y, z], side: [sx, sz] } = CAVE[i]!, next = CAVE[i + 1]!.at, dx = next[0] - x, dz = next[2] - z, long = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), count = Math.max(Math.round(long / 0.42), 1)
    for (let k = 0; k < count; k++) { const t = (k + 0.5) / count; parts.push(box(long / count + 0.02, 0.16, WAY * 2, STONE, { at: [x + dx * t, y + (next[1] - y) * t - 0.055, z + dz * t], turn: [0, yaw, 0], surface: 'concrete' })) }
    for (const way of [-1, 1]) {
      const at: Vec3 = [x + sx * way * WAY, y, z + sz * way * WAY], n = CAVE[i + 1]!, end: Vec3 = [n.at[0] + n.side[0] * way * WAY, n.at[1], n.at[2] + n.side[1] * way * WAY], span = Math.hypot(end[0] - at[0], end[2] - at[2])
      parts.push(rod(0.045, 0.055, 0.98, RAIL, { at: [at[0], at[1] + 0.49, at[2]] }, 6))
      for (const up of [0.92, 0.5]) parts.push(box(span + 0.05, 0.06, 0.06, RAIL, { at: [(at[0] + end[0]) / 2, (at[1] + end[1]) / 2 + up, (at[2] + end[2]) / 2], turn: [0, Math.atan2(-(end[2] - at[2]), end[0] - at[0]), Math.atan2(end[1] - at[1], span)] }))
    }
  }
  for (const { at: [x, y, z], up, paint } of CAVE_LAMPS) {
    const most = Math.max(...paint), color = `#${paint.map((part) => Math.round((part / most) ** 0.45 * 255).toString(16).padStart(2, '0')).join('')}`
    parts.push(ball(0.16, color, { at: [x, y - 0.1, z] }, 8), ...(up < 4 ? [box(0.4, 0.24, 0.4, '#4b453d', { at: [x, y - 0.35, z] })] : []))
  }
  return parts
}
/** Rough boulders around a mouth, where the tube meets the hill. */
export function collar(k: 0 | 1): Geometry[] {
  const { at: [x, y, z], side: [sx, sz], half, high } = CAVE[k ? SECTIONS : 0]!
  return range(26, (i) => {
    const angle = (i / 25) * Math.PI, c = Math.cos(angle), size = 1.9 + chance(i + 60 + k * 30) * 1.8, out = size * (0.55 + 0.3 * chance(i + k * 30)), seed = i * 3.7 + k * 50
    const stone = mergeVertices(new IcosahedronGeometry(size, 4).deleteAttribute('uv').deleteAttribute('normal')), at = stone.getAttribute('position')
    for (let n = 0; n < at.count; n++) {
      const px = at.getX(n), py = at.getY(n), pz = at.getZ(n), grow = 0.72 + 0.5 * noise2(px * 0.7 + seed, py * 0.7 + pz * 0.5) + 0.22 * noise2(px * 2.1 + seed, pz * 2.1 - py * 1.7)
      at.setXYZ(n, px * grow * 1.15, py * grow * 1.25, pz * grow)
    }
    stone.computeVertexNormals()
    return stone.translate(x + sx * c * (half + out), y + Math.sin(angle) ** 0.75 * (high + out), z + sz * c * (half + out) - 0.6 - chance(i + 90) * 1.8)
  })
}

import { BufferAttribute, BufferGeometry, IcosahedronGeometry } from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { clamp, smoothstep } from '@/shared/lib/math'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { chance, range } from './build'
import { drip } from './dripstone'

/** A cave over a river, along a line on the water. */
export interface Tunnel { points: readonly (readonly [x: number, z: number])[]; /** Half its width, and the height of its ceiling above the water. */ half: number; high: number; seed: number; /** What hangs from the ceiling ends at least this high above the water. */ clear?: number }
export interface Course { at: readonly [x: number, z: number]; side: readonly [x: number, z: number]; half: number; high: number; along: number }

const STEP = 1.3, FOOT = -1.8
/** Cross-sections at even distances. */
export function coursesOf({ points, half, high, seed }: Tunnel): { courses: Course[]; length: number } {
  const legs = points.slice(1).map((to, i) => { const [x, z] = points[i]!; return { x, z, dx: to[0] - x, dz: to[1] - z, long: Math.hypot(to[0] - x, to[1] - z) } }), length = legs.reduce((sum, { long }) => sum + long, 0), count = Math.round(length / STEP)
  return { length, courses: range(count + 1, (i) => {
    let left = (i / count) * length, k = 0
    while (k < legs.length - 1 && left > legs[k]!.long) left -= legs[k++]!.long
    const { x, z, dx, dz, long } = legs[k]!, wide = 0.82 + 0.45 * noise2(i * 0.11 + seed, seed)
    return { at: [x + (dx * left) / long, z + (dz * left) / long], side: [-dz / long, dx / long], half: half * wide, high: high * (0.78 + 0.5 * noise2(i * 0.13 + seed, 9)), along: (i / count) * length }
  }) }
}

/** Metres a place lies inside the walls, and how far in from the nearer mouth. */
export function insideTunnel(tunnel: Tunnel) {
  const { courses, length } = coursesOf(tunnel)
  return (x: number, z: number) => {
    let deep = -99, from = 0
    for (const { at, half, along } of courses) { const d = half - Math.hypot(x - at[0], z - at[1]); if (d > deep) { deep = d; from = along } }
    return { deep, from: Math.min(from, length - from) }
  }
}
/** For the rock around: true where the tunnel is, with a margin. */
export const boredBy = (tunnels: readonly Tunnel[]) => {
  const inside = tunnels.map((tunnel) => ({ test: insideTunnel(tunnel), high: tunnel.high * 1.15 }))
  return (margin: number) => (x: number, y: number, z: number) => inside.some(({ test, high }) => y < high + margin && test(x, z).deep > -margin)
}

/** Walls and ceiling, seen from inside, with everything that hangs from them. */
export function tunnelRock(tunnel: Tunnel): BufferGeometry {
  const { courses } = coursesOf(tunnel), { seed, clear = 2.9 } = tunnel, ACROSS = 26, positions: number[] = [], index: number[] = []
  for (const { at: [x, z], side: [sx, sz], half, high } of courses) for (let j = 0; j <= ACROSS; j++) {
    const angle = (j / ACROSS) * Math.PI, c = Math.cos(angle), s = Math.sin(angle), aside = half * Math.sign(c) * Math.abs(c) ** 0.55, px = x + sx * aside, pz = z + sz * aside
    const rough = (noise2(px * 0.5 + s * 3 + seed, pz * 0.5 + s * 2) - 0.35) * 1.3 + (noise2(px * 1.6, pz * 1.6 + s * 6) - 0.5) * 0.5, out = Math.max(rough, -0.35)
    positions.push(px + sx * c * out, FOOT + (high - FOOT) * s ** 0.55 + s * out * 0.6, pz + sz * c * out)
  }
  const row = ACROSS + 1
  for (let i = 0; i + 1 < courses.length; i++) for (let j = 0; j < ACROSS; j++) { const a = i * row + j; index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row) }
  const shell = new BufferGeometry()
  shell.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  shell.setIndex(index)
  shell.computeVertexNormals()
  // Whichever way round it was sewn: the ceiling has to look down.
  if (shell.getAttribute('normal').getY(Math.floor(courses.length / 2) * row + ACROSS / 2) > 0) { shell.setIndex(index.map((_, i) => index[i - (i % 3) + (2 - (i % 3))]!)); shell.computeVertexNormals() }
  const drips = courses.slice(2, -2).flatMap(({ at: [x, z], side: [sx, sz], half, high }, i) => range(3, (k) => {
    const luck = i * 3 + k + seed * 40, aside = (chance(luck) * 2 - 1) * half * 0.85, roof = FOOT + (high - FOOT) * Math.max(1 - (Math.abs(aside) / half) ** 3.4, 0.05) ** 0.4, room = roof - (Math.abs(aside) < 1.9 ? clear : clear - 2.5), long = Math.min(0.3 + chance(luck + 200) ** 2 * 1.9, room)
    return long < 0.25 ? null : drip([x + sx * aside, roof + 0.55, z + sz * aside] as Vec3, 0.1 + long * (0.1 + 0.08 * chance(luck + 90)), -long - 0.55, luck)
  })).filter((stone) => stone !== null)
  return mergeGeometries([shell, ...drips])!
}

/** Rough boulders around both mouths, where the tunnel meets the hill. */
export function mouthStones(tunnel: Tunnel): BufferGeometry[] {
  const { courses } = coursesOf(tunnel)
  return [courses[0]!, courses.at(-1)!].flatMap(({ at: [x, z], side: [sx, sz], half, high }, k) => range(15, (i) => {
    const angle = (i / 14) * Math.PI, c = Math.cos(angle), size = 1.5 + chance(i + 60 + k * 30 + tunnel.seed) * 1.5, out = size * 0.62, seed = i * 3.7 + k * 50 + tunnel.seed, way = k ? 1 : -1
    const stone = mergeVertices(new IcosahedronGeometry(size, 3).deleteAttribute('uv').deleteAttribute('normal')), at = stone.getAttribute('position')
    for (let n = 0; n < at.count; n++) { const px = at.getX(n), py = at.getY(n), pz = at.getZ(n), grow = 0.72 + 0.5 * noise2(px * 0.7 + seed, py * 0.7 + pz * 0.5) + 0.22 * noise2(px * 2.1 + seed, pz * 2.1 - py * 1.7); at.setXYZ(n, px * grow, py * grow * 1.2, pz * grow) }
    stone.computeVertexNormals()
    const inwards = way * chance(i + 90) * 0.9
    return stone.translate(x + sx * c * (half + out) - sz * -inwards * 0.4, FOOT + (high - FOOT + out) * Math.sin(angle) ** 0.55, z + sz * c * (half + out) + sx * -inwards * 0.4)
  }))
}
/** How dark it is there, 0 outdoors to 1 a boat's length and more inside. */
export const darkIn = (tunnels: readonly Tunnel[]) => { const all = tunnels.map(insideTunnel); return (x: number, z: number) => Math.max(...all.map((test) => { const { deep, from } = test(x, z); return clamp(smoothstep(-1.2, 0.4, deep), 0, 1) * smoothstep(1, 14, from) })) }

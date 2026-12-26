import { BufferAttribute, BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { noise2 } from '@/shared/lib/noise'
import { clamp, smoothstep } from '@/shared/lib/math'

/** A tower of limestone. Several of them that run into one another make an island. */
export interface Tower { x: number; z: number; /** Radius at the water. */ r: number; h: number; seed: number }

const TAU = Math.PI * 2, FOOT = -8.5

/**
 * Steep all the way up and round on top. The sea has eaten a notch into the foot, rain has cut flutes into the walls, and layers
 * of harder stone stand out as ledges. The same place always gets the same stone, however fine the mesh is.
 */
function towerGeometry({ x, z, r, h, seed }: Tower, around: number, up: number): BufferGeometry {
  const positions = new Float32Array(((around) * (up + 1) + 1) * 3), index: number[] = []
  let at = 0
  const put = (px: number, py: number, pz: number) => { positions[at++] = px; positions[at++] = py; positions[at++] = pz }
  for (let j = 0; j <= up; j++) {
    // Close rows at the water, where one gets nearest
    const t = j / up, low = 5 / up, share = t < low ? 0 : (t - low) / (1 - low), turn = Math.min(share, 0.985) * Math.PI / 2
    const base = t < low ? FOOT + (t / low) ** 0.7 * (2.6 - FOOT) : 2.6 + (h - 2.6) * Math.sin(turn) ** 1.12, profile = t < low ? 1 : Math.cos(turn) ** 0.46
    for (let i = 0; i < around; i++) {
      const angle = (i / around) * TAU, c = Math.cos(angle), s = Math.sin(angle)
      // Three sizes of lobes make each outline its own; ribs run down the walls.
      const lobes = noise2(c * 1.1 + seed * 3.1 + 9, s * 1.1 + seed + base * 0.006) - 0.5, bumps = noise2(c * 3 + seed, s * 3 + 40 + base * 0.02) - 0.5
      const arc = angle * r, rib = Math.abs(noise2(arc * 0.23 + seed * 7, base * 0.018) - 0.5) * 2, seam = noise2(c * 2 + seed + 60, base * 0.16) - 0.5, crumbs = noise2(arc * 0.5 + seed, base * 0.42) - 0.5
      const wrap = smoothstep(0, 0.06, Math.min(i / around, 1 - i / around))               // the noise along the arc has to close
      const high = clamp(base / h, 0, 1), summit = (noise2(c * 1.7 * profile + seed * 5, s * 1.7 * profile + 20) - 0.5) * h * 0.42 * high ** 2
      let radius = r * profile * (1 + lobes * 0.75 + bumps * 0.28) + (rib * 2.6 * wrap + seam * 3.4 + crumbs * 1.3 * wrap) * Math.min(profile * 1.6, 1) * clamp(r / 22, 0.25, 1.2)
      // The notch at high tide, deep enough for a shadow, below an edge that juts out
      radius -= 1.9 * Math.exp(-(((base - 0.7) / 0.95) ** 2)) * clamp(r / 14, 0.4, 1.3)
      put(x + c * Math.max(radius, 0.2), base < 2.7 ? base : base + summit, z + s * Math.max(radius, 0.2))
    }
  }
  const last = positions.length - 3, ringAt = up * around * 3
  let top = 0
  for (let i = 0; i < around; i++) top += positions[ringAt + i * 3 + 1]!
  put(x, top / around + 0.6, z)
  for (let j = 0; j < up; j++) for (let i = 0; i < around; i++) {
    const a = j * around + i, b = j * around + ((i + 1) % around)
    index.push(a, a + around, b, b, a + around, b + around)
  }
  for (let i = 0; i < around; i++) index.push(up * around + i, last / 3, up * around + ((i + 1) % around))
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export type Fineness = 'near' | 'far' | 'solid'
const STEPS = { near: [1.5, 1.7], far: [4.6, 6], solid: [5, 6.5] } as const

/** An island out of its towers. `hollow` takes away the stone where a cave runs through. */
export function karst(towers: readonly Tower[], fineness: Fineness, hollow?: (x: number, y: number, z: number) => boolean): BufferGeometry {
  const [wide, high] = STEPS[fineness]
  const whole = mergeGeometries(towers.map((tower) => towerGeometry(tower, clamp(Math.round((TAU * tower.r) / wide), 12, 170), clamp(Math.round(tower.h / high) + 6, 9, 64))))!
  if (hollow) {
    const { array } = whole.getAttribute('position'), index = whole.getIndex()!.array, kept: number[] = []
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i]! * 3, index[i + 1]! * 3, index[i + 2]! * 3], mid = (k: number) => (array[a + k]! + array[b + k]! + array[c + k]!) / 3
      if (!hollow(mid(0), mid(1), mid(2))) kept.push(index[i]!, index[i + 1]!, index[i + 2]!)
    }
    whole.setIndex(kept)
  }
  return whole
}

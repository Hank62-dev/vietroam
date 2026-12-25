import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { fbm2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'

// World axes: -z looks out over the bay, 1 unit = 1 metre, the sea is at y = 0. Ti Tốp island lies at the origin, its beach faces -z.

/** The island is a disc out of which another disc cuts the crescent of the beach. */
export const ISLE = { x: 0, z: 70, radius: 75 }, COVE = { x: 0, z: -40, radius: 58 }
/** Height of the flat sand behind the beach. */
export const FLAT = 2.7
export const PEAK = { x: 0, z: 84, y: 52, radius: 7.5 }
/** Depth of the bay, which is shallow everywhere. */
export const BED = -8

/** The way up in a zigzag, with the height of the steps there. At every turn there are a few metres of level ground. */
export const CLIMB: Vec3[] = [[9, FLAT, 31], [38, 9, 45], [38, 9, 48.6], [-30, 22, 56], [-30, 22, 59.6], [26, 36, 67], [26, 36, 70.6], [2, PEAK.y, 78]]
const legs = CLIMB.slice(1).map((to, i) => { const from = CLIMB[i]!, dx = to[0] - from[0], dz = to[2] - from[2]; return { from, to, dx, dz, long: Math.hypot(dx, dz) } })

/** How far a place is from the middle of the steps, and how high they are there. */
export function stepsAt(x: number, z: number): { away: number; y: number } {
  let away = Infinity, y = 0
  for (const { from, to, dx, dz, long } of legs) {
    const share = clamp(((x - from[0]) * dx + (z - from[2]) * dz) / (long * long), 0, 1), d = Math.hypot(x - from[0] - dx * share, z - from[2] - dz * share)
    if (d < away) { away = d; y = lerp(from[1], to[1], share) }
  }
  return { away, y }
}

// The next formula is repeated in place.ts for the shaders.

/** Metres from the shore of Ti Tốp out into the bay; negative on land. */
export function offShore(x: number, z: number): number {
  const a = Math.hypot(x - ISLE.x, z - ISLE.z) - ISLE.radius, b = COVE.radius - Math.hypot(x - COVE.x, z - COVE.z), share = clamp(0.5 + (a - b) / 12, 0, 1)
  return lerp(b, a, share) + 6 * share * (1 - share)
}
/** 1 on the crescent of sand, 0 on the rocky rest of the shore. */
const sandy = (x: number, z: number) => { const a = Math.hypot(x - ISLE.x, z - ISLE.z) - ISLE.radius, b = COVE.radius - Math.hypot(x - COVE.x, z - COVE.z); return smoothstep(-9, 4, b - a) }

export function groundHeight(x: number, z: number): number {
  const off = offShore(x, z), beach = sandy(x, z)
  if (off > 0) return lerp(Math.max(-off * lerp(0.9, 0.09, beach), BED), BED, smoothstep(14, 36, off))
  const inland = -off, top = Math.hypot(x - PEAK.x, z - PEAK.z)
  const sand = FLAT * (1 - (1 - clamp(inland / 16, 0, 1)) ** 2) + 0.2 * fbm2(x * 0.14, z * 0.14) * Math.min(inland / 10, 1), rock = Math.min(inland * 1.3, 5) + 2.5 * fbm2(x * 0.11 + 7, z * 0.11) * Math.min(inland / 4, 1)
  const hill = PEAK.y * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(top / 70, 1))) ** 0.9 * (0.86 + 0.28 * fbm2(x * 0.045 + 3, z * 0.045)) * smoothstep(15.5, 34, inland + (1 - beach) * 18)
  let y = Math.max(lerp(rock, sand, beach), 0) + hill
  // Below the terrace
  y -= Math.max(y - PEAK.y + 1.2, 0) * smoothstep(PEAK.z - 5.5, PEAK.z - 7, z)
  // Steep in front, so that nothing stands between the terrace and the bay
  y = lerp(PEAK.y, y - 7 * smoothstep(PEAK.z - 8, PEAK.z - 18, z) * smoothstep(34, 12, top), smoothstep(PEAK.radius, PEAK.radius + (z < PEAK.z - 4 ? 3.5 : 7), top))
  const steps = stepsAt(x, z)
  return lerp(steps.y - 0.3, y, smoothstep(1.7, 6.5, steps.away))
}

/** Sand where one may dig and light a fire. */
export const onSand = (x: number, z: number) => { const off = offShore(x, z); return off < -1.5 && off > -15 && sandy(x, z) > 0.7 }

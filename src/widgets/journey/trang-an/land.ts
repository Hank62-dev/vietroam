import { smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import type { Stone } from '@/shared/nature/Karst'
import type { Tower } from '@/shared/nature/models/karst'
import { boredBy, darkIn, type Tunnel } from '@/shared/nature/models/tunnel'
import { createLand, either, pond, wayAt } from '../kit/land'

// -z is north. The landing lies in the south. The river makes a loop through two caves and past a temple, and Hang Múa stands over it in the east.

/** The round trip of the rowing boat. */
export const WAY: [x: number, z: number][] = [
  [-6, 97], [-26, 95], [-52, 84], [-80, 64], [-101, 38], [-110, 8], [-111, -14], [-109, -40], [-103, -66], [-94, -90], [-80, -112], [-64, -123.6], [-44, -115], [-20, -104], [2, -100], [26, -97], [50, -91], [70, -78], [81, -60], [83, -42], [87.5, -26], [101, -11.4], [100, 2], [87, 17], [70, 38], [50, 58], [30, 78], [12, 92],
]
export const TUNNELS: Tunnel[] = [
  { points: [[-110.8, -10], [-109.6, -36], [-103.5, -64]], half: 5.6, high: 4.7, seed: 1.3 },
  { points: [[8, -99.6], [28, -96.7], [52, -90.4]], half: 5.4, high: 4.4, seed: 4.1 },
]
const river = wayAt([...WAY, WAY[0]!].map(([x, z]): Vec3 => [x, 0, z]))
/** Metres from the shore into the water; negative on land. */
const offShore = (x: number, z: number) => {
  const bend = (noise2(x * 0.045, z * 0.045) - 0.5) * 5, basin = pond(x, z, -8, 90, 52, 19), lake = pond(x, z, -62, -104, 44, 26), east = pond(x, z, 98, -28, 30, 42)
  return either(either(either(10.5 + bend - river(x, z).away, basin + bend * 0.4), lake + bend * 0.5), east + bend * 0.5)
}

/** Hang Múa: the way up, with level ground at every turn. */
export const PEAK: Vec3 = [134, 58, 92]
export const CLIMB: Vec3[] = [[88, 2, 134], [112, 11, 128], [115.4, 11, 128], [130, 21, 116], [130, 21, 112.4], [112, 32, 102], [112, 32, 98.6], [122, 45, 86], [122, 45, 82.6], [141, 54, 80], [143.4, 54, 82.4], [138.4, 58, 88.6]]
export const climbAt = wayAt(CLIMB)
/** Paths on the flat land. */
export const PATHS: Vec3[][] = [[[-46, 1.9, 124], [-20, 1.9, 125], [10, 1.9, 125], [44, 1.9, 128], [70, 2, 133], [88, 2, 134]]]
const paths = PATHS.map(wayAt)
export const onPath = (x: number, z: number) => Math.min(...paths.map((at) => at(x, z).away))

/** The yard in front of the temple of Phủ Khống, and the small island with the pavilion. */
export const TEMPLE: Vec3 = [-66, 2.6, -152], ISLET: Vec3 = [104, 1.5, -30]
const box = (x: number, z: number, cx: number, cz: number, hx: number, hz: number) => Math.max(Math.abs(x - cx) - hx, Math.abs(z - cz) - hz)

const dry = (x: number, z: number) => {
  let y = 1.9 + 0.7 * fbm2(x * 0.03 + 5, z * 0.03) * smoothstep(118, 160, Math.abs(z - 124) + Math.abs(x) * 0.4)
  // The hill of Hang Múa
  const top = Math.hypot(x - PEAK[0], (z - PEAK[2]) * 0.92), hill = Math.max(1 - top / 58, 0)
  y += (PEAK[1] - 2) * hill ** 1.15 * (0.86 + 0.28 * fbm2(x * 0.06 + 3, z * 0.06))
  y = PEAK[1] - 0.1 + (y - PEAK[1] + 0.1) * smoothstep(5.2, 9, top)
  const steps = climbAt(x, z)
  y = steps.y - 0.25 + (y - steps.y + 0.25) * smoothstep(2.4, 5.5, steps.away)
  const yard = box(x, z, TEMPLE[0], TEMPLE[2] + 4, 17, 14)
  return y + (TEMPLE[1] - y) * smoothstep(4, 0, yard)
}
const FIELD = '#7d9a3e', RIPE = '#9db33a', GRASS = '#6f8f45', FOREST = '#2c5a3a', EARTH = '#8a7a58', MUD = '#6e6248'
export const inField = (x: number, z: number) => z > 146 && z < 188 && x > -150 && x < 72 && Math.abs(((x + 300) % 24) - 12) < 11.2 && Math.abs(((z + 300) % 15) - 7.5) < 6.8

export const land = createLand({
  middle: [0, 0], half: 190, cell: 1.9, far: 1900, bed: 2.6, bank: 3.2, offShore, dry, calm: 0.06, surf: 0, murk: 0.42, ceiling: 7.5,
  shallows: [0.030, 0.085, 0.045], deep: [0.018, 0.058, 0.036], haze: [0.00095, 0.00105, 0.00125], underWater: [0.02, 0.09, 0.055],
  paint(x, y, z, off) {
    if (off > -1.2) return MUD
    if (onPath(x, z) < 1.9) return EARTH
    if (inField(x, z)) return noise2(Math.floor((x + 300) / 24) * 3.7, Math.floor((z + 300) / 15) * 5.1) > 0.55 ? RIPE : FIELD
    return y > 7 ? FOREST : GRASS
  },
  wild: (x, z) => (inField(x, z) ? 0.85 : 0) + smoothstep(5, 9, dry(x, z)) * 0.9 + (Math.max(Math.abs(x), Math.abs(z)) > 186 ? 0.5 : 0),
  dark: darkIn(TUNNELS),
})

let count = 0
const tower = (x: number, z: number, r: number, h: number): Tower => ({ x, z, r, h, seed: ++count * 1.61 })
function group(x: number, z: number, r: number, h: number, others: number): Tower[] {
  const seed = count * 0.77 + 3
  return [tower(x, z, r, h), ...Array.from({ length: others }, (_, i) => { const turn = seed + i * (2.1 + noise2(seed, i) * 0.9), size = 0.5 + 0.3 * noise2(seed + i, 7), away = r * (0.75 + 0.45 * noise2(i, seed)); return tower(x + Math.cos(turn) * away, z + Math.sin(turn) * away, r * size, h * (0.4 + 0.5 * noise2(seed + i * 3, 2))) })]
}
const bored = boredBy(TUNNELS)
export const NEAR: Stone[] = [
  // Two ridges with a cave under each
  { id: 'west', towers: [tower(-124, -30, 15, 44), tower(-94, -34, 14, 38), tower(-108, -38, 17, 52), tower(-117, -56, 13, 34), tower(-91, -54, 11, 29)], solid: true, hollow: bored },
  { id: 'north', towers: [tower(28, -112, 15, 46), tower(30, -82, 13, 36), tower(29, -97, 15, 48), tower(44, -106, 12, 33), tower(17, -84, 10, 25)], solid: true, hollow: bored },
  // Inside the loop
  { id: 'heart', towers: group(-20, -30, 27, 47, 4), solid: true }, { id: 'heart south', towers: group(16, 26, 19, 30, 3), solid: true }, { id: 'heart west', towers: group(-56, 14, 18, 36, 2), solid: true }, { id: 'heart east', towers: group(52, -24, 17, 34, 2), solid: true },
  // Around it
  { id: 'temple', towers: [tower(-66, -196, 27, 66), tower(-102, -184, 20, 50), tower(-30, -186, 20, 44), tower(-118, -142, 16, 38)], solid: true }, { id: 'back', towers: group(4, -148, 21, 52, 3), solid: true }, { id: 'corner', towers: group(92, -122, 24, 60, 3), solid: true },
  { id: 'east', towers: group(156, -52, 22, 56, 3), solid: true }, { id: 'east south', towers: group(156, 20, 19, 42, 2), solid: true }, { id: 'far west', towers: group(-160, 24, 26, 64, 3), solid: true }, { id: 'landing west', towers: group(-122, 104, 21, 48, 2), solid: true },
]
export const FAR: Stone[] = Array.from({ length: 40 }, (_, i): Stone => {
  const angle = i * 2.39996, away = 250 + (i / 40) ** 0.8 * 900, x = Math.sin(angle) * away, z = -20 - Math.cos(angle) * away, size = 0.8 + noise2(i * 3.3, 5) * 0.9
  return { id: `far ${i}`, towers: group(x, z, 30 * size, 44 + 62 * noise2(i * 1.9, 11) * size, 2 + (i % 3)) }
  // The fields in the south stay open.
}).filter(({ towers: [first] }) => !(first!.z > 100 && Math.abs(first!.x + 40) < 170 && first!.z < 420))

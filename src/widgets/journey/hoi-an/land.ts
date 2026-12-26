import { lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand } from '../kit/land'

// The Hoài river runs along x, down to the sea at +x. The old town is on its north bank (-z), An Hội on the south bank (+z).
// A creek comes in from the north at x = -80: that is where the Japanese bridge stands. In the east the river widens into the water coconuts of Cẩm Thanh. In real life they are some kilometres away.

export const CITY = 1.7, RIVER = 20, CREEK = { x: -80, half: 5, z1: -118 }
/** The islet where the boat lands, and those one only sees. */
export const ISLET = { x: 146, z: 36, r: 19, y: 1.1 }
const ISLETS: [x: number, z: number, r: number][] = [[ISLET.x, ISLET.z, ISLET.r], [124, -40, 13], [158, -37, 15], [189, -45, 14], [186, 34, 12], [112, 56, 10], [178, 64, 11], [140, -72, 9], [172, -70, 8]]
const half = (x: number, z: number) => RIVER + 64 * smoothstep(98, 128, x) + (noise2(x * 0.05, z > 0 ? 3 : 8) - 0.5) * 7 * (smoothstep(-102, -130, x) + smoothstep(98, 116, x))
const fromIslets = (x: number, z: number) => Math.min(...ISLETS.map(([ix, iz, r]) => { const a = Math.atan2(z - iz, x - ix); return Math.hypot(x - ix, z - iz) - r * (r === ISLET.r ? 1 : 1 + 0.18 * Math.sin(a * 3 + ix) + 0.1 * Math.sin(a * 5 + iz)) }))
const offShore = (x: number, z: number) => Math.max(Math.min(half(x, z) - Math.abs(z), x > 80 ? fromIslets(x, z) : 99), z < 0 ? Math.min(CREEK.half - Math.abs(x - CREEK.x), z - CREEK.z1) : -99)
export const inDelta = (x: number, z: number) => x > 100 && Math.abs(z) < 100

/** Middle of the streets: along the river, Trần Phú, and the road behind the town where motorbikes may go. */
export const QUAY_STREET = -27, MAIN_STREET = -57, NORTH_ROAD = -132, SOUTH_STREET = 27
/** Lanes from the river into the town. */
export const LANES = [{ x: -30, half: 4 }, { x: 50, half: 3 }]
const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
export const paved = (x: number, z: number) => (Math.abs(x + 80) > 4.8 || z < -119) && (inside(x, z, -200, 98, -34.5, -18) || inside(x, z, -200, 98, -61, -53) || inside(x, z, -200, 98, 18, 34.5) || inside(x, z, -200, 200, -139.5, -125.5) || inside(x, z, -34, -26, -130, -30) || inside(x, z, 47, 53, -56, -30) || inside(x, z, 12, 40, -113, -60) || inside(x, z, 57, 67, -92, -60))
export const lawn = (x: number, z: number) => !paved(x, z) && offShore(x, z) < -1.2

const GRASS = '#6f9146', EARTH = '#968a72', MUD = '#6a5f46', FOREST = '#466c3e'
export const land = createLand({
  middle: [0, 0], half: 200, cell: 2, far: 1800, bed: 2.4, bank: 1.5, offShore, calm: 0.08, surf: 0, murk: 0.8, swallows: [0.7, 0.35, 0.8],
  dry(x, z) {
    const y = lerp(CITY, ISLET.y, smoothstep(98, 112, x) * smoothstep(104, 88, Math.abs(z))), away = Math.hypot(x, z)
    // Hills far up the river, in the west
    return y + smoothstep(850, 1750, away) * smoothstep(0, 0.9, -x / away) * 190 * (0.15 + fbm2(x * 0.003 + 5, z * 0.003))
  },
  shallows: [0.044, 0.078, 0.046], deep: [0.03, 0.06, 0.044], haze: [0.0008, 0.0009, 0.00104], underWater: [0.035, 0.08, 0.045],
  paint: (x, y, z, off) => (off > -0.8 ? MUD : y > 24 ? FOREST : lawn(x, z) ? GRASS : EARTH),
  wild: (x, z) => (inDelta(x, z) && Math.hypot(x - ISLET.x, z - ISLET.z) > 14 ? 0.7 : 0),
})

/** Middle of the Japanese bridge, and how high its floor is `x` metres from there. */
export const COVERED: Vec3 = [CREEK.x, 0, MAIN_STREET], REACH = 9.6
export const floorAt = (x: number) => CITY + 0.12 + 0.95 * Math.max(1 - (x / REACH) ** 2, 0)
/** Over the river to An Hội, on foot. */
export const FOOTBRIDGE: Vec3[] = [[-30, CITY + 0.05, -24], [-30, 3.1, -14.5], [-30, 3.9, -6], [-30, 3.9, 6], [-30, 3.1, 14.5], [-30, CITY + 0.05, 24]]

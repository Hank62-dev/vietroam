import { clamp, smoothstep } from '@/shared/lib/math'
import { fbm2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand } from '../kit/land'

// A strip of the island with a sea on both sides. +z is west: the town of Dương Đông, the long beach and the shrine on the rocks, where the sun goes down.
// -z is east: the fishing village of Hàm Ninh, where it comes up. In between lie a pepper garden and a house of fish sauce. In real life the two shores are some 15 km apart.

export const CITY = 2.2, SAND = 22
/** The rocks of the shrine: walkway, steps, and the level place on top. */
export const SHRINE = { x: -70, z0: 51, foot: 71, head: 81, back: 93, y: 7.6, low: 2.28, half: 6 }
const west = (x: number) => 64 + 2.5 * Math.sin(x * 0.023) + 1.4 * Math.sin(x * 0.061 + 2) + 5 * Math.exp(-(((x - SHRINE.x) / 15) ** 2))
export const east = (x: number) => -112 + 2.2 * Math.sin(x * 0.027 + 1) + 1.2 * Math.sin(x * 0.07)
const sea = (x: number, z: number) => Math.max(z - west(x), east(x) - z)

/** Middle of the road along the west, of the one across the island, and of the lane through the village. */
export const ROAD = 26, ACROSS = 20, LANE = -90
/** The two piers: middle, where they begin and end, half their width, and the height of the deck. */
export const JETTY = { x: 60, z0: 54, z1: 106, half: 2.2, y: 1.75 }, PIER = { x: 10, z0: -101, z1: -174, half: 1.6, y: 1.6 }
/** A platform at the end of the long pier, with a kitchen. */
export const DECK = { x: 11, z: -180, w: 24, d: 12 }
/** Where the fish sauce stands in its vats, and the rows of pepper. */
export const VATS = { x: 64, z: -28, w: 46, d: 20 }, PEPPER = { x0: -58, x1: 2, z0: -60, z1: -14, gap: -27 }

const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
export const paved = (x: number, z: number) => inside(x, z, -400, 112, 15, 43) || inside(x, z, ACROSS - 6, ACROSS + 6, -95, 20) || inside(x, z, -82, 112, -95, -83) || inside(x, z, ACROSS, VATS.x + 25, -40, -16)
export const sandy = (x: number, z: number) => sea(x, z) > -SAND && sea(x, z) < 0 && (z > 0 ? z > 43 : z < -95)
export const inGarden = (x: number, z: number) => inside(x, z, PEPPER.x0 - 2, PEPPER.x1 + 3, PEPPER.z0 - 2, PEPPER.z1 + 2)
export const lawn = (x: number, z: number) => !paved(x, z) && !sandy(x, z) && !inGarden(x, z) && sea(x, z) < -3
/** Forest covers the hills at both ends of the strip. */
const hills = (x: number, z: number) => smoothstep(4, -26, z) * smoothstep(-82, -58, z) * (smoothstep(102, 190, x) + smoothstep(-84, -176, x)) * 30 * (0.35 + fbm2(x * 0.018 + 3, z * 0.018))
const beyond = (x: number, z: number) => smoothstep(210, 900, Math.abs(x)) * smoothstep(0, 40, -sea(x, z)) * 210 * (0.3 + fbm2(x * 0.004 + 7, z * 0.006))
/** Two of the small islands in the south. */
const ISLES = [{ x: 420, z: 560, r: 120, h: 62 }, { x: -520, z: 760, r: 150, h: 74 }, { x: 610, z: 820, r: 90, h: 40 }]
const isles = (x: number, z: number) => Math.max(...ISLES.map((isle) => { const inner = 1 - Math.hypot(x - isle.x, z - isle.z) / isle.r; return inner > 0 ? isle.h * inner ** 0.8 * (0.6 + 0.7 * fbm2(x * 0.014, z * 0.014)) : 0 }))

const GRASS = '#6f9446', EARTH = '#a5825c', BEACH = '#b8a88c', FOREST = '#3f6a38'
export const land = createLand({
  middle: [0, -20], half: 200, cell: 2, far: 2100, bed: 7, bank: 1.6, beach: true, painted: true, offShore: sea, calm: 0.4, surf: 0.6, murk: 0.1,
  dry(x, z) {
    const inland = -sea(x, z), slope = CITY * (1 - (1 - clamp(inland / SAND, 0, 1)) ** 2)
    return slope + (sandy(x, z) ? 0.18 * fbm2(x * 0.12, z * 0.12) * clamp(inland / 10, 0, 1) * (1 - smoothstep(12, 20, inland)) : 0) + hills(x, z) + beyond(x, z)
  },
  isles,
  shallows: [0.02, 0.13, 0.12], deep: [0.006, 0.05, 0.066], haze: [0.0005, 0.0006, 0.00074], underWater: [0.012, 0.1, 0.105],
  paint: (x, y, z, off) => (y > 5 ? FOREST : off > -0.6 || sandy(x, z) ? BEACH : lawn(x, z) ? GRASS : EARTH),
  wild: (x, z) => Math.min(smoothstep(4, 12, hills(x, z)) + (Math.abs(x) > 196 ? 0.7 : 0), 1),
})
export const onSand = (x: number, z: number): Vec3 => [x, land.height(x, z) + 0.02, z]

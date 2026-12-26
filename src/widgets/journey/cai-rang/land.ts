import { fbm2, noise2 } from '@/shared/lib/noise'
import { smoothstep } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import { createLand } from '../kit/land'

// The Cần Thơ river runs along x. Ninh Kiều and the houses of Cái Răng are on its north bank (-z), orchards on the south bank (+z), the floating market lies in the middle.
// In real life one rides half an hour from Ninh Kiều to the market, and Bình Thủy is on another river. The road bridge crosses in the east.

export const CITY = 1.7, RIVER = 40, DITCH = { x: 40, half: 4.2, z1: 148 }
const half = (x: number, z: number) => RIVER + (noise2(x * 0.045, z > 0 ? 3 : 8) - 0.5) * 6 * (z > 0 ? smoothstep(3, 14, Math.abs(x - 96)) : smoothstep(0, 24, x))
const offShore = (x: number, z: number) => Math.max(half(x, z) - Math.abs(z), z > 0 ? Math.min(DITCH.half - Math.abs(x - DITCH.x), DITCH.z1 - z) : -99)

/** Middle of the road along the north bank, and the road that crosses the river. */
export const ROAD = -61, BRIDGE = { x: 160, deck: 8.5, z: 50, foot: 122, half: 5 }
const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
export const YARD = { x0: 76, x1: 120, z0: 47, z1: 84 }, HOUSE = { x: -30, z: 100 }
/** Under the trees from the kiln over the ditch to the old house. */
export const PATH: Vec3[] = [[82, CITY, 58], [62, CITY, 62], [47.5, CITY, 64], [32.5, CITY, 64], [8, CITY, 66], [-14, CITY, 64], [-30, CITY, 66], [-30, CITY, 73]]
const near = (x: number, z: number) => Math.min(...PATH.slice(1).map((b, i) => { const a = PATH[i]!, dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) }))
export const onPath = (x: number, z: number) => near(x, z) < 1.7
export const paved = (x: number, z: number) => (z < 0 && z > -72 && x < 142) || inside(x, z, -200, 200, -66, -56) || Math.abs(x - BRIDGE.x) < 6 || inside(x, z, YARD.x0, YARD.x1, YARD.z0, YARD.z1) || inside(x, z, HOUSE.x - 21, HOUSE.x + 21, 72, 114) || onPath(x, z)
export const lawn = (x: number, z: number) => !paved(x, z) && offShore(x, z) < -1.4

const GRASS = '#648a3c', EARTH = '#8c7a5c', MUD = '#6a5a40', FOREST = '#41683a'
export const land = createLand({
  middle: [0, 0], half: 200, cell: 2, far: 1800, bed: 2.6, bank: 1.5, offShore, calm: 0.1, surf: 0, murk: 0.92, swallows: [0.7, 0.35, 0.8],
  dry: () => CITY,
  // The Mekong carries earth: brown all year.
  shallows: [0.17, 0.122, 0.062], deep: [0.13, 0.094, 0.048], haze: [0.0009, 0.00096, 0.00104], underWater: [0.14, 0.1, 0.055],
  paint: (x, _, z, off) => (off > -0.8 ? MUD : Math.hypot(x, z) > 240 ? (fbm2(x * 0.01, z * 0.01) > 0.5 ? FOREST : GRASS) : lawn(x, z) ? GRASS : EARTH),
  wild: (x, z) => (z > 44 && !paved(x, z) ? 0.35 : 0),
})

/** The house of a merchant, made fast in the middle of the market. Its floor floats. */
export const RAFT = { x: 28, z: -5, w: 26, d: 12, y: 0.9 }

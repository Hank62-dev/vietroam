import { lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand } from '../kit/land'

// -z is the north bank of the Perfume River with the citadel, +z the south bank with the promenade. Thiên Mụ stands upstream in the west (-x), Trường Tiền bridge in the east. In real life the pagoda is some 4 km away.

export const CITY = 2, RIVER = 40
/** The lotus pond in front of Ngọ Môn. */
export const MOAT = { hx: 88, z0: -122, z1: -107 }
/** The hill of Thiên Mụ, level on top. */
export const HILL = { x: -140, z: -90, hx: 24, hz: 27, y: 8 }
const beside = (x: number, z: number) => Math.max(Math.abs(x - HILL.x) - HILL.hx, Math.abs(z - HILL.z) - HILL.hz)
export const onHill = (x: number, z: number, margin = 0) => beside(x, z) < margin
/** Far upstream and downstream the river winds, as it does in life, and hides where it comes from. */
const winding = (x: number) => 420 * smoothstep(-320, -900, x) - 300 * smoothstep(340, 900, x)
const offShore = (x: number, z: number) => Math.max(RIVER + (Math.abs(x) > 100 ? (noise2(x * 0.05, z > 0 ? 3 : 8) - 0.5) * 5 * smoothstep(100, 130, Math.abs(x)) : 0) - Math.abs(z - winding(x)), Math.min(MOAT.hx - Math.abs(x), (MOAT.z1 - MOAT.z0) / 2 - Math.abs(z - (MOAT.z0 + MOAT.z1) / 2)))

/** Steps from the landing up to the tower. */
export const CLIMB: Vec3[] = [[HILL.x, 2.05, -44], [HILL.x, 2.05, -48], [HILL.x, 5, -54.5], [HILL.x, 5, -57], [HILL.x, HILL.y, -63.4]]
/** Middle of the road: along the south bank, over the bridge, and along the north bank. */
export const STREET = 64, NORTH_ROAD = -54, BRIDGE_X = 110, DECK = 5.4
const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
/** Paved ground of all kinds. */
export const paved = (x: number, z: number) => inside(x, z, -200, 200, 39, 78) && (z < 52 || z > 59.4) || inside(x, z, -104, 200, -59, -49) || (Math.abs(x) < 5 && z < -58 && z > -230) || inside(x, z, -44, 44, -106, -94) || (Math.abs(Math.abs(x) - 38) < 4 && z < -58 && z > -98) || inside(x, z, -40, 40, -196, -156) || (Math.abs(x - HILL.x) < 9 && z < -62 && z > -118)
export const lawn = (x: number, z: number) => !paved(x, z) && offShore(x, z) < -1.6 && z < 60

const GRASS = '#6d8f44', EARTH = '#8f8672', MUD = '#6a6048', FOREST = '#466c3e'
export const land = createLand({
  middle: [0, -40], half: 200, cell: 2, far: 1700, bed: 2.6, bank: 1.6, offShore, calm: 0.09, surf: 0, murk: 0.6, swallows: [0.62, 0.3, 0.5],
  dry(x, z) {
    let y = CITY
    if (x < -88) y = lerp(HILL.y, y + 1.5 * fbm2(x * 0.03, z * 0.03) * smoothstep(-100, -130, x) * smoothstep(-58, -70, z), smoothstep(0, 16, beside(x, z)))
    // Hills in the west, where the river comes from
    const away = Math.hypot(x, z + 40)
    return y + smoothstep(420, 1300, away) * smoothstep(-0.3, 0.7, (-x + z * 0.35) / away) * smoothstep(0, 420, Math.abs(z - winding(x)) - RIVER) * 190 * (0.25 + fbm2(x * 0.0035 + 2, z * 0.0035))
  },
  shallows: [0.034, 0.072, 0.045], deep: [0.024, 0.06, 0.05], haze: [0.00088, 0.00096, 0.0011], underWater: [0.03, 0.085, 0.05],
  paint: (x, y, z, off) => (off > -0.6 ? MUD : y > 24 ? FOREST : lawn(x, z) ? GRASS : EARTH),
  wild: (x, z) => (onHill(x, z, 16) && !onHill(x, z, 1) ? 0.6 : 0),
})

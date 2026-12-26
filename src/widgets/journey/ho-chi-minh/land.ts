import { clamp, smoothstep } from '@/shared/lib/math'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand, either, wayAt } from '../kit/land'

// The Sài Gòn river flows along z in the east. Nguyễn Huệ runs from the city hall down to it, Đồng Khởi runs beside it from the cathedral, the market stands at the end of Lê Lợi. In the south the Bến Nghé canal, and Nhà Rồng on its far side. All of it is closer together than in real life.

export const CITY = 2.2, QUAY = 100, FAR_SHORE = 236
export const CANAL: Vec3[] = [[130, 0, 108], [20, 0, 108], [-36, 0, 130], [-110, 0, 150], [-260, 0, 158]], CANAL_HALF = 9
const canal = wayAt(CANAL)
const river = (x: number) => Math.min(x - QUAY, FAR_SHORE - x)
const water = (x: number, z: number) => either(river(x), CANAL_HALF - canal(x, z).away, 2)

const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
/** Gardens: along both rivers, beside the cathedral, behind the city hall and around Nhà Rồng. */
export const lawn = (x: number, z: number) => water(x, z) < -1.4 && (inside(x, z, 92.6, 99, -170, 96) || inside(x, z, -74, -52, -56, -34) || inside(x, z, -74, -40, -92, -70) || inside(x, z, -146, -78, -34, 30) || inside(x, z, 36, 99, 118, 200) || (inside(x, z, -24, 74, 90, 100) && Math.abs(x - 30) > 5) || inside(x, z, -166, -128, -130, -90))

const GRASS = '#66893f', EARTH = '#8f8672', MUD = '#6b5f48'
export const land = createLand({
  middle: [24, 16], half: 190, cell: 2, far: 1500, bed: 6, bank: 1.1, offShore: (x, z) => clamp(water(x, z), -400, 400), dry: () => CITY, calm: 0.22, surf: 0, murk: 0.9, swallows: [0.4, 0.3, 0.3],
  isles: (x, z) => (x > FAR_SHORE + 2 ? 2.4 + noise2(x * 0.02, z * 0.02) * 1.2 * smoothstep(FAR_SHORE, FAR_SHORE + 40, x) : 0),
  shallows: [0.1, 0.085, 0.05], deep: [0.06, 0.055, 0.034], haze: [0.0007, 0.00074, 0.00078], underWater: [0.09, 0.08, 0.045],
  paint: (x, _, z, off) => (off > -0.6 ? MUD : lawn(x, z) || x > FAR_SHORE ? GRASS : EARTH),
  wild: (x, z) => (x > FAR_SHORE ? 0.8 : lawn(x, z) ? 0.1 : 0),
})

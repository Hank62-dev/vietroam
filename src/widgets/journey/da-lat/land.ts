import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand, either, pond, wayAt } from '../kit/land'

// A lake shaped like a crescent between hills of pines. Market and upper town in the north-west, the cathedral on its hill in the south, the station in the east, flower gardens in the north, and Lang Biang far behind them.

const lake = (x: number, z: number) => either(pond(x, z, -34, 4, 72, 27), pond(x, z, 44, -14, 46, 24), 10) + (noise2(x * 0.06, z * 0.06) - 0.5) * 1.6
export const LAKESIDE = 1.9

export interface Level { x: number; z: number; hx: number; hz: number; y: number; soft: number }
export const MARKET: Level = { x: -130, z: -62, hx: 40, hz: 20, y: 3.2, soft: 14 }, UPTOWN: Level = { x: -128, z: -112.5, hx: 40, hz: 17.5, y: 10, soft: 12 }
export const CHURCH: Level = { x: -62, z: 104, hx: 18, hz: 30, y: 15, soft: 12 }, STATION: Level = { x: 140, z: 22, hx: 27, hz: 32, y: 8, soft: 10 }
export const GARDEN: Level = { x: 40, z: -82, hx: 32, hz: 16, y: 6.5, soft: 16 }, TRAI_MAT: Level = { x: 2, z: -121, hx: 26, hz: 14, y: 10, soft: 14 }, LOOKOUT: Level = { x: 38, z: 66, hx: 6, hz: 5, y: 9.5, soft: 10 }
/** French villas on the slopes: `turn` 0 looks to +z. */
export const VILLAS: (Level & { turn: number })[] = ([[-14, 70, 7, Math.PI], [-122, 48, 8, -2.4], [-142, 4, 8, Math.PI / 2], [84, 58, 8, 2.7], [96, -72, 9, -0.6], [-20, -68, 7, 0.1], [14, 106, 14, Math.PI], [-104, 88, 14, 2.6]] as const).map(([x, z, y, turn]) => ({ x, z, y, turn, hx: 7, hz: 6.5, soft: 11 }))
const LEVELS = [MARKET, UPTOWN, CHURCH, STATION, GARDEN, TRAI_MAT, LOOKOUT, ...VILLAS]
const beside = ({ x, z, hx, hz }: Level, px: number, pz: number) => Math.max(Math.abs(px - x) - hx, Math.abs(pz - z) - hz)
export const inLevel = (level: Level, x: number, z: number, margin = 0) => beside(level, x, z) < margin

/** A ring around the lake, `out` metres from the shore. */
export const around = (out: number, count = 90): Vec3[] => Array.from({ length: count }, (_, i): Vec3 => {
  const a = (i / count) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
  let near = 5, far = 150
  for (let k = 0; k < 22; k++) { const r = (near + far) / 2; if (lake(c * r, s * r - 4) > -out) near = r; else far = r }
  return [c * near, LAKESIDE, s * near - 4]
})
/** The line of the rails, from beyond the station to Trại Mát. */
export const RAIL: Vec3[] = [[150, 8, 60], [150, 8, 22], [150, 8, -20], [146, 8.3, -58], [127, 9, -94], [92, 9.6, -116], [52, 10, -126], [12, 10, -129], [-24, 10, -129], [-52, 10.4, -131]]
export const TO_CHURCH: Vec3[] = [[-62, LAKESIDE, 46], [-62, 3, 52], [-62, 14, 72], [-62, CHURCH.y, 76]], TO_STATION: Vec3[] = [[107, LAKESIDE, 4], [108.6, 3.8, 11], [113.6, STATION.y, 20]], TO_GARDEN: Vec3[] = [[40, LAKESIDE, -52], [40, 3, -56], [40, GARDEN.y, -68]]
export const TO_TRAI_MAT: Vec3[] = [[14, GARDEN.y, -90], [10, 7.4, -96], [6, TRAI_MAT.y, -110]], TO_LOOKOUT: Vec3[] = [[24, LAKESIDE, 40], [27, 4.4, 49], [28, 7.6, 58], [32.4, LOOKOUT.y, 65]], TO_MARKET: Vec3[] = [[-100, LAKESIDE, -30], [-103, 2.4, -38], [-106, MARKET.y, -46]]
/** The big stair between the market and the upper town. */
export const STAIR: Vec3[] = [[-99, MARKET.y, -82], [-99, 6.6, -87.4], [-99, 6.6, -89], [-99, UPTOWN.y, -94.4]]
export const PATHS = [TO_CHURCH, TO_STATION, TO_GARDEN, TO_TRAI_MAT, TO_LOOKOUT, TO_MARKET]
const ways = PATHS.map((points) => wayAt(points)), rails = wayAt(RAIL)
export const onWay = (x: number, z: number) => Math.min(...ways.map((way) => way(x, z).away)), onRail = (x: number, z: number) => rails(x, z).away
export const railHeight = (x: number, z: number) => rails(x, z).y + 0.18

/** The two summits of Lang Biang, and what lies around them. */
const summit = (x: number, z: number, px: number, pz: number, high: number, wide: number) => high * Math.exp(-((Math.hypot((x - px) * 0.8, z - pz) / wide) ** 1.35))
const hill = (x: number, z: number) => {
  const off = -lake(x, z), far = Math.hypot(x, z), rolling = fbm2(x * 0.013 + 7, z * 0.013 + 3)
  return lerp(LAKESIDE, 5.5 + 12 * rolling, smoothstep(18, 62, off)) + smoothstep(220, 900, far) * (30 + 130 * fbm2(x * 0.003 + 2, z * 0.003 + 5)) * (0.55 + 0.45 * smoothstep(0, 600, Math.abs(z))) + summit(x, z, -230, -1120, 190, 330) + summit(x, z, 120, -1180, 160, 290)
}
const dry = (x: number, z: number) => {
  const off = -lake(x, z)
  let y = lerp(LAKESIDE, hill(x, z), smoothstep(18, 34, off))
  if (Math.abs(x) > 205 || Math.abs(z) > 205) return y
  for (const level of LEVELS) y = lerp(level.y - 0.05, y, smoothstep(0, level.soft, beside(level, x, z)))
  // The bank between the market and the upper town, and paths that end where level ground begins
  const bank = smoothstep(46, 40, Math.abs(x - UPTOWN.x)) * (z < -80 && z > -96 ? 1 : 0), inside = Math.max(...LEVELS.map((level) => smoothstep(0, 1.6, -beside(level, x, z))))
  y = lerp(y, lerp(MARKET.y, UPTOWN.y, smoothstep(-88.6, -95, z)) - 0.05, bank)
  for (const at of ways) { const way = at(x, z); y = lerp(way.y - 0.06, y, Math.max(smoothstep(1.9, 6, way.away), inside)) }
  const rail = rails(x, z)
  return lerp(rail.y - 0.05, y, smoothstep(2.6, 12, rail.away))
}

const LAWN = '#6f8c42', NEEDLES = '#6d5a3a', MOSS = '#5a6f36', RED = '#96583a', PATH = '#9b8b74', FOREST = '#3f5c38'
export const land = createLand({
  middle: [0, 0], half: 175, cell: 2, far: 1750, bed: 2, bank: 2.4, offShore: (x, z) => clamp(lake(x, z), -400, 400), dry, calm: 0.1, surf: 0, murk: 0.6, swallows: [0.5, 0.36, 0.5],
  shallows: [0.05, 0.075, 0.05], deep: [0.025, 0.045, 0.036], haze: [0.00058, 0.00068, 0.00086], underWater: [0.04, 0.08, 0.06],
  paint(x, _, z, off) {
    if (off > -1.6) return '#7d7566'
    if (onWay(x, z) < 1.8) return PATH
    if (onRail(x, z) < 2.4) return '#7a7266'
    if (inLevel(GARDEN, x, z, 2) || inLevel(TRAI_MAT, x, z)) return noise2(x * 0.07, z * 0.07) > 0.55 ? RED : LAWN
    if (off > -34) return LAWN
    return Math.hypot(x, z) > 230 ? FOREST : noise2(x * 0.045, z * 0.045) > 0.5 ? NEEDLES : MOSS
  },
  wild: (x, z) => (lake(x, z) > -34 ? 0.2 : 0.55),
})

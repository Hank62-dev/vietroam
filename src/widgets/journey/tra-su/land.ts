import { clamp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand, pond, wayAt } from '../kit/land'

// The flooded forest lies in the middle, the road and the village along its south (+z), rice and sugar palms in the east (+x), the mountains of Bảy Núi behind them.
// In real life the Chăm village of Châu Phong is on the Hậu river beyond Châu Đốc, an hour away.

export const TOWN = 1.3, ROAD = 124
/** The water of the forest. */
const LAKE = { x0: -168, x1: 104, z0: -172, z1: 92 }
const ragged = (x: number, z: number) => (noise2(x * 0.06, z * 0.06 + 7) - 0.5) * 5 * smoothstep(14, 30, Math.hypot(x - 4, z - 92)) * smoothstep(8, 20, Math.hypot(x - 60, z - 92)) * smoothstep(8, 18, Math.hypot(x - 104, z - 4))
const offShore = (x: number, z: number) => Math.min(x - LAKE.x0, LAKE.x1 - x, z - LAKE.z0, LAKE.z1 - z) + ragged(x, z)

/** The round of the boats through the forest. */
export const WAY: [number, number][] = [[4, 83.6], [-3, 68], [-20, 54], [-46, 46], [-72, 34], [-88, 10], [-90, -22], [-78, -54], [-52, -80], [-20, -94], [-4, -100.6], [14, -94], [34, -76], [42, -48], [36, -20], [24, 4], [20, 30], [18, 54], [12, 72]]
const laneAt = wayAt([...WAY, WAY[0]!].map(([x, z]): Vec3 => [x, 0, z]))
export const lane = (x: number, z: number) => laneAt(x, z).away
/** Open water in the middle of the forest. */
export const MERE = { x: -28, z: -22, rx: 30, rz: 22 }
export const inMere = (x: number, z: number) => pond(x, z, MERE.x, MERE.z, MERE.rx, MERE.rz)

/** The bamboo bridge: from the village through the forest to the tower, and a branch to the fields. */
export const DECK = 0.85, TOWER = { x: 6, z: -118, top: 13.1 }
export const BRIDGE: Vec3[] = [[60, TOWN + 0.05, 94.6], [60, DECK, 88], [66, DECK, 64], [76, DECK, 36], [72, DECK, 4], [80, DECK, -28], [72, DECK, -62], [56, DECK, -92], [32, DECK, -114], [13, DECK, -116]]
export const BRANCH: Vec3[] = [[72, DECK, 4], [99, DECK, 4], [105.6, TOWN + 0.05, 4]]
const bridgeAt = wayAt(BRIDGE), branchAt = wayAt(BRANCH)
export const bridge = (x: number, z: number) => Math.min(bridgeAt(x, z).away, branchAt(x, z).away)
/** A small deck where the branch leaves, so that nobody cuts the corner into the water. */
export const FORK = { x: 73.9, z: 4, w: 3.4, d: 5.2 }
export const onFork = (x: number, z: number) => Math.abs(x - FORK.x) < FORK.w / 2 && Math.abs(z - FORK.z) < FORK.d / 2

// ——— The fields ———
/** Dikes between the paddies, and the yard where sugar is boiled. */
export const DIKES = { x: [110, 138, 166, 194], z: [84, 44, 4, -36, -76, -116] } as const, YARD = { x: 124, z: 16, half: 9 }
export const inYard = (x: number, z: number) => Math.max(Math.abs(x - YARD.x), Math.abs(z - YARD.z)) < YARD.half
export const onDike = (x: number, z: number, wide = 1.3) => x > 106 && z < 100 && (DIKES.x.some((d) => Math.abs(x - d) < wide) || DIKES.z.some((d) => Math.abs(z - d) < wide))
export const inRice = (x: number, z: number) => x > 109 && z < 84 && z > -190 && x < 198 && !onDike(x, z) && !inYard(x, z)
/** Every second field is ripe, the others are still green. */
export const isRipe = (x: number, z: number) => (Math.floor((x - 110) / 28) + Math.floor((z + 116) / 40)) % 2 !== 0

const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
/** The yard in front of the boats, the road, and the yard of the mosque. */
export const PLAZA = { x0: -26, x1: 50, z0: 96, z1: 119 }, MOSQUE = { x: -112, z: 156 }
export const paved = (x: number, z: number) => inside(x, z, PLAZA.x0, PLAZA.x1, PLAZA.z0, PLAZA.z1) || inside(x, z, -200, 200, ROAD - 5, ROAD + 5) || inside(x, z, MOSQUE.x - 17, MOSQUE.x + 17, ROAD + 4, MOSQUE.z + 14) || inside(x, z, 108.4, 111.6, 84, 120) || inside(x, z, 50, 64, 95.6, 102)
export const lawn = (x: number, z: number) => !paved(x, z) && !inRice(x, z) && !onDike(x, z) && !inYard(x, z) && offShore(x, z) < -1.2

const GRASS = '#5f8a3a', EARTH = '#9a8460', MUD = '#54492f', FOREST = '#3f6a34', GREEN = '#6f9a34', RIPE = '#b89a3c'
/** Seven mountains that stand by themselves in the plain. */
const MOUNTAINS = [[430, -260, 150, 96], [560, -60, 190, 128], [380, -520, 170, 88], [690, 190, 210, 116], [150, -640, 150, 74], [820, -330, 240, 150], [-420, -700, 190, 82]] as const
const mountains = (x: number, z: number) => { let high = 0; for (const [cx, cz, wide, top] of MOUNTAINS) { const d = Math.hypot(x - cx, z - cz) / wide; if (d < 1) high = Math.max(high, top * (1 - smoothstep(0, 1, d)) * (0.78 + 0.5 * fbm2(x * 0.012, z * 0.012))) } return high }
export const land = createLand({
  middle: [0, 0], half: 200, cell: 2, far: 2000, bed: 1.5, bank: 1.2, offShore, calm: 0, surf: 0, murk: 0.75, swallows: [0.7, 0.3, 0.75],
  dry: (x, z) => TOWN - (inRice(x, z) ? 0.28 : 0) + mountains(x, z),
  shallows: [0.05, 0.06, 0.022], deep: [0.034, 0.042, 0.016], haze: [0.00095, 0.00105, 0.00112], underWater: [0.05, 0.075, 0.03],
  paint: (x, y, z, off) => {
    if (off > -0.9) return MUD
    if (y > 4) return FOREST
    if (inRice(x, z)) return isRipe(x, z) ? RIPE : GREEN
    if (Math.max(Math.abs(x), Math.abs(z)) > 199) { if (x < -150 || z < -190) return FOREST; return fbm2(x * 0.006 + 2, z * 0.006) > 0.5 ? GREEN : fbm2(x * 0.02, z * 0.02 + 5) > 0.55 ? RIPE : GRASS }
    return lawn(x, z) ? GRASS : EARTH
  },
  wild: (x, z) => clamp((Math.hypot(x, z) - 290) / 60, 0, 1),
})
export const onLand = (x: number, z: number, up = 0.02): Vec3 => [x, land.height(x, z) + up, z]

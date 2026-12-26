import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import type { Stone } from '@/shared/nature/Karst'
import type { Tower } from '@/shared/nature/models/karst'
import { boredBy, darkIn, type Tunnel } from '@/shared/nature/models/tunnel'
import { createLand, wayAt } from '../kit/land'

// -z is east: the beach of Mỹ Khê and the open sea. Behind it the strip of land, then the Hàn river along x, and the city on its far bank at +z.
// -x is north, where Sơn Trà reaches out into the sea. The Marble Mountains stand in the south, +x. In real life they are several kilometres from the bridge.

export const CITY = 2.2, COAST = -150
/** The river, and the width of the sand. */
export const RIVER = { z: 20, half: 42 }, SAND = 26
export const shoreZ = (x: number) => COAST + 3 * Math.sin(x * 0.021) + 1.5 * Math.sin(x * 0.057 + 1) - 66 * smoothstep(-104, -196, x)
const sea = (x: number, z: number) => shoreZ(x) - z
/** Far away the river winds between the hills instead of running straight to the horizon. */
const winding = (x: number) => 420 * smoothstep(-360, -950, x) + 260 * smoothstep(380, 950, x)
const river = (x: number, z: number) => RIVER.half + (noise2(x * 0.05, z > RIVER.z ? 3 : 8) - 0.5) * 6 * smoothstep(152, 172, Math.abs(x)) - Math.abs(z - RIVER.z - winding(x))

/** The bridge along z, its deck, and where the ramps end. */
export const DECK = 8, BRIDGE = { z0: -46, z1: 86, half: 9 }, RAMP = 36
/** Middle of the roads: beach, both banks, and the street next to the mountains. */
export const BEACH_ROAD = -112, EAST_ROAD = -38, WEST_ROAD = 82, SIDE_STREET = 56

/** The level place on the mountain, and the way up to it. */
export const TERRACE = { x: 140, y: 18, z: -78, r: 12.5 }
export const CLIMB: Vec3[] = [[112, CITY, -46], [122, 9.4, -54.5], [126, 9.4, -57.5], [136.5, TERRACE.y, -67]]
const climbAt = wayAt(CLIMB)
/** A cave right through the foot of a mountain, with a hole in its roof. */
export const TUNNELS: Tunnel[] = [{ points: [[86, -57], [84, -78], [87, -99]], half: 6.6, high: 12.5, seed: 2.7 }]
export const SKYLIGHT = { x: 84.4, z: -78, r: 3 }

const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
/** Stone, asphalt and trodden yards. */
export const paved = (x: number, z: number) => inside(x, z, -400, 400, 61, 96) || inside(x, z, -400, 400, -46, -21) || inside(x, z, -400, 400, -126.1, -100) || (Math.abs(x) < 12 && (z > 90 || inside(x, z, -12, 12, -104, -40))) || inside(x, z, 50, 61, -104, -40) || inside(x, z, 76, 118, -58, -40) || inside(x, z, 80, 95, -104, -96)
export const sandy = (x: number, z: number) => z < -125.9 && sea(x, z) < 0 && x > -128
const inCave = (x: number, z: number) => inside(x, z, 74, 97, -106, -55)
export const lawn = (x: number, z: number) => !paved(x, z) && !inCave(x, z) && !sandy(x, z) && sea(x, z) < -1 && river(x, z) < -1.6
/** Tree-covered hills of Sơn Trà, which run out beyond the edge. */
const sonTra = (x: number, z: number) => { const a = (x + 640) / 450, b = (z + 330) / 200, inner = 1 - Math.hypot(a, b); return inner > 0 ? 300 * inner ** 0.85 * (0.55 + 0.75 * fbm2(x * 0.006 + 4, z * 0.006)) : 0 }

const GRASS = '#6d8f44', EARTH = '#8f8672', MUD = '#6a6048', FOREST = '#41683a', BEACH = '#aa9a82'
export const land = createLand({
  middle: [0, -40], half: 200, cell: 2, far: 2100, bed: 7, bank: 1.6, beach: true, painted: true, offShore: sea, river, calm: 0.55, surf: 0.7, murk: 0.16, swallows: [0.44, 0.09, 0.09], ceiling: 13,
  dry(x, z) {
    const inland = -sea(x, z)
    let y = CITY * (1 - (1 - clamp(inland / SAND, 0, 1)) ** 2) + (inland < SAND ? 0.22 * fbm2(x * 0.12, z * 0.12) * clamp(inland / 10, 0, 1) * (1 - smoothstep(14, 25, inland)) : 0)
    // The first slopes of Sơn Trà at the end of the beach
    y += smoothstep(-122, -200, x) * smoothstep(-128, -156, z) * smoothstep(0, 26, inland) * 44 * (0.5 + fbm2(x * 0.03, z * 0.03))
    const top = Math.hypot(x - TERRACE.x, z - TERRACE.z), steps = climbAt(x, z)
    y = lerp(TERRACE.y, y, smoothstep(TERRACE.r, 25, top))
    y = steps.y - 0.25 + (y - steps.y + 0.25) * smoothstep(2.4, 5.5, steps.away)
    // Bà Nà and the pass of Hải Vân behind the city
    const away = Math.hypot(x, z + 40)
    return y + smoothstep(600, 1700, away) * smoothstep(-0.05, 0.75, (z * 0.85 - x * 0.45) / away) * smoothstep(0, 520, Math.abs(z - RIVER.z - winding(x)) - RIVER.half) * 430 * (0.3 + fbm2(x * 0.0026 + 2, z * 0.0026))
  },
  isles: sonTra,
  shallows: [0.016, 0.1, 0.1], deep: [0.006, 0.042, 0.062], haze: [0.00058, 0.00068, 0.00082], underWater: [0.012, 0.085, 0.095],
  paint: (x, y, z, off) => (y > 7 ? FOREST : off > -0.6 ? (river(x, z) > -0.6 ? MUD : BEACH) : sandy(x, z) ? BEACH : lawn(x, z) ? GRASS : EARTH),
  wild: (x, z) => Math.min(smoothstep(-126, -150, x) * smoothstep(-126, -140, z) + smoothstep(27, 22, Math.hypot(x - TERRACE.x, z - TERRACE.z)) * 0.8 + (Math.abs(x) > 196 || z < -236 ? 0.7 : 0), 1),
  dark: darkIn(TUNNELS),
})

let count = 0
const tower = (x: number, z: number, r: number, h: number): Tower => ({ x, z, r, h, seed: ++count * 1.37 + 0.4 })
const bored = boredBy(TUNNELS)
const hollow = (margin: number) => { const cave = bored(margin + 1.4); return (x: number, y: number, z: number) => cave(x, y, z) || Math.hypot(x - SKYLIGHT.x, z - SKYLIGHT.z) < SKYLIGHT.r + margin }
export const NEAR: Stone[] = [
  // With the cave
  { id: 'cave', towers: [tower(76, -70, 12, 31), tower(96, -72, 12, 36), tower(85, -82, 14, 46), tower(75, -90, 11, 29), tower(97, -90, 12, 38)], solid: true, hollow },
  // Around the terrace: open to the river, where the steps come up, and to the sea
  { id: 'water', towers: [tower(115, -86, 10.5, 40), tower(126, -100, 9, 27)], solid: true }, { id: 'wood', towers: [tower(167, -92, 12, 47), tower(168, -68, 11.5, 36), tower(158, -52, 8, 21)], solid: true },
  { id: 'metal', towers: [tower(196, -60, 13, 41), tower(208, -76, 11, 28)], solid: true },
]
export const FAR: Stone[] = [{ id: 'earth', towers: [tower(262, -66, 24, 52), tower(286, -80, 18, 36)] }, { id: 'fire', towers: [tower(330, -40, 26, 44), tower(356, -60, 20, 58)] }]

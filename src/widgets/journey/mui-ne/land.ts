import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { fbm2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { createLand, wayAt } from '../kit/land'

// A strip of coast, its bay in the south (+z). Behind the fishing village lie a garden of dragon fruit and the red dunes; in the west a stream has cut
// its bed into red and white earth, and behind it the Chăm towers look down from their hill. In real life all this lies along some 30 km of road.

export const TOWN = 2.2, ROAD = 24, SAND = 24
const shore = (x: number) => 63 + 2.2 * Math.sin(x * 0.023 + 0.6) + 1.2 * Math.sin(x * 0.06 + 2) - 8 * Math.exp(-(((x + 48) / 48) ** 2))
const sea = (x: number, z: number) => z - shore(x)

/** The stream from its little falls down to the sea. One walks in it, ankle-deep. */
export const WAY: Vec3[] = [[-116, 0, -171], [-110, 0, -150], [-122, 0, -116], [-109, 0, -80], [-119, 0, -44], [-115, 0, -12], [-126, 0, 24], [-129, 0, 60]]
export const stream = wayAt(WAY)
/** Its middle at that height of the map. */
export const middleAt = (z: number) => { const i = clamp(WAY.findIndex(([, , to]) => to > z), 1, WAY.length - 1), a = WAY[i - 1]!, b = WAY[z > WAY.at(-1)![2] ? WAY.length - 1 : i]!; return lerp(a[0], b[0], smoothstep(a[2], b[2], z)) }
const winding = (x: number, z: number) => x - middleAt(z)
/** Inside the canyon: 1 between its walls, 0 outside. */
const canyon = (z: number) => smoothstep(0, -20, z)
export const FALLS = { x: -116, z: -174, top: 7.4, half: 3.4 }

export const HILL = { x: -174, z: -36, top: 12.2, flat: 13, foot: 38 }
/** The stairs up to the towers: from the foot to the top. */
export const STAIRS = { x: HILL.x, z0: 2, z1: -24, half: 2 }
export const GARDEN = { x0: -62, x1: -10, z0: -66, z1: -12 }

/** Where the front dune breaks off towards the sea, and how far apart the dunes are. */
export const crestAt = (x: number) => -95 + 12 * Math.sin(x * 0.041 + 0.4) + 3.5 * Math.sin(x * 0.097)
const APART = 98, SLIP = 0.42
export const inDunes = (x: number, z: number) => smoothstep(4, 48, x) * smoothstep(-35, -56, z)
/** Wind from the north-east carries the sand gently up, then it slides down all at once. */
const dune = (x: number, z: number) => {
  const t = (z - crestAt(x)) / APART, u = t - Math.floor(t), down = u / SLIP
  const shape = u < SLIP ? 1 - lerp(down, smoothstep(0, 1, down), 0.55) : smoothstep(0, 1, (u - SLIP) / (1 - SLIP)) ** 1.15
  return (19.5 + 5 * (fbm2(x * 0.017 + 4, Math.floor(t) * 3.7) - 0.5)) * shape + 3 * fbm2(x * 0.021, z * 0.021 + 9)
}
const beyond = (x: number, z: number) => smoothstep(230, 900, -z) * 90 * (0.3 + fbm2(x * 0.004 + 7, z * 0.006)) + smoothstep(240, 700, Math.abs(x)) * smoothstep(0, 60, -sea(x, z)) * 60 * (0.25 + fbm2(x * 0.006 + 2, z * 0.006))

const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1
export const paved = (x: number, z: number) => inside(x, z, -400, 112, 13, 42.6)
export const sandy = (x: number, z: number) => sea(x, z) > -SAND && sea(x, z) < 0 && z > 42.6
export const inGarden = (x: number, z: number) => inside(x, z, GARDEN.x0 - 3, GARDEN.x1 + 3, GARDEN.z0 - 3, GARDEN.z1 + 3)
export const inCanyon = (x: number, z: number) => canyon(z) > 0.2 && z > -190 && Math.abs(winding(x, z)) < 17
export const onHill = (x: number, z: number) => Math.hypot(x - HILL.x, z - HILL.z) < HILL.foot
/** It hardly ever rains here: grass only grows in patches, and sand lies bare between them. */
export const lawn = (x: number, z: number) => fbm2(x * 0.045 + 3, z * 0.045 + 8) > (x > -8 ? 0.56 : 0.46) && !paved(x, z) && !sandy(x, z) && !inGarden(x, z) && !inCanyon(x, z) && inDunes(x, z) < 0.12 && sea(x, z) < -3
const SMALL_ISLE = { x: 380, z: 520, r: 90, h: 34 }

/** Without the stream and its canyon. */
function open(x: number, z: number) {
  const inland = -sea(x, z), flat = TOWN * (1 - (1 - clamp(inland / SAND, 0, 1)) ** 2) + (sandy(x, z) ? 0.16 * fbm2(x * 0.12, z * 0.12) * clamp(inland / 10, 0, 1) * (1 - smoothstep(12, 20, inland)) : 0)
  const wide = inGarden(x, z) || z > -8 ? 0 : 3.4 * fbm2(x * 0.016 + 5, z * 0.016) * smoothstep(-70, -96, z), sand = inDunes(x, z), high = flat + wide * (1 - sand) + sand * dune(x, z) + beyond(x, z)
  const away = Math.hypot(x - HILL.x, z - HILL.z), hill = high + (HILL.top - TOWN) * smoothstep(HILL.foot, HILL.flat, away)
  // Under the stairs the hill is as even as they are.
  const stairs = lerp(TOWN, HILL.top, clamp((STAIRS.z0 - z) / (STAIRS.z0 - STAIRS.z1), 0, 1))
  return z < STAIRS.z0 + 1 && z > HILL.z ? lerp(Math.min(hill, HILL.top), stairs - 0.12, smoothstep(STAIRS.half + 2.6, STAIRS.half + 0.5, Math.abs(x - STAIRS.x))) : hill
}
const SANDSTONE = '#b4683a', DUNE = '#b87440', PALE = '#bf9060', BEACH = '#b89c74', GRASS = '#7d8f45', EARTH = '#a5825c'
export const land = createLand({
  middle: [0, -46], half: 200, cell: 2, far: 2100, bed: 7, bank: 1.4, beach: true, painted: true, offShore: sea, calm: 0.5, surf: 0.5, murk: 0.14, ripples: 1,
  river: (x, z) => 1.75 + 0.35 * Math.sin(z * 0.19) - stream(x, z).away,
  dry(x, z) {
    const wide = open(x, z), cut = canyon(z)
    if (cut <= 0 || Math.abs(x + 116) > 70) return wide
    // A bed of sand, a wall of earth in the east that slopes down gently behind, a lower one in the west, and one across where the water falls.
    const d = winding(x, z), d_ = Math.abs(d), east = 11.5 * smoothstep(8.5, 15, d) * smoothstep(46, 19, d), west = 6 * smoothstep(-8.5, -14, d) * smoothstep(-36, -18, d), end = smoothstep(FALLS.z - 0.5, FALLS.z - 3, z)
    const bed = lerp(wide, 0.42 + 0.25 * fbm2(x * 0.2, z * 0.2), cut), walls = wide + cut * (east + west) * (0.82 + 0.36 * fbm2(x * 0.05, z * 0.05 + 3))
    return lerp(lerp(bed, walls, smoothstep(7, 11.5, d_)), Math.max(walls, FALLS.top + 1.2 * fbm2(x * 0.1, z * 0.1)), end * smoothstep(-214, -196, z))
  },
  isles: (x, z) => { const { x: cx, z: cz, r, h } = SMALL_ISLE, inner = 1 - Math.hypot(x - cx, z - cz) / r; return inner > 0 ? h * inner ** 0.8 * (0.6 + 0.7 * fbm2(x * 0.014, z * 0.014)) : 0 },
  shallows: [0.03, 0.13, 0.115], deep: [0.007, 0.05, 0.066], haze: [0.00055, 0.0006, 0.00068], underWater: [0.012, 0.1, 0.105],
  paint(x, y, z, off) {
    if (z > 300) return '#5d7f3c'
    if (sandy(x, z) || (off > -0.5 && z > 30)) return BEACH
    if (inCanyon(x, z)) return Math.abs(winding(x, z)) < 8 ? PALE : SANDSTONE
    if (inDunes(x, z) > 0.12 || (x > 30 && z < -50)) return fbm2(x * 0.03, z * 0.05 + y * 0.03) > 0.5 ? DUNE : PALE
    return lawn(x, z) ? GRASS : paved(x, z) || inGarden(x, z) ? EARTH : PALE
  },
  wild: (x, z) => clamp((z < -74 && x < 10 ? 0.55 : 0) + (Math.abs(x) > 198 || z < -244 ? 0.4 : 0), 0, 1),
})
export const onSand = (x: number, z: number): Vec3 => [x, land.height(x, z) + 0.02, z]

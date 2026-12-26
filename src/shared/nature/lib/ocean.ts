import { HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, Vector4, WebGLRenderTarget, type WebGLRenderer } from 'three'
import { createPass } from '@/shared/lib/post'
import { bayUniforms } from '../shaders/common'
import { BUBBLES, HEIGHTS, SLOPES } from '../shaders/ocean'

// The open sea after the formulas of oceanography. A wind that has blown for a long time raises waves of every length; how much
// energy each length holds is given by the Pierson-Moskowitz spectrum. Every wave runs at the speed that belongs to its length.

export const GRAVITY = 9.81
/** Metres per second. A friendly breeze: the highest third of the waves is half a metre high. */
const WIND = 5.4
/** Where the wind blows: from the sea to the beach, a little from the north. */
const TOWARDS = Math.atan2(1, 0.35)
const WAVES = 44

/** Pieces of sea that repeat. Their sizes have no common multiple, so that the eye finds no pattern. */
export const TILES = [
  { size: 241, longest: 70, shortest: 13 },
  { size: 53, longest: 12, shortest: 2.6 },
  { size: 11.3, longest: 2.4, shortest: 0.32 },
] as const

/** Energy at an angular frequency, in m² s. */
export function spectrum(omega: number, wind = WIND) {
  const peak = (0.855 * GRAVITY) / wind
  return ((0.0081 * GRAVITY ** 2) / omega ** 5) * Math.exp(-1.25 * (peak / omega) ** 4)
}

function* luck(seed: number) { for (let state = seed; ;) { state = (state * 16807) % 2147483647; yield state / 2147483647 } }

/** Waves that fit a whole number of times into a tile: turns along x and z, height in metres, and where they start. */
export function wavesOf({ size, longest, shortest }: (typeof TILES)[number], seed: number): Vector4[] {
  const random = luck(seed), next = () => random.next().value as number, step = (longest / shortest) ** (1 / WAVES)
  return Array.from({ length: WAVES }, (_, i) => {
    const length = longest / step ** (i + 0.5), k = (2 * Math.PI) / length, omega = Math.sqrt(GRAVITY * k)
    const width = Math.sqrt(GRAVITY * k * step) - Math.sqrt((GRAVITY * k) / step)
    // Long waves follow the wind; short ones run in all directions.
    const spread = 0.35 + 0.55 * Math.min(4 / length, 1), aside = Math.sqrt(-2 * Math.log(1 - next() * 0.999)) * Math.cos(2 * Math.PI * next()) * spread, angle = TOWARDS + aside
    const turns = [Math.round((Math.cos(angle) * size) / length), Math.round((Math.sin(angle) * size) / length)]
    return new Vector4(turns[0], turns[1], Math.sqrt(spectrum(omega) * width), next() * 2 * Math.PI)
  })
}

/** Works out the sea for each moment, as pictures that the water repeats. */
export function createOcean(slopeSize: number) {
  const mapped = (size: number, mips: boolean) => {
    const target = new WebGLRenderTarget(size, size, { type: HalfFloatType, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: mips ? LinearMipmapLinearFilter : LinearFilter, generateMipmaps: mips, depthBuffer: false })
    if (mips) target.texture.anisotropy = 8
    return target
  }
  const uniforms = { uWave: { value: [] as Vector4[] }, uSize: { value: 1 }, uTime: bayUniforms.uTime }, defines = `#define WAVES ${WAVES}\n`
  const heights = createPass(uniforms, defines + HEIGHTS), slopes = createPass(uniforms, defines + SLOPES)
  const tiles = TILES.map((tile, i) => ({ size: tile.size, waves: wavesOf(tile, 77 + i * 1311), height: i < 2 ? mapped(64, false) : null, slope: mapped(slopeSize, true) }))
  const foam = mapped(512, true)
  const bubbles = createPass({}, BUBBLES)
  let drawn = false, frame = 0

  bayUniforms.uWaves.value = tiles.flatMap(({ height }) => (height ? [height.texture] : []))
  bayUniforms.uSlopes.value = tiles.map(({ slope }) => slope.texture)
  bayUniforms.uFoam.value = foam.texture

  return {
    ask(gl: WebGLRenderer) { for (const pass of [heights, slopes, bubbles]) pass.ask(gl) },
    update(gl: WebGLRenderer) {
      const before = gl.getRenderTarget()
      if (!drawn) {
        gl.setRenderTarget(foam)
        bubbles.draw(gl)
        drawn = true
      }
      frame++
      for (const [i, { size, waves, height, slope }] of tiles.entries()) {
        if (frame > 3 && i < 2 && frame % 2 !== i) continue            // long waves change slowly: they take turns
        uniforms.uWave.value = waves
        uniforms.uSize.value = size
        if (height) { gl.setRenderTarget(height); heights.draw(gl) }
        gl.setRenderTarget(slope)
        slopes.draw(gl)
      }
      gl.setRenderTarget(before)
    },
    dispose() { for (const thing of [heights, slopes, bubbles, foam, ...tiles.flatMap(({ height, slope }) => (height ? [height, slope] : [slope]))]) thing.dispose() },
  }
}
export type Ocean = ReturnType<typeof createOcean>

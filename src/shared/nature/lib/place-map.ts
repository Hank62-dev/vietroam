import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat } from 'three'
import { clamp } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import { bayUniforms } from '../shaders/common'
import { setPlace } from './place'

// A destination in two small pictures seen from above, so that its shape is written down only once and every shader can read it.

export interface Lamp { at: Vec3; color?: string; /** 1 is a street lamp. */ power?: number; reach?: number }

export interface PlaceSettings {
  /** The square the pictures cover. */
  middle: readonly [x: number, z: number]
  half: number
  /** Metres from the shore into the water; negative on land. */
  offShore: (x: number, z: number) => number
  /** Metres inside a river, where the sea is somewhere else and `offShore` only knows the sea. */
  river?: (x: number, z: number) => number
  /** 0 a lawn, 1 scrub and woods. */
  wild: (x: number, z: number) => number
  /** 1 where no daylight comes, up to the height of `ceiling`. */
  dark?: (x: number, z: number) => number
  ceiling?: number
  /** Whether waves run up on sand. */
  beach?: boolean
  /** Bare ground takes the colour of the mesh. Otherwise a place with a beach has the same sand everywhere. */
  painted?: boolean
  calm: number
  surf: number
  murk: number
  /** How deep the wind has combed the dry sand of the dunes, 0 to 1. */
  ripples?: number
  shallows: Vec3
  deep: Vec3
  haze: Vec3
  underWater: Vec3
  /** Light lost per metre of water, by colour. The sea loses red; a river with mud and algae loses blue as well. */
  swallows?: Vec3
}

const vec = (values: readonly number[]) => `vec3(${values.map((value) => value.toFixed(5)).join(', ')})`

/** Tells the shaders about the place. Has to run before the first picture; the pictures themselves follow with bakePlace(). */
export function describePlace({ middle: [x, z], half, offShore, river, beach = false, painted = !beach, ceiling = 0, calm, surf, murk, ripples = 0, shallows, deep, haze, underWater, swallows = beach ? undefined : [0.62, 0.2, 0.42] }: PlaceSettings) {
  setPlace({
    calm, offShore, swallows, painted,
    look: /* glsl */ `
  const vec3 HAZE = ${vec(haze)}, UNDER_WATER = ${vec(underWater)};
  uniform sampler2D uPlaceMap, uLampMap;
  vec2 placeUv(vec2 p) { return (p - vec2(${x.toFixed(1)}, ${z.toFixed(1)})) * ${(0.5 / half).toFixed(7)} + 0.5; }
  vec4 placeMap(vec2 p) { return textureLod(uPlaceMap, placeUv(p), 0.0); }
  float indoorsAt(vec3 at) { return at.y > ${ceiling.toFixed(1)} ? 0.0 : placeMap(at.xz).b; }
  /** What all lamps together throw on the ground, weaker the higher one gets above them. Those indoors also burn by day. */
  vec3 lampLight(vec3 at, vec3 normal) {
    vec2 uv = placeUv(at.xz);
    float inside = indoorsAt(at), on = max(smoothstep(0.15, 0.75, uNight), inside);
    if (on <= 0.0 || abs(uv.x - 0.5) > 0.5 || abs(uv.y - 0.5) > 0.5) return vec3(0.0);
    vec4 lamp = textureLod(uLampMap, uv, 0.0);
    return lamp.rgb * on * mix(0.55 + 0.45 * normal.y, 0.75, inside) * exp(-max(at.y - lamp.a - 3.0, 0.0) * 0.32);
  }
`,
    shore: /* glsl */ `
  const float SURF = ${surf.toFixed(3)}, MURK = ${murk.toFixed(3)}, RIPPLES = ${ripples.toFixed(3)};
  const vec3 SHALLOWS = ${vec(shallows)}, DEEP = ${vec(deep)};
  float offShore(vec2 p) { return placeMap(p).r; }
  float along(vec2 p) { return p.x + p.y * 0.6; }
  float riverInside(vec2 p) { return ${river ? 'placeMap(p).a' : '-99.0'}; }
  bool onBeachSide(vec3 at) { return ${beach}; }
  float wildAt(vec3 at) { return placeMap(at.xz).g; }
`,
  })
}

function picture(size: number, values: Float32Array) {
  const half = new Uint16Array(values.length)
  for (let i = 0; i < values.length; i++) half[i] = DataUtils.toHalfFloat(values[i]!)
  const texture = new DataTexture(half, size, size, RGBAFormat, HalfFloatType)
  texture.minFilter = texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

/** Draws both pictures. `ground` is the height on which lamps throw their light. */
export function bakePlace({ middle: [mx, mz], half, offShore, river, wild, dark }: PlaceSettings, ground: (x: number, z: number) => number, lamps: readonly Lamp[], size = 512) {
  const step = (half * 2) / size, map = new Float32Array(size * size * 4), light = new Float32Array(size * size * 4)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = mx - half + (i + 0.5) * step, z = mz - half + (j + 0.5) * step, k = (j * size + i) * 4
    map[k] = clamp(offShore(x, z), -200, 600); map[k + 1] = wild(x, z); map[k + 2] = dark?.(x, z) ?? 0; map[k + 3] = river ? clamp(river(x, z), -200, 600) : 0
  }
  const pixel = (value: number, from: number) => clamp(Math.round((value - from + half) / step - 0.5), 0, size - 1)
  for (const { at: [x, y, z], color = '#ffb266', power = 1, reach = 17 } of lamps) {
    const paint = [1, 3, 5].map((n) => (parseInt(color.slice(n, n + 2), 16) / 255) ** 2.2), high = Math.max(y - ground(x, z), 1.4)
    for (let j = pixel(z - reach, mz); j <= pixel(z + reach, mz); j++) for (let i = pixel(x - reach, mx); i <= pixel(x + reach, mx); i++) {
      const dx = mx - half + (i + 0.5) * step - x, dz = mz - half + (j + 0.5) * step - z, away = Math.hypot(dx, dz)
      if (away > reach) continue
      const k = (j * size + i) * 4, d2 = away * away + high * high, falls = (power * 26 * (0.3 + (0.7 * high) / Math.sqrt(d2)) * Math.min((reach - away) / (reach * 0.35), 1)) / (d2 + 2.5)
      for (let n = 0; n < 3; n++) light[k + n]! += paint[n]! * falls
    }
  }
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) light[(j * size + i) * 4 + 3] = Math.max(ground(mx - half + (i + 0.5) * step, mz - half + (j + 0.5) * step), 0)
  bayUniforms.uPlaceMap.value?.dispose()
  bayUniforms.uLampMap.value?.dispose()
  bayUniforms.uPlaceMap.value = picture(size, map)
  bayUniforms.uLampMap.value = picture(size, light)
}

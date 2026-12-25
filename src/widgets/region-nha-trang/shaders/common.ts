import { Color, Vector3, type Texture } from 'three'

/** Shared by every shader of the bay, so that sky, water and haze always agree. */
export const bayUniforms = {
  uTime: { value: 0 },
  /** Towards the light that throws shadows: the sun, and at night the moon. */
  uSun: { value: new Vector3(-0.42, 0.36, -0.83).normalize() },
  /** Towards the sun itself, which may be below the horizon. */
  uTrueSun: { value: new Vector3(-0.42, 0.36, -0.83).normalize() },
  uSunColor: { value: new Color('#ffe2ad') },
  /** What a white wall in the shade looks like. `uSunColor` is what the sun adds when it shines straight at it. */
  uAmbient: { value: new Color('#9db4c8') },
  uDay: { value: 1 },
  uNight: { value: 0 },
  /** How far the eye opens: the sky is painted in real proportions, and at noon it is far too bright to look at. */
  uEye: { value: 0.17 },
  uSky: { value: null as Texture | null },
  uSkyBefore: { value: null as Texture | null },
  uSkyBlend: { value: 1 },
  // The sea: see lib/ocean.ts
  uWaves: { value: [] as Texture[] },
  uSlopes: { value: [] as Texture[] },
  /** Nets of bubbles in red, nets of light in green. */
  uFoam: { value: null as Texture | null },
  // Real surfaces: see lib/surfaces.ts
  uColours: { value: null as Texture | null },
  uReliefs: { value: null as Texture | null },
}

export const noiseGlsl = /* glsl */ `
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float sum = 0.0, weight = 0.5;
    for (int i = 0; i < 4; i++) { sum += noise(p) * weight; p = p * 2.03 + 17.1; weight *= 0.5; }
    return sum;
  }
`

/** The picture of the sky holds more rows near the horizon, where most of what one sees is. */
export const skyMapGlsl = /* glsl */ `
  vec2 skyUv(vec3 dir) { return vec2(atan(dir.x, -dir.z) / 6.2831853 + 0.5, sqrt(clamp(dir.y, 0.0, 1.0)) * 0.998 + 0.001); }
  vec3 skyDirection(vec2 uv) {
    float y = uv.y * uv.y, flat_ = sqrt(max(1.0 - y * y, 0.0)), turn = (uv.x - 0.5) * 6.2831853;
    return vec3(sin(turn) * flat_, y, -cos(turn) * flat_);
  }
`

export const commonGlsl = /* glsl */ `
  uniform float uTime, uDay, uNight, uSkyBlend, uEye;
  uniform vec3 uSun, uSunColor, uAmbient;
  uniform sampler2D uSky, uSkyBefore;
  ${noiseGlsl}
  ${skyMapGlsl}
  vec3 skyColor(vec3 dir) {
    vec2 uv = skyUv(dir);
    return mix(textureLod(uSkyBefore, uv, 0.0).rgb, textureLod(uSky, uv, 0.0).rgb, uSkyBlend) * uEye;
  }
  /** Air between the eye and a thing: the colour of the sky low down in that direction. */
  vec3 throughAir(vec3 color, vec3 toThing, float away) {
    vec3 dir = normalize(vec3(toThing.x, max(toThing.y, 0.0) + 0.035 * length(toThing.xz), toThing.z));
    vec3 clear = exp(-away * vec3(0.00026, 0.00031, 0.00042));
    return color * clear + skyColor(dir) * (1.0 - clear);
  }
`

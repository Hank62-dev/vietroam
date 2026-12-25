import { Color, Vector3, type Texture } from 'three'
import { LAMP_ROW, TOWN } from '../lib/terrain'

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
  /** Light of the two nearest street lamps on a surface. Real lights for all of them would be far too slow. */
  vec3 lampLight(vec3 at, vec3 normal) {
    if (uNight <= 0.0 || abs(at.z - ${LAMP_ROW.z.toFixed(1)}) > 18.0) return vec3(0.0);
    float sum = 0.0, first = floor((at.x - ${LAMP_ROW.from.toFixed(1)}) / ${LAMP_ROW.step.toFixed(1)});
    for (float i = 0.0; i < 2.0; i++) {
      vec3 to = vec3(${LAMP_ROW.from.toFixed(1)} + ${LAMP_ROW.step.toFixed(1)} * clamp(first + i, 0.0, ${LAMP_ROW.count - 1}.0), ${(TOWN + LAMP_ROW.high).toFixed(2)}, ${LAMP_ROW.z.toFixed(1)}) - at;
      float d2 = dot(to, to);
      sum += max(dot(normal, to) * inversesqrt(d2) * 0.85 + 0.15, 0.0) * smoothstep(320.0, 90.0, d2) / (d2 + 1.5);
    }
    return vec3(1.0, 0.68, 0.36) * sum * 19.0 * smoothstep(0.15, 0.75, uNight);
  }
  /** Air between the eye and a thing: the colour of the sky low down in that direction. */
  vec3 throughAir(vec3 color, vec3 toThing, float away) {
    vec3 dir = normalize(vec3(toThing.x, max(toThing.y, 0.0) + 0.035 * length(toThing.xz), toThing.z));
    vec3 clear = exp(-away * vec3(0.00026, 0.00031, 0.00042));
    return color * clear + skyColor(dir) * (1.0 - clear);
  }
`

/** For three's own materials: street lamps, and the air between the eye and the thing. Needs `vAir`, its place in the world. */
export const outdoorsGlsl = /* glsl */ `
  outgoingLight += diffuseColor.rgb * lampLight(vAir, normalize((vec4(normal, 0.0) * viewMatrix).xyz));
  outgoingLight = throughAir(outgoingLight, vAir - cameraPosition, distance(vAir, cameraPosition));
  #include <opaque_fragment>
`

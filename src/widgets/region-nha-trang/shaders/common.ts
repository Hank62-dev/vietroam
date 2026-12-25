import { Color, Vector3, type Texture } from 'three'
import { LAMP_ROW, SHOP_LIGHT, TOWN } from '../lib/terrain'

/** Lamps that the water mirrors at the same time. */
export const GLINTS = 7

/** Shared by every shader of the bay, so that sky, water and haze always agree. */
export const bayUniforms = {
  uTime: { value: 0 },
  uGlintAt: { value: Array.from({ length: GLINTS }, () => new Vector3(0, 5, 9999)) },
  uGlint: { value: Array.from({ length: GLINTS }, () => new Vector3()) },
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
  /** Light of the nearest street lamps on both sides of the road, and what falls out of the shops. Real lights for all of them would be far too slow. */
  vec3 lampLight(vec3 at, vec3 normal) {
    if (uNight <= 0.0 || at.z < ${(LAMP_ROW.z - 22).toFixed(1)} || at.z > ${(SHOP_LIGHT.z + 1).toFixed(1)}) return vec3(0.0);
    float sum = 0.0;
    for (float row = 0.0; row < 2.0; row++) {
      float from = ${LAMP_ROW.from.toFixed(1)} + row * ${LAMP_ROW.shift.toFixed(1)}, first = floor((at.x - from) / ${LAMP_ROW.step.toFixed(1)});
      for (float i = 0.0; i < 2.0; i++) {
        vec3 to = vec3(from + ${LAMP_ROW.step.toFixed(1)} * clamp(first + i, 0.0, ${LAMP_ROW.count - 1}.0), ${(TOWN + LAMP_ROW.high).toFixed(2)}, row < 0.5 ? ${LAMP_ROW.z.toFixed(1)} : ${LAMP_ROW.across.toFixed(1)}) - at;
        if (row > 0.5 && abs(to.x + at.x + 210.0) < 43.0) continue;
        float d2 = dot(to, to);
        sum += max(dot(normal, to) * inversesqrt(d2) * 0.82 + 0.18, 0.0) * smoothstep(420.0, 120.0, d2) / (d2 + 2.5);
      }
    }
    vec3 light = vec3(1.0, 0.70, 0.40) * sum * 30.0;
    float away = ${SHOP_LIGHT.z.toFixed(1)} - at.z;
    if (away < 17.0 && at.x > ${SHOP_LIGHT.from.toFixed(1)} && at.x < ${SHOP_LIGHT.to.toFixed(1)}) light += mix(vec3(1.0, 0.68, 0.38), vec3(0.75, 0.85, 1.0), step(0.62, hash(vec2(floor((at.x - ${SHOP_LIGHT.from.toFixed(1)}) / 21.0), 3.0)))) * 0.85 * exp(-max(away, 0.0) * 0.16) * (0.45 + 0.55 * max(normal.y, normal.z)) * smoothstep(9.0, 3.0, at.y);
    return light * smoothstep(0.15, 0.75, uNight);
  }
  /** The sea between a diver and a thing: red goes first, and what is left is the green blue of the bay, darker further down. */
  vec3 seaBlue(float height) { return vec3(0.006, 0.105, 0.135) * (uSunColor * max(uSun.y, 0.0) + uAmbient) * exp(min(height, 0.0) * vec3(0.30, 0.10, 0.07)); }
  /** The surface from below: the whole sky fits into a bright round window overhead, and around it the deep is mirrored. */
  vec3 fromBelow(vec3 dir) {
    vec3 deep = seaBlue(cameraPosition.y);
    float away = -cameraPosition.y / max(dir.y, 0.02); vec2 p = cameraPosition.xz + dir.xz * away;
    vec2 slope = vec2(noise(p * 0.9 + uTime * 0.7) + 0.5 * noise(p * 2.7 - uTime), noise(p.yx * 0.9 - uTime * 0.6 + 20.0) + 0.5 * noise(p.yx * 2.7 + uTime + 9.0)) - 0.75;
    vec3 bent = normalize(dir + vec3(slope.x, 0.0, slope.y) * 0.34), above = skyColor(normalize(vec3(bent.x, bent.y * 0.8 + 0.05, bent.z))) * 0.9 + uSunColor * 0.9 * pow(max(dot(bent, normalize(uSun + vec3(0.0, 0.7, 0.0))), 0.0), 60.0);
    vec3 clear = exp(-away * vec3(0.24, 0.085, 0.070)), color = mix(deep * (1.5 + 1.6 * (slope.x + slope.y)), above, smoothstep(0.60, 0.74, bent.y));
    return max(mix(deep, color, clear * step(0.02, dir.y)), 0.0);
  }
  vec3 throughWater(vec3 color, vec3 toThing, float away) {
    vec3 clear = exp(-away * vec3(0.24, 0.085, 0.070)), seen = color * clear + seaBlue(cameraPosition.y + toThing.y * 0.4) * (1.0 - clear);
    // What stands above the water cannot be seen from here.
    if (cameraPosition.y + toThing.y > 0.25) seen = fromBelow(toThing / away);
    return seen;
  }
  /** Air between the eye and a thing: the colour of the sky low down in that direction. */
  vec3 throughAir(vec3 color, vec3 toThing, float away) {
    vec3 seen;
    if (cameraPosition.y < -0.1) seen = throughWater(color, toThing, away);
    else {
      vec3 dir = normalize(vec3(toThing.x, max(toThing.y, 0.0) + 0.035 * length(toThing.xz), toThing.z)), clear = exp(-away * vec3(0.00026, 0.00031, 0.00042));
      seen = color * clear + skyColor(dir) * (1.0 - clear);
    }
    return seen;
  }
`

/** For three's own materials: street lamps, and the air between the eye and the thing. Needs `vAir`, its place in the world. */
export const outdoorsGlsl = /* glsl */ `
  outgoingLight += diffuseColor.rgb * lampLight(vAir, normalize((vec4(normal, 0.0) * viewMatrix).xyz));
  outgoingLight = throughAir(outgoingLight, vAir - cameraPosition, distance(vAir, cameraPosition));
  #include <opaque_fragment>
`

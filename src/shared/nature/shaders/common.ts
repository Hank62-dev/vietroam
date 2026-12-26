import { Color, Vector3, Vector4, type Texture } from 'three'

/** Lamps that the water mirrors at the same time. */
export const GLINTS = 7

/** How far down the map of roofs looks, in metres. See lib/roof-map.ts. */
export const ROOF_DEPTH = 90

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
  /** Mist lying in a valley: light lost per metre at height 0. It thins out within some 12 m of height. */
  uMist: { value: 0 },
  /** How hard it rains, and how wet everything is. */
  uRain: { value: 0 },
  uWet: { value: 0 },
  /** Depths seen from above; the middle, the height it looks from, and half its width in metres. */
  uRoofs: { value: null as Texture | null },
  uRoofAt: { value: new Vector4() },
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
  // The map of a destination: see lib/place-map.ts
  uPlaceMap: { value: null as Texture | null },
  uLampMap: { value: null as Texture | null },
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

/** What rain does to the ground. `wet` darkens it, makes it shine, and leaves puddles in the hollows of level places. */
export const wetGlsl = /* glsl */ `
  uniform float uRain, uWet; uniform sampler2D uRoofs; uniform vec4 uRoofAt;
  /** Height of the highest thing at a place, or far below where the map has nothing. */
  float roofHeight(vec2 p) {
    vec2 off = vec2(p.x - uRoofAt.x, uRoofAt.z - p.y);
    if (uRoofAt.w <= 0.0 || max(abs(off.x), abs(off.y)) > uRoofAt.w * 0.98) return -99.0;
    return uRoofAt.y - textureLod(uRoofs, off / (2.0 * uRoofAt.w) + 0.5, 0.0).r * ${ROOF_DEPTH.toFixed(1)};
  }
`
export const soakGlsl = (/** GLSL: how readily water stands there, 0 to 1. */ stands = '1.0') => /* glsl */ `
  if (uWet > 0.0) {
    vec3 flat_ = normalize(cross(dFdx(vAir), dFdy(vAir)));
    float level = abs(flat_.y), under = min(min(roofHeight(vAir.xz), roofHeight(vAir.xz + vec2(0.3, 0.2))), roofHeight(vAir.xz - vec2(0.2, 0.3))) - vAir.y, /* a wire keeps nothing dry */ soaked = uWet * smoothstep(0.55, 0.12, under) * smoothstep(-0.1, 0.6, level);
    if (soaked > 0.0) {
      float hollow = noise(vAir.xz * 0.42 + 3.0) * 0.65 + noise(vAir.xz * 1.7) * 0.35, near = distance(vAir, cameraPosition);
      float puddle = smoothstep(0.985, 0.998, level) * smoothstep(0.0, 0.16, hollow - 1.0 + 0.46 * soaked) * (${stands});
      vec2 slope = vec2(0.0);
      if (uRain > 0.0 && puddle > 0.0 && near < 25.0) for (int i = 0; i < 2; i++) {
        // Rings that run outwards from where drops fall in
        vec2 p = vAir.xz / 0.36 + float(i) * 7.7, cell = floor(p); float age = uTime * 1.4 + hash(cell) * 9.0, life = fract(age);
        vec2 off = fract(p) - 0.5 - 0.36 * (vec2(hash(cell + floor(age)), hash(cell - floor(age) + 5.0)) - 0.5); float far_ = length(off), wave_ = (far_ - life * 0.42) / 0.05;
        slope += off / max(far_, 0.01) * exp(-wave_ * wave_) * (1.0 - life) * 0.16 * smoothstep(16.0, 5.0, near) * uRain;
      }
      diffuseColor.rgb *= mix(1.0, 0.58, soaked) * mix(1.0, 0.5, puddle);
      roughnessFactor = mix(mix(roughnessFactor, min(roughnessFactor, 0.4), soaked), 0.09, puddle);
      normal = normalize(mix(normal, (viewMatrix * vec4(slope.x, 1.0, slope.y, 0.0)).xyz, puddle));
    }
  }
`

export const commonGlsl = /* glsl */ `
  uniform float uTime, uDay, uNight, uSkyBlend, uEye, uMist;
  uniform vec3 uSun, uSunColor, uAmbient;
  uniform sampler2D uSky, uSkyBefore;
  ${noiseGlsl}
  ${skyMapGlsl}
  ${wetGlsl}
  vec3 skyColor(vec3 dir) {
    vec2 uv = skyUv(dir);
    vec3 clear = mix(textureLod(uSkyBefore, uv, 0.0).rgb, textureLod(uSky, uv, 0.0).rgb, uSkyBlend) * uEye;
    if (uRain <= 0.0) return clear;
    // A low grey ceiling that drifts, paler towards the horizon
    vec2 p = dir.xz / (max(dir.y, 0.0) + 0.22); float heavy = noise(p * 1.3 + uTime * 0.02) * 0.6 + noise(p * 3.1 - uTime * 0.03) * 0.4;
    return mix(clear, uAmbient * mix(1.02, 0.42 + 0.62 * heavy, smoothstep(0.0, 0.35, dir.y)), uRain * 0.95);
  }
  #include <place>
  /** The sea between a diver and a thing: red goes first, and what is left is the green blue of the bay, darker further down. */
  vec3 seaBlue(float height) { return UNDER_WATER * (uSunColor * max(uSun.y, 0.0) + uAmbient) * exp(min(height, 0.0) * vec3(0.30, 0.10, 0.07)); }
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
      vec3 dir = normalize(vec3(toThing.x, max(toThing.y, 0.0) * 0.3 + 0.035 * length(toThing.xz), toThing.z)), clear = exp(-away * HAZE);
      seen = color * clear + skyColor(dir) * (1.0 - clear);
      if (uMist > 0.0) {
        // Summed up along the way, thicker further down, in banks that drift
        float rise = toThing.y / 12.0, thick = uMist * exp(-max(cameraPosition.y, 0.0) / 12.0) * away * (abs(rise) < 0.01 ? 1.0 : (1.0 - exp(-rise)) / rise);
        vec2 bank = (cameraPosition.xz + toThing.xz) * 0.011 + uTime * vec2(0.012, 0.004);
        thick *= 0.35 + 1.3 * smoothstep(0.25, 0.75, noise(bank) * 0.65 + noise(bank * 2.7) * 0.35);
        seen = mix(uAmbient * 0.55 + uSunColor * max(uSun.y, 0.0) * 0.4, seen, exp(-thick));
      }
    }
    return seen;
  }
`

/** For three's own materials: the dark of a cave, street lamps, and the air between the eye and the thing. Needs `vAir`, its place in the world. */
export const outdoorsGlsl = /* glsl */ `
  outgoingLight *= 1.0 - 0.94 * indoorsAt(vAir);
  outgoingLight += diffuseColor.rgb * lampLight(vAir, normalize((vec4(normal, 0.0) * viewMatrix).xyz));
  outgoingLight = throughAir(outgoingLight, vAir - cameraPosition, distance(vAir, cameraPosition));
  #include <opaque_fragment>
`

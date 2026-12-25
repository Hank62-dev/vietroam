import { Color, Vector3 } from 'three'

/** Shared by every shader of the bay, so that sky, water and haze always agree. */
export const bayUniforms = {
  uTime: { value: 0 },
  uSun: { value: new Vector3(-0.42, 0.36, -0.83).normalize() },
  uZenith: { value: new Color('#1f6fc0') },
  uHorizon: { value: new Color('#cfe3ea') },
  uSunColor: { value: new Color('#ffe2ad') },
  uCloud: { value: new Color('#fff9f2') },
  uShade: { value: new Color('#cdd6dd') },
  uDay: { value: 1 },
  uNight: { value: 0 },
}

export const commonGlsl = /* glsl */ `
  uniform float uTime, uDay, uNight;
  uniform vec3 uSun, uZenith, uHorizon, uSunColor, uCloud, uShade;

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
  vec3 skyColor(vec3 dir) {
    float up = max(dir.y, 0.0), toSun = max(dot(dir, uSun), 0.0);
    vec3 color = mix(uHorizon, uZenith, 1.0 - exp(-up * 4.2));
    return color + uSunColor * (0.22 * pow(toSun, 6.0) + 0.35 * pow(toSun, 90.0));
  }
`

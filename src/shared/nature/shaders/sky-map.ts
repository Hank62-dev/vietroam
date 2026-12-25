import { AIR } from '../lib/atmosphere'
import { noiseGlsl, skyMapGlsl } from './common'

const vec3 = (values: readonly number[]) => `vec3(${values.map((value) => value.toExponential()).join(', ')})`

/** Paints the whole sky once, the way air, haze and clouds scatter light. Slow, so it is done a few rows at a time. */
export const SKY_MAP = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uTrueSun, uMoon;
  uniform float uClock, uNight;
  ${noiseGlsl}
  ${skyMapGlsl}

  const float EARTH = 6360e3, TOP = 6420e3;
  const vec3 RAYLEIGH = ${vec3(AIR.rayleigh)}, OZONE = ${vec3(AIR.ozone)};
  const float HAZE = ${AIR.haze.toExponential()};

  /** Distance to the far side of a sphere around the middle of the Earth. */
  float leave(vec3 from, vec3 dir, float radius) { float b = dot(from, dir), c = dot(from, from) - radius * radius, d = b * b - c; return d < 0.0 ? -1.0 : -b + sqrt(d); }
  bool ground(vec3 from, vec3 dir) { float b = dot(from, dir), c = dot(from, from) - EARTH * EARTH, d = b * b - c; return d > 0.0 && -b - sqrt(d) > 0.0; }
  /** Rayleigh, haze and ozone at a height. */
  vec3 density(float h) { return vec3(exp(-h / ${AIR.rayleighHeight.toFixed(1)}), exp(-h / ${AIR.hazeHeight.toFixed(1)}), max(0.0, 1.0 - abs(h - 25e3) / 15e3)); }
  vec3 lost(vec3 depth) { return RAYLEIGH * depth.x + HAZE * 1.11 * depth.y + OZONE * depth.z; }
  vec3 depthTo(vec3 from, vec3 dir) {
    float span = leave(from, dir, TOP) / 8.0; vec3 sum = vec3(0.0);
    for (int i = 0; i < 8; i++) sum += density(length(from + dir * span * (float(i) + 0.5)) - EARTH) * span;
    return sum;
  }
  vec3 sunAt(vec3 from) { return ground(from, uTrueSun) ? vec3(0.0) : exp(-lost(depthTo(from, uTrueSun))); }

  vec3 air(vec3 dir, float until, out vec3 left) {
    vec3 eye = vec3(0.0, EARTH + 30.0, 0.0), depth = vec3(0.0), sum = vec3(0.0), many = vec3(0.0);
    float span = min(leave(eye, dir, TOP), until), mu = dot(dir, uTrueSun), before = 0.0;
    float ray = 0.0596831 * (1.0 + mu * mu), g = 0.78, gg = g * g;
    float mie = 0.1193662 * (1.0 - gg) * (1.0 + mu * mu) / ((2.0 + gg) * pow(1.0 + gg - 2.0 * g * mu, 1.5));
    for (int i = 0; i < 28; i++) {
      float next = span * pow((float(i) + 1.0) / 28.0, 2.0), step_ = next - before;
      vec3 at = eye + dir * (before + step_ * 0.5), here = density(length(at) - EARTH) * step_;
      before = next;
      vec3 through = exp(-lost(depth + here * 0.5)), sun = sunAt(at);
      sum += through * sun * (RAYLEIGH * here.x * ray + HAZE * here.y * mie);
      // Light that has been scattered more than once comes from all sides, and still reaches the air when the sun has just set.
      float up = clamp(dot(normalize(at), uTrueSun) * 2.2 + 0.32, 0.0, 1.0);
      many += through * (RAYLEIGH * here.x + HAZE * here.y) * up * up * vec3(0.020, 0.026, 0.036);
      depth += here;
    }
    left = exp(-lost(depth));
    return (sum + many) * 20.0;
  }

  float noise3(vec3 p) { float i = floor(p.y), f = p.y - i, u = f * f * (3.0 - 2.0 * f); return mix(noise(p.xz + i * 37.0), noise(p.xz + (i + 1.0) * 37.0), u); }
  const float BASE = 1300.0, CEILING = 2500.0;
  /** Fair weather clouds: flat below, piled up above. */
  float cloud(vec3 p, bool fine) {
    float h = (p.y - BASE) / (CEILING - BASE);
    vec3 q = p * 0.00042 + vec3(uClock * 0.0011, 0.0, uClock * 0.0004);
    float where_ = noise(q.xz * 0.34 + 4.0), cover = mix(0.74, 0.50, smoothstep(0.35, 0.8, where_));
    float shape = noise3(q) * 0.62 + noise3(q * 2.7 + 5.0) * 0.27 + noise3(q * 6.1) * 0.13;
    float d = shape - cover - 0.30 * h * h - 0.5 * smoothstep(0.12, 0.0, h);
    if (fine && d > -0.08) d -= (0.5 - noise3(q * 17.0) * 0.6 - noise3(q * 41.0) * 0.4) * 0.16;
    return clamp(d * 5.0, 0.0, 1.0);
  }
  float phase(float mu, float g) { return 0.0795775 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5); }

  void main() {
    vec3 dir = skyDirection(vUv), left;
    vec3 color = air(dir, 1e9, left);
    // Moonlight and the glow of a town at night
    vec3 night = mix(vec3(0.026, 0.043, 0.085), vec3(0.008, 0.017, 0.044), sqrt(dir.y)) + vec3(0.060, 0.034, 0.017) * pow(1.0 - dir.y, 7.0) * (0.25 + 0.75 * smoothstep(-0.3, 0.9, dir.z));
    color += uNight * (night + vec3(0.05, 0.065, 0.09) * pow(max(dot(dir, uMoon), 0.0), 24.0));

    if (dir.y > 0.012) {
      float from = BASE / dir.y, to = min(CEILING / dir.y, from + 9000.0), mu = dot(dir, uTrueSun);
      float span = (to - from) / 40.0, clear = 1.0, first = -1.0, jitter = hash(gl_FragCoord.xy);
      vec3 lightAt = sunAt(vec3(0.0, EARTH + 1800.0, 0.0)) * 20.0, sum = vec3(0.0);
      vec3 unused, above = air(vec3(0.0, 1.0, 0.0), 1e9, unused) * 0.9 + air(normalize(vec3(uTrueSun.x, 0.22, uTrueSun.z)), 1e9, unused) * 0.35 + uNight * vec3(0.030, 0.034, 0.055);
      for (int i = 0; i < 40 && clear > 0.02; i++) {
        vec3 p = dir * (from + span * (float(i) + jitter));
        float d = cloud(p, true);
        if (d <= 0.0) continue;
        if (first < 0.0) first = length(p);
        float inside = 0.0;
        for (int j = 1; j <= 5; j++) inside += cloud(p + uTrueSun * float(j * j) * 26.0, false) * float(2 * j - 1) * 26.0;
        float h = (p.y - BASE) / (CEILING - BASE), thick = inside * 0.011;
        // Light goes straight through thin edges and wanders through thick parts.
        float lit = exp(-thick) * mix(phase(mu, 0.72), phase(mu, -0.18), 0.45) + (0.62 * exp(-thick * 0.2) + 0.34 * exp(-thick * 0.045)) * 0.0795775;
        lit *= 1.0 - exp(-d * 6.0) * 0.4;
        vec3 here = lightAt * lit * 1.15 + above * mix(0.62, 1.1, h);
        float through = exp(-d * span * 0.0085);
        sum += here * (1.0 - through) * clear;
        clear *= through;
      }
      if (first > 0.0) {
        vec3 veil, between = air(dir, first, veil);
        // Clouds at the horizon sink into the haze.
        float far = smoothstep(0.012, 0.1, dir.y);
        color = mix(color, color * clear + (sum * veil + between * (1.0 - clear)), far);
        left *= mix(1.0, clear, far);
      }
    }
    gl_FragColor = vec4(color, dot(left, vec3(0.3333)));
  }
`

import { noiseGlsl } from './common'

const wavesGlsl = /* glsl */ `
  varying vec2 vUv;
  uniform vec4 uWave[WAVES];
  uniform float uSize, uTime;
  const float TURN = 6.2831853;
`
/** Each point of the water moves in a circle, which makes crests narrow and troughs wide. */
export const HEIGHTS = /* glsl */ `
  ${wavesGlsl}
  void main() {
    vec3 moved = vec3(0.0);
    for (int i = 0; i < WAVES; i++) {
      vec4 w = uWave[i];
      float turns = length(w.xy), k = turns * TURN / uSize, phase = dot(w.xy, vUv) * TURN - sqrt(9.81 * k) * uTime + w.w;
      moved += w.z * vec3(-w.x / turns * sin(phase), cos(phase), -w.y / turns * sin(phase));
    }
    gl_FragColor = vec4(moved, 1.0);
  }
`
/** Slopes in red and green, their squares in blue for the shine of waves too small to see, and how far the crest folds over in alpha. */
export const SLOPES = /* glsl */ `
  ${wavesGlsl}
  void main() {
    vec2 slope = vec2(0.0); vec3 fold = vec3(0.0);
    for (int i = 0; i < WAVES; i++) {
      vec4 w = uWave[i];
      float turns = length(w.xy), k = turns * TURN / uSize, phase = dot(w.xy, vUv) * TURN - sqrt(9.81 * k) * uTime + w.w, c = cos(phase);
      vec2 way = w.xy / turns;
      slope -= way * k * w.z * sin(phase);
      fold += k * w.z * c * vec3(way.x * way.x, way.y * way.y, way.x * way.y);
    }
    gl_FragColor = vec4(slope, dot(slope, slope), 1.0 - ((1.0 - fold.x) * (1.0 - fold.y) - fold.z * fold.z));
  }
`
/** Distances between scattered points make both the net that bubbles leave behind (red) and the net of light on the sea bed (green). */
export const BUBBLES = /* glsl */ `
  varying vec2 vUv;
  ${noiseGlsl}
  vec2 nearest(vec2 p, float cells) {
    vec2 i = floor(p), f = fract(p), best = vec2(8.0);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 cell = vec2(float(x), float(y)), id = mod(i + cell, cells);
      float away = length(cell + vec2(hash(id + cells), hash(id + 41.7 + cells)) - f);
      best = away < best.x ? vec2(away, best.x) : vec2(best.x, min(best.y, away));
    }
    return best;
  }
  float tiling(vec2 p, float cells) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), a = mod(i, cells), b = mod(i + 1.0, cells);
    return mix(mix(hash(a), hash(vec2(b.x, a.y)), u.x), mix(hash(vec2(a.x, b.y)), hash(b), u.x), u.y);
  }
  void main() {
    vec2 bend = vec2(sin(vUv.y * 12.566 + 1.0), sin(vUv.x * 12.566)) * 0.018 + vec2(sin(vUv.y * 31.416), sin(vUv.x * 31.416 + 2.0)) * 0.008;
    vec2 a = nearest((vUv + bend) * 7.0, 7.0), b = nearest((vUv + bend * 1.4) * 17.0, 17.0), c = nearest(vUv * 43.0, 43.0), d = nearest(vUv * 5.0 + bend * 9.0, 5.0);
    float net = max(1.0 - smoothstep(0.0, 0.30, a.y - a.x), 0.85 * (1.0 - smoothstep(0.0, 0.34, b.y - b.x)));
    float grain = 1.0 - smoothstep(0.05, 0.6, c.x);
    float light = pow(1.0 - smoothstep(0.0, 0.42, d.y - d.x), 2.2);
    // Soft patches in two sizes, ready-made for ground and foam: working them out for every pixel would cost far more.
    float soft_ = 0.0, weight = 0.5, cells = 8.0;
    for (int i = 0; i < 5; i++) { soft_ += tiling(vUv * cells, cells) * weight; cells *= 2.0; weight *= 0.5; }
    gl_FragColor = vec4(clamp(net * (0.62 + 0.38 * grain) + 0.14 * grain, 0.0, 1.0), light, soft_, tiling(vUv * 64.0 + 0.5, 64.0));
  }
`

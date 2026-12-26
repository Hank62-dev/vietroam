import { postGlsl } from '@/shared/lib/post'

const linesGlsl = /* glsl */ `
  // Outlines come from jumps in depth and in brightness. The hand is not steady, so the place looked at wavers.
  float outline(vec2 uv, float seed) {
    uv += (vec2(noise(uv * 9.0 + seed), noise(uv * 9.0 + seed + 40.0)) - 0.5) * 0.007;
    vec2 e = 1.1 / uSize;
    float here = log(distanceAt(uv)), bend = 0.0, step_ = 0.0, mid = luma(shown(uv));
    for (int i = 0; i < 4; i++) {
      vec2 d = i == 0 ? vec2(e.x, 0) : i == 1 ? vec2(0, e.y) : i == 2 ? e : vec2(e.x, -e.y);
      bend = max(bend, abs(log(distanceAt(uv + d)) + log(distanceAt(uv - d)) - 2.0 * here));
      step_ = max(step_, abs(luma(shown(uv + d)) - luma(shown(uv - d))));
    }
    return max(smoothstep(0.05, 0.3, bend), smoothstep(0.09, 0.3, step_) * 0.8);
  }
  /** How much of the page is worked on: the drawing thins out towards the edges. */
  float worked(float margin) {
    vec2 rim = min(vUv, 1.0 - vUv) * vec2(1.5, 1.0);
    return smoothstep(0.0, margin, min(rim.x, rim.y) - 0.03 + (fbm(vUv * 7.0) - 0.5) * 0.09);
  }
  vec3 paper() { return vec3(0.965, 0.935, 0.865) - 0.035 * noise(vUv * uSize * 0.5) - 0.03 * fbm(vUv * 5.0); }
`

export const PENCIL = /* glsl */ `
  ${postGlsl}
  ${linesGlsl}
  uniform float uBlank;
  float strokes(float along, float across, float width) {
    float wave = across + (noise(vec2(along * 5.0, across * 0.25)) - 0.5) * 1.1;
    return smoothstep(width, width * 0.35, abs(fract(wave) - 0.5) * 2.0) * (0.55 + 0.45 * noise(vec2(along * 14.0, floor(wave) * 3.1)));
  }
  void main() {
    float dark = 1.0 - luma(shown(vUv + (fbm(vUv * 6.0) - 0.5) * 0.01));
    vec2 p = vec2(vUv.x * 1.5, vUv.y);
    float hatch = strokes(p.x + p.y, (p.x - p.y) * 78.0, 0.62) * smoothstep(0.36, 0.62, dark);
    hatch = max(hatch, strokes(p.x - p.y, (p.x * 0.6 + p.y) * 84.0, 0.55) * smoothstep(0.58, 0.82, dark));
    float line = max(outline(vUv, 0.0), outline(vUv, 90.0) * 0.6);
    float grain = 0.7 + 0.3 * noise(vUv * uSize * 0.8);
    float graphite = clamp(line * 0.92 + hatch * 0.42, 0.0, 1.0) * grain * worked(0.12);
    // Where he stopped, single lines still run on a little.
    graphite *= smoothstep(-0.02, 0.05, vUv.x - uBlank + (fbm(vUv * vec2(3.0, 22.0)) - 0.5) * 0.3);
    gl_FragColor = vec4(mix(paper(), vec3(0.2, 0.2, 0.23), graphite), 1.0);
  }
`

export const WATERCOLOUR = /* glsl */ `
  ${postGlsl}
  ${linesGlsl}
  // Kuwahara filter: every spot takes the colour of its calmest neighbourhood, which gives flat washes with crisp borders.
  vec3 wash(vec2 uv) {
    vec3 best = vec3(0.0); float calm = 1e9;
    for (int k = 0; k < 4; k++) {
      vec2 way = vec2(k < 2 ? -1.0 : 1.0, (k == 0 || k == 2) ? -1.0 : 1.0);
      vec3 sum = vec3(0.0), squares = vec3(0.0);
      for (int i = 0; i <= 4; i++) for (int j = 0; j <= 4; j++) {
        vec3 c = shown(uv + way * vec2(float(i), float(j)) * 1.3 / uSize);
        sum += c; squares += c * c;
      }
      sum /= 25.0; squares = abs(squares / 25.0 - sum * sum);
      float spread = squares.r + squares.g + squares.b;
      if (spread < calm) { calm = spread; best = sum; }
    }
    return best;
  }
  void main() {
    vec2 uv = vUv + (vec2(fbm(vUv * 11.0), fbm(vUv * 11.0 + 30.0)) - 0.5) * 0.012;
    vec3 color = wash(uv);
    color = mix(vec3(luma(color)), color, 1.32);
    // Pigment pools in some places and thins out in others, and gathers where one wash meets the next.
    color = mix(color, vec3(1.0), 0.16 + 0.3 * (fbm(vUv * 4.0 + 7.0) - 0.35));
    vec2 e = 2.5 / uSize;
    float edge = length(shown(uv + e) - shown(uv - e)) + length(shown(uv + vec2(e.x, -e.y)) - shown(uv + vec2(-e.x, e.y)));
    color *= 1.0 - 0.22 * smoothstep(0.12, 0.6, edge);
    color *= 0.955 + 0.09 * noise(vUv * uSize * 0.55);
    float painted = worked(0.05), rim = painted * (1.0 - painted) * 4.0;
    vec3 page = paper();
    page = mix(page, page * clamp(color, 0.0, 1.0) * (1.0 - 0.12 * rim), painted);
    float line = outline(vUv, 0.0) * worked(0.12);
    gl_FragColor = vec4(mix(page, vec3(0.2, 0.2, 0.23), line * 0.42), 1.0);
  }
`

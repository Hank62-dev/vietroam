import { SCREEN } from '@/shared/lib/post'

/** The last step to the screen while some of the world is still a drawing: pencil lines under a thin wash of its colours. */
export const SKETCHED = /* glsl */ `
  ${SCREEN.replace('void main() {', 'vec4 screen() {').replace('gl_FragColor =', 'return')}
  uniform sampler2D tCover;
  uniform vec4 uEdge;
  uniform mat4 uUnproject;                                         // from the screen to the world
  uniform vec3 uEye;
  uniform float uInk, uDay;

  float grown(vec2 p) { return textureLod(tCover, clamp((p - uEdge.xy) * uEdge.zw, 0.004, 0.996), 0.0).r; }
  float tone(vec2 uv) { vec3 c = at(tColor, uv).rgb; float l = luma(c) * mix(3.2, 1.15, uDay); return pow(l / (l + 0.62), 0.8); }
  float dash(float along, float across, float width) {
    float wave = across + (noise(vec2(along * 0.06, across * 0.2)) - 0.5) * 0.8;
    return smoothstep(width, width * 0.35, abs(fract(wave) - 0.5) * 2.0) * (0.55 + 0.45 * noise(vec2(along * 0.22, floor(wave) * 3.1)));
  }
  /** Strokes that lie on things and get neither denser nor thinner as one walks up to them. */
  float strokes(vec3 p, float away, vec3 slant, float width) {
    float level = log2(max(away, 1.0) * 0.011), whole = floor(level), next = level - whole;
    float a = exp2(-whole), across = dot(p, slant), along = dot(p, vec3(slant.z, slant.x * 0.6, -slant.y - slant.x));
    return mix(dash(along * a, across * a, width), dash(along * a * 0.5, across * a * 0.5, width), next);
  }

  void main() {
    vec4 real = screen();
    float raw = at(tDepth, vUv).x, away = distanceAt(vUv);
    vec4 far = uUnproject * vec4(vUv * 2.0 - 1.0, raw * 2.0 - 1.0, 1.0);
    vec3 spot = far.xyz / far.w, way = normalize(spot - uEye);
    bool sky = raw > 0.99999;

    // The sky, and whatever stands beyond the page, follows what lies below in the same direction.
    float wet;
    if (sky) wet = (grown(uEye.xz + way.xz * 90.0) + grown(uEye.xz + way.xz * 190.0) + grown(uEye.xz + way.xz * 300.0)) / 3.0;
    else wet = grown(spot.xz);
    vec2 cloth = sky ? way.xz * 9.0 / (0.35 + abs(way.y)) + way.y * 3.0 : spot.xz * 0.16 + spot.y * 0.11;
    wet = clamp(wet + (fbm(cloth) - 0.47) * 1.1 * smoothstep(0.0, 0.25, wet) * smoothstep(1.0, 0.75, wet), 0.0, 1.0);
    wet = uEye.y < 0.0 ? 1.0 : mix(1.0, wet, uInk);               // nobody draws under water
    wet = max(wet, smoothstep(0.15, 0.6, 1.0 - at(tColor, vUv).a)); // what shows the way keeps its colour: it leaves a hole in the alpha
    if (wet > 0.985) { gl_FragColor = real; return; }

    // Outlines, by a hand that is not quite steady
    vec2 uv = vUv + (vec2(noise(vUv * 40.0), noise(vUv * 40.0 + 40.0)) - 0.5) * 0.0022, e = max(uSize.y / 900.0, 1.0) / uSize;
    float here = log(distanceAt(uv)), bend = 0.0, jump = 0.0;
    for (int i = 0; i < 4; i++) {
      vec2 d = i == 0 ? vec2(e.x, 0) : i == 1 ? vec2(0, e.y) : i == 2 ? e : vec2(e.x, -e.y);
      if (i > 1 && uSharp > 0.9) break;                            // a weak machine has to do with two
      bend = max(bend, abs(log(distanceAt(uv + d)) + log(distanceAt(uv - d)) - 2.0 * here));
      jump = max(jump, abs(tone(uv + d) - tone(uv - d)));
    }
    float light = tone(vUv), dark = 1.0 - light;
    float line = max(smoothstep(0.03, 0.22, bend), smoothstep(0.1, 0.34, jump) * 0.75);
    vec3 cloud = way * 1400.0;
    float hatch = strokes(sky ? cloud : spot, sky ? 1400.0 : away, vec3(0.74, 0.5, 0.52), 0.6) * smoothstep(0.4, 0.66, dark);
    hatch = max(hatch, strokes(sky ? cloud : spot, sky ? 1400.0 : away, vec3(-0.6, 0.62, 0.5), 0.55) * smoothstep(0.6, 0.84, dark));
    // What is far away is drawn with a lighter hand.
    float hand = mix(1.0, 0.45, smoothstep(60.0, 900.0, sky ? 700.0 : away)), grain = 0.72 + 0.28 * noise(gl_FragCoord.xy * 0.8);
    float graphite = clamp(line * 0.72 + hatch * 0.2 * smoothstep(260.0, 40.0, sky ? 700.0 : away), 0.0, 1.0) * grain * hand;
    vec3 paper = vec3(0.965, 0.935, 0.865) - 0.035 * noise(gl_FragCoord.xy * 0.5) - 0.03 * fbm(vUv * 5.0);
    vec3 page = mix(paper, vec3(0.2, 0.2, 0.23), graphite);
    // By night one looks at the page in the dark, and at dawn and dusk in a low sun.
    page *= mix(mix(vec3(0.3, 0.34, 0.48), vec3(1.0), uDay), vec3(1.02, 0.9, 0.76), 3.2 * uDay * (1.0 - uDay));

    // Nothing is bare paper: he laid a thin wash over his lines. It grows stronger towards the places where somebody has been.
    vec3 tint = clamp(mix(vec3(luma(real.rgb)), real.rgb, 1.25) * 1.1 + 0.05, 0.0, 1.1);
    float bloom = 0.88 + 0.24 * fbm(cloth * 0.6 + 7.0);
    vec3 thin = page * mix(vec3(1.0), tint / max(mix(1.0, max(max(tint.r, tint.g), tint.b), 0.5), 0.2), 0.62 * bloom), wash = page * tint;
    vec3 color = mix(thin, wash, smoothstep(0.02, 0.5, wet));
    color = mix(color, real.rgb, smoothstep(0.3, 0.95, wet));
    // Lamps and lit windows shine through the paper after dark.
    float lamp = (1.0 - uDay) * smoothstep(0.3, 0.72, max(real.r, max(real.g, real.b)));
    color = mix(color, max(color, real.rgb), lamp * 0.92);
    gl_FragColor = vec4(color, 1.0);
  }
`

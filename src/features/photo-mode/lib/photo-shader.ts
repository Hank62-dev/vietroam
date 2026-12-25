import { postGlsl } from '@/shared/lib/post'

/** Turns the drawn scene into a photo: blur around the focus, tone, filter, a hint of vignette. */
export const PHOTO = /* glsl */ `
  ${postGlsl}
  uniform float uBlur, uTime, uExposure;
  uniform vec2 uPoint;
  uniform int uFilter;

  float focus() {                                                  // around the point that was chosen
    float sum = 0.0;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sum += 1.0 / distanceAt(uPoint + vec2(float(i), float(j)) * 0.018);
    return 9.0 / sum;
  }
  float blurAt(float away, float sharp, float most) { return min(abs(1.0 / sharp - 1.0 / away) * uBlur * 5.0, 1.0) * most; }

  // Gathers light in a spiral. Something sharp in front must not bleed into the blur behind it.
  vec3 throughLens(vec2 uv) {
    vec3 color = at(tColor, uv).rgb;
    if (uBlur < 0.01) return color;
    float most = uSize.y * 0.016, sharp = focus(), here = distanceAt(uv), mine = blurAt(here, sharp, most);
    float total = 1.0, radius = 0.9, angle = 0.0;
    for (int i = 0; i < 90; i++) {
      if (radius >= most) break;
      vec2 spot = uv + vec2(cos(angle), sin(angle)) * radius / uSize;
      float away = distanceAt(spot), its = blurAt(away, sharp, most);
      if (away > here) its = min(its, mine * 2.0);
      color += mix(color / total, min(at(tColor, spot).rgb, vec3(6.0)), smoothstep(radius - 0.6, radius + 0.6, its));
      total += 1.0;
      angle += 2.39996;
      radius += most / 13.0 / max(radius, 1.0) * 0.95;
    }
    return color / total;
  }

  void main() {
    vec3 c = finish(throughLens(vUv) * uExposure);
    float l = luma(c);
    vec2 off = vUv - 0.5;
    float rim = dot(off, off);
    if (uFilter == 1) c = mix(vec3(l), c, 1.12) * vec3(1.09, 1.01, 0.86) + vec3(0.02, 0.008, 0.0);
    else if (uFilter == 2) c = mix(mix(vec3(l), c, 0.72), vec3(0.78, 0.86, 0.92), 0.2) * vec3(0.96, 1.0, 1.05);
    else if (uFilter == 3) {
      c = mix(vec3(l), c, 0.55) * vec3(1.08, 0.98, 0.8);
      c = 0.09 + c * 0.84 + (hash(vUv * uSize + fract(uTime) * 91.0) - 0.5) * 0.07;
      c *= 1.0 - rim * 1.1;
    } else if (uFilter == 4) c = vec3(smoothstep(0.02, 0.96, l)) * (1.0 - rim * 0.5);
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  }
`

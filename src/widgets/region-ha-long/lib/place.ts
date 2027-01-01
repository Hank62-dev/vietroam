import { setPlace } from '@/shared/nature/lib/place'
import { CAVE_LAMPS } from './cave'
import { COVE, ISLE, offShore } from './terrain'

const vec = (values: readonly number[]) => `vec3(${values.map((value) => value.toFixed(3)).join(', ')})`

setPlace({
  calm: 0.34, offShore,
  // Moist air: the farther islands fade into one another.
  look: /* glsl */ `
  const vec3 HAZE = vec3(0.00105, 0.00118, 0.00140), UNDER_WATER = vec3(0.012, 0.105, 0.095);
  const vec3 LAMP_AT[${CAVE_LAMPS.length}] = vec3[](${CAVE_LAMPS.map(({ at }) => vec(at)).join(', ')});
  const vec3 LAMP_LIGHT[${CAVE_LAMPS.length}] = vec3[](${CAVE_LAMPS.map(({ paint }) => vec(paint.map((part) => part * 0.05))).join(', ')});
  /** The cave looks after its own dark, see shaders/cavern.ts. */
  float indoorsAt(vec3 at) { return 0.0; }
  /** The lamps in the cave, which burn by day as well. */
  vec3 lampLight(vec3 at, vec3 normal) {
    if (at.x < -274.0 || at.x > -128.0 || at.z > -136.0 || at.z < -214.0 || at.y < 3.0 || at.y > 30.0) return vec3(0.0);
    vec3 sum = vec3(0.0);
    for (int i = 0; i < ${CAVE_LAMPS.length}; i++) {
      vec3 to = LAMP_AT[i] - at; float d2 = dot(to, to);
      if (d2 > 1200.0) continue;
      sum += LAMP_LIGHT[i] * max(dot(normal, to) * inversesqrt(d2) * 0.8 + 0.2, 0.0) * smoothstep(1200.0, 200.0, d2) / (d2 * 0.12 + 1.0);
    }
    return sum;
  }
`,
  // offShore() is the same formula as in terrain.ts.
  shore: /* glsl */ `
  const float SURF = 0.22, MURK = 0.34, RIPPLES = 0.0;
  const vec3 SHALLOWS = vec3(0.026, 0.118, 0.096), DEEP = vec3(0.013, 0.070, 0.062);
  float offShore(vec2 p) {
    float a = distance(p, vec2(${ISLE.x.toFixed(1)}, ${ISLE.z.toFixed(1)})) - ${ISLE.radius.toFixed(1)}, b = ${COVE.radius.toFixed(1)} - distance(p, vec2(${COVE.x.toFixed(1)}, ${COVE.z.toFixed(1)})), share = clamp(0.5 + (a - b) / 12.0, 0.0, 1.0);
    return mix(b, a, share) + 6.0 * share * (1.0 - share);
  }
  float along(vec2 p) { return p.x; }
  /** There is no river here. */
  float riverInside(vec2 p) { return -99.0; }
  bool onBeachSide(vec3 at) { return at.z < 34.0 && abs(at.x) < 44.0; }
  float wildAt(vec3 at) { return smoothstep(3.0, 5.0, at.y); }
`,
})

import { setPlace } from '@/shared/nature/lib/place'
import { LAMP_ROW, SHOP_LIGHT, shoreZ, TOWN } from './terrain'

setPlace({
  calm: 1,
  offShore: (x, z) => shoreZ(x) - z,
  look: /* glsl */ `
  const vec3 HAZE = vec3(0.00026, 0.00031, 0.00042), UNDER_WATER = vec3(0.006, 0.105, 0.135);
  float indoorsAt(vec3 at) { return 0.0; }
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
`,
  // shoreZ() and riverInside() are the same lines as in terrain.ts.
  shore: /* glsl */ `
  const float SURF = 1.0, MURK = 0.10, RIPPLES = 0.0;
  const vec3 SHALLOWS = vec3(0.010, 0.105, 0.112), DEEP = vec3(0.003, 0.034, 0.058);
  float shoreZ(float x) { return 5.0 * sin(x * 0.021) + 2.5 * sin(x * 0.057 + 1.3); }
  float offShore(vec2 p) { return shoreZ(p.x) - p.y; }
  float along(vec2 p) { return p.x; }
  float riverInside(vec2 p) { return 14.0 - abs(p.x + 210.0 - 6.0 * sin(p.y * 0.03)); }
  /** Not the island. */
  bool onBeachSide(vec3 at) { return at.z > -260.0; }
  /** 1 where scrub and rock grow instead of a lawn. */
  float wildAt(vec3 at) { return clamp(smoothstep(130.0, 175.0, at.z) + (at.z > -260.0 ? 0.0 : 0.75), 0.0, 1.0); }
`,
})

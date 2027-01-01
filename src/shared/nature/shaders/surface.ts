import { MeshStandardMaterial } from 'three'
import { SURFACE } from '@/shared/lib/mesh-kit'
import { late } from '@/shared/lib/order'
import { surfacesGlsl } from '../lib/surfaces'
import { bayUniforms, commonGlsl, outdoorsGlsl, soakGlsl } from './common'
import { shoreGlsl } from './shore'

const is = (name: keyof typeof SURFACE) => `(kind == ${SURFACE[name]})`

/** Photographed surfaces in the colours of the bay, and patterns in metres that fade out before they get finer than the pixels. */
const patternGlsl = /* glsl */ `
  varying vec3 vSurface;
  uniform sampler2D uFoam;
  ${surfacesGlsl}

  float line(float distance, float width, float pixel) { return 1.0 - smoothstep(width - pixel, width + pixel, abs(distance)); }
  /** 1 inside a rectangle around the middle of a cell. */
  float pane(vec2 p, vec2 middle, vec2 halfSize, vec2 pixel) {
    vec2 edge = smoothstep(halfSize + pixel, halfSize - pixel, abs(p - middle));
    return edge.x * edge.y;
  }

  /**
   * First every kind says which photograph it wants, then all of them are read at one place in the code. Written out
   * for each kind, as it was before, the shader took a graphics driver six seconds to prepare.
   */
  vec3 surfaceColor(vec3 color, out vec3 glow, out vec3 bump) {
    int kind = int(vSurface.x + 0.5);
    vec2 at = vSurface.yz, pixel = max(fwidth(at), vec2(1e-4));
    float layer = -1.0, strength = 0.0, bite = 1.0, seed = dot(color, vec3(31.7, 17.3, 53.1));
    vec2 uv = at, worn = at, wear = vec2(1.0, 0.0);                                  // wear: least light, and how much more where it is clean
    vec3 mean = vec3(1.0);
    if ${is('brick')} { uv = at / 1.25; layer = BRICK; mean = BRICK_MEAN; strength = 0.85; bite = 1.3; worn = at * 0.45 + 3.0; wear = vec2(0.7, 0.62); }
    else if ${is('planks')} { uv = at.yx / vec2(1.5, 1.8); layer = PLANKS; mean = PLANKS_MEAN; strength = 0.9; }
    else if ${is('paving')} { uv = at / 1.9; layer = CONCRETE; mean = CONCRETE_MEAN; strength = 0.95; worn = at * 0.3; wear = vec2(0.82, 0.36); }
    else if ${is('facade')} { uv = at / 3.4; layer = STUCCO; mean = STUCCO_MEAN; strength = 0.5; bite = 0.7; worn = at * vec2(0.35, 0.12); wear = vec2(0.86, 0.28); }
    else if ${is('plaster')} { uv = at / 2.6; layer = STUCCO; mean = STUCCO_MEAN; strength = 0.55; worn = at * 0.45; wear = vec2(0.8, 0.38); }
    else if ${is('roof')} { uv = at / 3.2; layer = ROOF; mean = ROOF_MEAN; strength = 0.8; bite = 1.4; }
    else if ${is('asphalt')} { uv = at / 2.7; layer = ASPHALT; mean = ASPHALT_MEAN; strength = 0.95; worn = at * vec2(0.12, 0.5); wear = vec2(0.94, 0.65); }
    else if ${is('bark')} { uv = at / vec2(0.9, 1.1); layer = BARK; mean = BARK_MEAN; strength = 0.9; bite = 1.5; }
    else if ${is('trunk')} { uv = at / vec2(0.95, 1.0); layer = PALM; mean = PALM_MEAN; strength = 0.7; worn = at * vec2(2.0, 0.8); wear = vec2(0.75, 0.45); }
    else if ${is('concrete')} { uv = at / 1.6; layer = CONCRETE; mean = CONCRETE_MEAN; strength = 0.9; worn = at * 1.4; wear = vec2(0.8, 0.4); }
    else if ${is('floodlit')} { uv = at / 2.6; layer = STUCCO; mean = STUCCO_MEAN; strength = 0.28; bite = 0.45; worn = at * vec2(0.3, 0.1); wear = vec2(0.9, 0.18); }
    else if ${is('tiles')} { uv = at / 1.9; layer = CONCRETE; mean = CONCRETE_MEAN; strength = 0.6; bite = 0.5; worn = at * 0.3; wear = vec2(0.84, 0.32); }

    else if ${is('stone')} { uv = at / 1.6; layer = CONCRETE; mean = CONCRETE_MEAN; strength = 0.9; bite = 1.4; worn = at * 0.4; wear = vec2(0.76, 0.46); }

    else if ${is('rock')} { uv = at / 1.7; layer = ASPHALT; mean = ASPHALT_MEAN; strength = 0.75; bite = 1.8; worn = at * 0.55; wear = vec2(0.6, 0.72); }

    vec3 photo = texture(uColours, vec3(uv, max(layer, 0.0))).rgb, slope = texture(uReliefs, vec3(uv, max(layer, 0.0))).xyz;
    float grime = texture(uFoam, worn * 0.125).b, stain = texture(uFoam, (at * vec2(0.5, 0.16) + 9.0) * 0.125).b;
    glow = vec3(0.0); bump = vec3(0.0, 0.0, 0.72);
    if (layer >= 0.0) {
      // Keeps the colour of the thing and takes grain, dirt and joints from the photograph.
      color *= mix(vec3(1.0), photo / mean, strength) * (wear.x + wear.y * grime);
      bump = vec3((slope.xy * 2.0 - 1.0) * bite, slope.z);
    }

    if ${is('asphalt')} color *= vec3(1.12, 1.0, 0.86);
    if ${is('brick')} {
      color = mix(color, vec3(0.055, 0.06, 0.035), 0.55 * smoothstep(0.5, 0.75, stain));   // a thousand years of weather
    } else if ${is('planks')} {
      bump.xy = bump.yx;
    } else if ${is('paving')} {
      color *= 1.0 + (step(0.5, fract((at.y + sin(at.x * 0.7) * 0.9) / 3.6)) - 0.5) * 0.22; // two tones in waves, as on the sea front
    } else if ${is('facade')} {
      const vec2 ROOM = vec2(3.1, 3.3);
      if (at.y < 4.0) {
        // Shops on the ground floor
        vec2 cell = vec2(at.x / 5.2, at.y / 4.0), inside = fract(cell);
        float shop = pane(inside, vec2(0.5, 0.42), vec2(0.4, 0.36), pixel / vec2(5.2, 4.0)), r = hash(vec2(floor(cell.x), seed));
        // Goods on shelves behind the glass, a lit ceiling above, and people's things on the floor
        vec2 shelf = vec2(at.x * 3.6 + floor(at.y / 0.52) * 0.37, at.y / 0.52), item = floor(shelf), on = fract(shelf);
        float fine = 1.0 - smoothstep(0.15, 0.6, pixel.x * 3.6), high = 0.35 + 0.55 * hash(item + seed), thing = step(on.y, high) * smoothstep(0.02, 0.1, min(on.x, 1.0 - on.x)) * step(0.16, hash(item * 1.7 + 3.0));
        vec3 goods = mix(vec3(0.07, 0.05, 0.035), vec3(0.42, 0.36, 0.28), hash(item + 1.0)) * (0.7 + 0.6 * vec3(hash(item + 2.3), hash(item + 5.1), hash(item + 7.7)));
        vec3 room = mix(vec3(0.30, 0.27, 0.23), goods, thing * 0.85) * mix(0.55, 1.0, step(0.08, on.y)) * (0.55 + 0.45 * smoothstep(0.4, 3.0, at.y));
        room = mix(vec3(0.27, 0.23, 0.19), room, fine);
        vec3 inner = room * 0.55;
        color = mix(color * 0.92, inner, shop);
        bump = mix(bump, vec3(0.0, 0.0, 0.12), shop);
        glow = shop * (uNight + 0.16 * uDay) * room * mix(vec3(1.0, 0.74, 0.44), vec3(0.86, 0.95, 1.0), step(0.6, r)) * step(0.22, r) * (0.9 + 1.1 * r);
        float awning = step(3.35, at.y) * step(at.y, 3.75);
        color = mix(color, mix(vec3(0.72, 0.18, 0.14), vec3(0.12, 0.42, 0.4), step(0.5, r)) * (0.85 + 0.3 * step(0.5, fract(at.x * 1.4))), awning);
      } else {
        vec2 cell = vec2(at.x, at.y - 4.0) / ROOM + vec2(0.5, 0.0), inside = fract(cell), soft = pixel / ROOM;
        float far = smoothstep(0.18, 0.6, max(soft.x, soft.y)), r = hash(floor(cell) + seed);
        float glass = pane(inside, vec2(0.5, 0.52), vec2(0.3, 0.3), soft), frame = pane(inside, vec2(0.5, 0.52), vec2(0.345, 0.345), soft);
        float rail = pane(inside, vec2(0.5, 0.2), vec2(0.4, 0.13), soft) * (0.55 + 0.45 * step(0.5, fract(at.x * 5.0)));
        float shade = smoothstep(0.62, 0.82, inside.y) * glass;                      // the balcony above
        vec3 pane_ = mix(mix(vec3(0.03, 0.045, 0.055), vec3(0.05, 0.075, 0.09), 0.35 + 0.3 * inside.y), vec3(0.78, 0.74, 0.66), step(0.66, r) * step(inside.x, 0.36 + 0.4 * fract(r * 7.0)));
        vec3 near = mix(mix(color, color * 1.12 + 0.03, frame), pane_ * (1.0 - 0.45 * shade), glass);
        near = mix(near, color * 0.7, rail * 0.75);
        color = mix(near, mix(color, vec3(0.3, 0.36, 0.4), 0.33), far);
        bump = mix(bump, vec3(0.0, 0.0, 0.06), glass * (1.0 - far) * (1.0 - rail));
        bump.z = mix(bump.z, 0.45, far);
        float lit = step(0.6, fract(r * 13.7));
        vec3 warm = mix(vec3(1.0, 0.60, 0.26), vec3(1.0, 0.84, 0.60), fract(r * 3.1));
        // Curtains with folds in some rooms; in the others a lamp under the ceiling and something dark standing at the wall
        float drawn = step(0.45, fract(r * 23.1)), folds = 0.72 + 0.28 * sin(at.x * 34.0 + 2.0 * sin(at.y * 1.3)), spot = length((inside - vec2(0.3 + 0.4 * fract(r * 9.7), 0.80)) * vec2(1.0, 1.3));
        float cupboard = step(inside.y, 0.36 + 0.2 * fract(r * 41.0)) * step(abs(inside.x - 0.25 - 0.5 * fract(r * 17.0)), 0.1);
        float bright = mix((0.16 + 0.95 * exp(-spot * spot * 14.0)) * (1.0 - 0.75 * cupboard), 0.36 * folds, drawn) * (1.0 - 0.8 * smoothstep(0.02, 0.0, abs(inside.x - 0.5) - pixel.x / ROOM.x * 0.5));
        glow = uNight * mix(glass * lit * (0.4 + 0.6 * fract(r * 5.3)) * (1.0 - 0.7 * rail) * warm * bright * 1.35, vec3(0.13, 0.09, 0.05) * (0.2 + 1.7 * smoothstep(0.35, 0.75, noise(cell * vec2(0.55, 0.8) + seed))), far);
        // Hotels show off at night with lines of light up their fronts
        float tone = fract(seed * 3.7), every = 2.0 + floor(tone * 3.0), strip = line(abs(fract(cell.x / every) - 0.5) * every * ROOM.x - every * ROOM.x * 0.5, 0.05, pixel.x);
        vec3 led = 0.5 + 0.5 * cos(6.2831853 * (tone * 3.0 + uTime * 0.012 - at.y * 0.012 + vec3(0.0, 0.33, 0.67)));
        glow += uNight * step(0.08, tone) * strip * mix(vec3(1.0, 0.72, 0.36), led, step(0.3, tone)) * 1.7;
      }
    } else if ${is('plaster')} {
      color *= 1.0 - 0.16 * smoothstep(1.2, 0.0, at.y) * noise(vec2(at.x * 1.7, 2.0));      // damp near the ground
    } else if ${is('floodlit')} {
      glow = color * uNight * (0.10 + 0.62 * exp(-max(at.y, 0.0) * 0.2));                   // lamps in the ground
    } else if ${is('pane')} {
      // Tinted glass with rooms behind it
      vec2 inside = fract(at / vec2(1.5, 3.0));
      float bar = line(min(inside.x, 1.0 - inside.x), 0.02, pixel.x / 1.5), stair = smoothstep(0.1, 0.0, abs(inside.y - 0.15 - 0.6 * fract(at.x / 6.0)) - 0.04);
      glow = color * uNight * (0.35 + 0.75 * inside.y) * (1.0 - 0.55 * stair) * (1.0 - bar);
      color = mix(color * 0.42, vec3(0.75), bar); bump.z = mix(0.05, 0.4, bar);
    } else if ${is('tiles')} {
      vec2 slab = at / 0.6, inside = fract(slab), wide = pixel / 0.6;
      float gap = max(line(min(inside.x, 1.0 - inside.x), 0.012, wide.x), line(min(inside.y, 1.0 - inside.y), 0.012, wide.y));
      color *= (0.9 + 0.2 * hash(floor(slab))) * (1.0 - 0.45 * gap); bump.z = 0.5;
    } else if ${is('stone')} {
      // Cut blocks in courses, each with its own shade
      float course = floor(at.y / 0.46); vec2 block = vec2(at.x / 0.95 + 0.5 * mod(course, 2.0) + 0.2 * hash(vec2(course, 3.0)), at.y / 0.46), inside = fract(block), wide = pixel / vec2(0.95, 0.46);
      float r = hash(floor(block) + 7.0), far = smoothstep(0.25, 0.8, wide.y), gap = max(line(min(inside.x, 1.0 - inside.x), 0.02, wide.x), line(min(inside.y, 1.0 - inside.y), 0.04, wide.y));
      vec3 own = mix(vec3(0.72, 0.76, 0.82), vec3(1.32, 1.14, 0.95), r) * (0.82 + 0.36 * fract(r * 7.3));
      color *= mix(own * (1.0 - 0.5 * gap), vec3(0.92), far);
      bump.xy += (1.0 - far) * 0.55 * vec2(smoothstep(0.10, 0.0, inside.x) - smoothstep(0.90, 1.0, inside.x), smoothstep(0.16, 0.0, inside.y) - smoothstep(0.84, 1.0, inside.y)); bump.z = 0.78;
    } else if ${is('rock')} {
      // Cracks, dark runs of rain, and lichen in patches
      float crack = abs(noise(at * vec2(0.9, 1.5) + 3.0 * noise(at * 0.7)) - 0.5), patches = noise(at * 1.3 + 17.0) * noise(at * 5.1);
      color *= 1.0 - 0.45 * smoothstep(0.035, 0.0, crack) * smoothstep(0.12, 0.02, pixel.x);
      color = mix(color, vec3(0.05, 0.055, 0.04), 0.4 * smoothstep(0.5, 0.75, stain));
      color = mix(color, vec3(0.30, 0.31, 0.22), 0.5 * smoothstep(0.3, 0.45, patches)); bump.z = 0.82;
    } else if ${is('pool')} {
      // Blue tiles under moving nets of light; lamps in the walls at night
      vec2 sway = at * 0.13 + 0.03 * vec2(sin(uTime * 0.6 + at.y * 0.7), cos(uTime * 0.5 + at.x * 0.7));
      float nets = min(texture(uFoam, sway + uTime * vec2(0.012, 0.008)).g, texture(uFoam, sway.yx * 1.23 - uTime * vec2(0.010, -0.011)).g), grid = max(line(fract(at.x / 0.3) - 0.5, 0.03, pixel.x / 0.3), line(fract(at.y / 0.3) - 0.5, 0.03, pixel.y / 0.3)) * smoothstep(0.12, 0.03, pixel.x);
      color *= (0.72 + 0.12 * grid) * (1.0 + 2.2 * nets); glow = color * uNight * 0.85;
      bump = vec3((vec2(noise(at * 1.7 + uTime * 0.5), noise(at * 1.7 - uTime * 0.45 + 9.0)) - 0.5) * 0.22, 0.05);
    } else if ${is('weave')} {
      // Split bamboo, over and under; from afar only its colour is left
      vec2 strip = at / vec2(0.03, 0.018), cell = floor(strip), on = fract(strip) - 0.5; float far = smoothstep(0.25, 0.9, max(pixel.x / 0.03, pixel.y / 0.018)), over = mod(cell.x + cell.y, 2.0);
      float round_ = mix(1.0 - 2.6 * on.x * on.x, 1.0 - 2.6 * on.y * on.y, over), dip = mix(abs(on.y), abs(on.x), over);
      color *= mix((0.5 + 0.62 * round_ * (1.0 - 0.9 * dip * dip * 2.0)) * (0.86 + 0.28 * hash(cell + seed)), 0.82, far) * (0.8 + 0.3 * noise(at * 3.0));
      bump = vec3(mix(vec2(on.x, 0.0), vec2(0.0, on.y), over) * 0.9 * (1.0 - far), 0.86);
    } else if ${is('rice')} {
      // Ears close to one another, seen from above
      float ears = noise(at * vec2(5.0, 9.0)), fine = noise(at * 23.0);
      color *= mix(1.0, 0.55 + 0.6 * ears + 0.4 * fine, smoothstep(0.5, 0.02, max(pixel.x, pixel.y))) * (0.82 + 0.36 * noise(at * 0.23));
      bump = vec3((vec2(noise(at * 9.0), noise(at * 9.0 + 17.0)) - 0.5) * 0.9 * smoothstep(0.3, 0.02, max(pixel.x, pixel.y)), 0.92);
    } else if ${is('paddy')} {
      // Still water over mud, with rows of seedlings
      vec2 row = fract(at / vec2(0.28, 0.24)) - 0.5; float sprout = smoothstep(0.2, 0.12, length(row + 0.25 * (noise(at * 3.0) - 0.5))) * smoothstep(0.12, 0.03, max(pixel.x, pixel.y));
      color = mix(color * 0.45, vec3(0.13, 0.25, 0.05), max(sprout, 0.22 * smoothstep(0.03, 0.2, max(pixel.x, pixel.y))));
      bump = vec3((vec2(noise(at * 1.3 + uTime * 0.25), noise(at * 1.3 - uTime * 0.2 + 9.0)) - 0.5) * 0.035, mix(0.05, 0.8, sprout));
    } else if ${is('dome')} {
      // Clean panes; green things stand behind them
      float green = noise(at * 0.55) * smoothstep(5.5, 1.0, at.y);
      color = mix(color * 0.42, vec3(0.05, 0.10, 0.035), 0.75 * smoothstep(0.35, 0.65, green)); bump.z = 0.04;
      glow = uNight * vec3(0.32, 0.27, 0.15) * (0.35 + 0.65 * smoothstep(7.0, 0.0, at.y));
    } else if ${is('lamp')} {
      glow = color * uNight * 1.7;
    } else if ${is('asphalt')} {
      float dash = line(at.y - 5.0, 0.07, pixel.y) * step(fract(at.x / 6.0), 0.5), side = line(abs(at.y - 5.0) - 4.6, 0.06, pixel.y);
      color = mix(color, vec3(0.82, 0.8, 0.72), max(dash, side) * (0.35 + 0.5 * noise(at * 7.0)));
    } else if ${is('leaves')} {
      color *= 0.7 + 0.6 * noise(at * 3.0 + vSurface.zy); bump.z = 0.5;
    } else if ${is('lawn')} {
      // Mown grass: worn and lush patches, tufts, and from close by single blades. Laid out on the ground, as the top of a round thing has no width of its own.
      at = vAir.xz; pixel = fwidth(at);
      float near = 1.0 - smoothstep(0.004, 0.03, max(pixel.x, pixel.y)), patch_ = noise(at * 0.55 + 3.0) * 0.6 + noise(at * 1.9) * 0.4, tuft = noise(at * 9.0), blade = noise(vec2(at.x * 95.0 + 6.0 * tuft, at.y * 26.0)) * 0.6 + noise(vec2(at.x * 31.0, at.y * 88.0 + 5.0 * tuft)) * 0.4;
      color = mix(color * vec3(0.62, 0.74, 0.55), color * vec3(1.12, 1.05, 0.8), patch_) * (0.72 + 0.5 * tuft) * mix(1.0, 0.45 + 1.1 * blade, near);
      bump = vec3((vec2(tuft, noise(at * 9.0 + 40.0)) - 0.5) * 0.5 + (vec2(blade, noise(at * 60.0)) - 0.5) * 0.6 * near, 0.93);
    } else if ${is('stripes')} {
      color = mix(color, vec3(0.93, 0.9, 0.83), smoothstep(-pixel.x, pixel.x, abs(fract(at.x / 0.8) - 0.5) - 0.25));
    } else if ${is('glass')} {
      vec2 inside = fract(at / vec2(1.6, 2.2));
      float bar = max(line(min(inside.x, 1.0 - inside.x), 0.03, pixel.x / 1.6), line(min(inside.y, 1.0 - inside.y), 0.025, pixel.y / 2.2));
      color = mix(color * 0.3, vec3(0.7), bar); bump.z = mix(0.05, 0.5, bar);
      glow = (1.0 - bar) * uNight * vec3(0.34, 0.235, 0.13) * (0.45 + 0.55 * smoothstep(0.0, 1.0, inside.y));
    } else if ${is('steel')} {
      color *= 0.85 + 0.2 * noise(at * vec2(3.0, 90.0)); bump.z = 0.3 + 0.12 * noise(at * 9.0);
    } else if ${is('trunk')} {
      // Rings, where the feathers of earlier years have been
      float ring_ = fract(at.y / 0.13 + 0.25 * sin(at.x * 7.0)), groove = smoothstep(0.0, 0.16, ring_) * smoothstep(1.0, 0.8, ring_), near = 1.0 - smoothstep(0.02, 0.07, pixel.y);
      color *= mix(0.86, 0.6 + 0.4 * groove, near);
      bump.y += near * 0.5 * (smoothstep(0.0, 0.1, ring_) - smoothstep(0.1, 0.3, ring_));
    } else if ${is('broth')} {
      vec2 drop = fract(at * 60.0) - 0.5; float oil = smoothstep(0.3, 0.24, length(drop)) * step(0.55, hash(floor(at * 60.0)));
      color = mix(color, color * vec3(1.25, 0.9, 0.45), oil); bump.z = 0.08;
    }
    return color;
  }
  /** Tilts a surface by the slopes of its relief, along the directions in which its own u and v grow on the screen. */
  vec3 tilt(vec3 normal, vec3 position, vec2 uv, vec2 slope) {
    vec3 px = dFdx(position), py = dFdy(position); vec2 ux = dFdx(uv), uy = dFdy(uv);
    vec3 a = cross(py, normal), b = cross(normal, px), t = a * ux.x + b * uy.x, s = a * ux.y + b * uy.y;
    float size = max(dot(t, t), dot(s, s));
    return size <= 0.0 ? normal : normalize(normal + (t * slope.x + s * slope.y) * inversesqrt(size));
  }
`

/** Coloured things with the relief and the shine of real ones, lights that come on at dusk, and leaves that move in the wind. */
export function createSurfaceMaterial() {
  const material = new MeshStandardMaterial({ vertexColors: true, fog: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 surface; varying vec3 vSurface, vAir; uniform float uTime;`)
      .replace('#include <project_vertex>', /* glsl */ `#include <project_vertex>
        vec4 inWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          inWorld = instanceMatrix * inWorld;
        #endif
        vAir = (modelMatrix * inWorld).xyz;`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        vSurface = surface;
        if (surface.x > ${SURFACE.leaves}.0 - 0.5 && surface.x < ${SURFACE.leaves}.0 + 0.5) {
          vec4 root = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            root = instanceMatrix * root;
          #endif
          float gust = 0.6 + 0.4 * sin(uTime * 0.5 + root.x * 0.05);
          transformed += surface.z * gust * vec3(0.16 * sin(uTime * 1.6 + root.x * 0.7 + root.y), 0.1 * sin(uTime * 2.3 + root.z * 0.9 + root.x), 0.16 * cos(uTime * 1.4 + root.z * 0.6));
        }`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAir;\n${commonGlsl}\n${patternGlsl}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 lampGlow, bump; diffuseColor.rgb = surfaceColor(diffuseColor.rgb, lampGlow, bump);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(bump.z, 0.04, 1.0);')
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = int(vSurface.x + 0.5) == ${SURFACE.steel} ? 0.9 : 0.0;`)
      .replace('#include <normal_fragment_maps>', `normal = tilt(normal, -vViewPosition, vSurface.yz, bump.xy);\n${soakGlsl()}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += lampGlow;')
      .replace('#include <opaque_fragment>', outdoorsGlsl)
  }
  return material
}

/** Beach, grass and hills: photographed ground, sand that waves have wetted, and a sea bed under moving light. */
export function createLandMaterial() {
  const material = new MeshStandardMaterial({ vertexColors: true, fog: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAir;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAir = (modelMatrix * vec4(position, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying vec3 vAir;
        ${commonGlsl}
        ${surfacesGlsl}
        ${shoreGlsl}
        vec2 px, py;                                                 // how far the ground runs on from pixel to pixel
        /** The same ground twice, turned and in another size, so that its tiles cannot be seen. */
        vec3 ground(vec2 p, float size, float layer) {
          vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * p;
          vec2 q1 = mat2(0.8, 0.6, -0.6, 0.8) * px, q2 = mat2(0.8, 0.6, -0.6, 0.8) * py;
          return mix(textureGrad(uColours, vec3(p / size, layer), px / size, py / size).rgb, textureGrad(uColours, vec3(q / (size * 3.7), layer), q1 / (size * 3.7), q2 / (size * 3.7)).rgb, 0.42);
        }
        vec3 bumps(vec2 p, float size, float layer) { vec3 r = textureGrad(uReliefs, vec3(p / size, layer), px / size, py / size).xyz; return vec3(r.xy * 2.0 - 1.0, r.z); }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        vec2 at = vAir.xz; px = dFdx(at); py = dFdy(at);
        float off = offShore(at), up = -off, pixel = max(fwidth(at.x), fwidth(at.y));
        float green = smoothstep(-0.02, 0.10, diffuseColor.g - diffuseColor.r), soft_ = patches(at * 0.07), fine = patches(at * 0.6 + 7.0);
        bool beach = onBeachSide(vAir); float steep = 0.0;

        // On a steep slope the picture of the ground would be drawn out into long streaks, so there it is laid on from the side.
        vec3 lie = abs(normalize(cross(dFdx(vAir), dFdy(vAir))));
        if (lie.y < 0.62 && (up > 60.0 || !beach)) { at = lie.x > lie.z ? vAir.zy : vAir.xy; px = dFdx(at); py = dFdy(at); steep = smoothstep(0.62, 0.42, lie.y); }

        // Lawn on the flat land, scrub and rock where it is steep or far from people
        float edge = smoothstep(0.25, 0.75, green + (specks(at * 1.9) - 0.5) * 2.8 * green * (1.0 - green)), wild = wildAt(vAir);
        vec3 color = vec3(0.0), bump = vec3(0.0, 0.0, 1.0);
        if (edge < 0.99) {
          // Dry sand, pale and warm, with the soft hollows of many feet
          color = ground(at, 2.1, SAND) / SAND_MEAN * (PAINTED ? diffuseColor.rgb * 1.5 : vec3(0.60, 0.485, 0.335)) * (0.82 + 0.4 * soft_);
          bump = bumps(at, 2.1, SAND) * vec3(0.9, 0.9, 1.0);
          bump.xy += (1.0 - smoothstep(0.05, 0.25, pixel)) * 0.3 * vec2(specks(at * 2.6 + 3.0) - 0.5, specks(at * 2.6 + 31.0) - 0.5);
          if (RIPPLES > 0.0) {
            // Combed by the wind: fine ripples close by, broad ones farther off
            float high = RIPPLES * smoothstep(2.9, 5.0, vAir.y), bend = 2.2 * patches(at * 0.21) + 0.5 * specks(at * 0.5), crest = dot(at, vec2(0.38, 0.92)) + bend;
            float small = high * (1.0 - smoothstep(0.03, 0.11, pixel)) * (0.45 + 0.55 * soft_), broad = high * (1.0 - smoothstep(0.2, 0.7, pixel));
            bump.xy += vec2(0.38, 0.92) * (0.55 * small * cos(crest * 27.0) + 0.1 * broad * cos(crest * 4.1 + 2.0 * soft_));
            color *= 1.0 - 0.13 * small * (0.5 + 0.5 * sin(crest * 27.0)) - 0.05 * broad * sin(crest * 4.1 + 2.0 * soft_);
          }
        }
        if (PAINTED && steep > 0.0) {
          // Bare walls of limestone, with the dark traces of rain
          vec3 grain = ground(at, 8.0, KARST) / KARST_MEAN;
          vec3 face = mix(grain, vec3(dot(grain, vec3(0.3, 0.5, 0.2))), 0.65) * mix(vec3(0.235, 0.232, 0.215), vec3(0.42, 0.405, 0.36), smoothstep(0.3, 0.7, patches(at * 0.05 + 3.0)));
          face *= mix(1.0, 0.45, smoothstep(0.5, 0.8, specks(vec2(at.x * 0.42, at.y * 0.035)) * 0.7 + 0.35 * specks(vec2(at.x * 1.9, at.y * 0.11))));
          // Where the earth is red or golden, the hill below it is old lava and not limestone.
          face = mix(face, dot(grain, vec3(0.3, 0.5, 0.2)) * mix(vec3(0.10, 0.075, 0.06), diffuseColor.rgb * 0.75, 0.6), 0.85 * smoothstep(0.10, 0.26, diffuseColor.r - diffuseColor.b));
          color = mix(color, face, steep); bump = mix(bump, bumps(at, 8.0, KARST), steep);
        }
        if (edge > 0.01) {
          vec3 plants = vec3(0.0), tufts = vec3(0.0, 0.0, 1.0);
          if (wild < 0.99) {
            float worn = smoothstep(0.55, 0.75, fine + 0.25 * soft_);
            plants = mix(ground(at, 1.7, GRASS) / GRASS_MEAN * vec3(0.17, 0.22, 0.065), ground(at, 2.2, SCRUB) / SCRUB_MEAN * vec3(0.10, 0.105, 0.04), worn * 0.7) * (0.7 + 0.65 * soft_);
            tufts = bumps(at, 1.7, GRASS);
          }
          if (wild > 0.01) { plants = mix(plants, ground(at, 9.0, HILL) / HILL_MEAN * diffuseColor.rgb * 0.62, wild); tufts = mix(tufts, bumps(at, 9.0, HILL), wild); }
          plants = mix(plants, plants * 0.55 + vec3(0.13, 0.115, 0.09) * (0.6 + 0.8 * specks(at * 0.5)), steep * smoothstep(0.35, 0.65, specks(vAir.xz * 0.11 + at * 0.09)));
          color = mix(color, plants, edge); bump = mix(bump, tufts, edge);
        }
        float shine = mix(0.93, 0.88, edge);

        vec3 swept = vec3(-9.0, 0.0, 0.0); float film = 0.0, lather = 0.0;
        if (beach && up > -4.0 && up < 6.5 && riverInside(at) < 0.0) {
          swept = swash(along(at));
          float bend = 0.3 * specks(at * 0.8), soaked = smoothstep(0.9, -0.3, up - swept.z - bend);
          vec3 dark = ground(at, 2.6, DAMP) / DAMP_MEAN * vec3(0.235, 0.18, 0.115);
          color = mix(color, dark, soaked * 0.92);
          bump = mix(bump, bumps(at, 2.6, DAMP) * vec3(0.35, 0.35, 0.0) + vec3(0.0, 0.0, 0.34), soaked);
          shine = mix(shine, 0.30, soaked);
          // Where the last wave has just been, the sand is a mirror for a moment.
          float fresh = smoothstep(0.25, -0.1, up - swept.z) * exp(-max(swept.y - 1.6, 0.0) * 0.55);
          shine = mix(shine, 0.10, fresh); bump.xy *= 1.0 - 0.85 * fresh;
          film = smoothstep(-0.03, 0.10, swept.x - up);
          shine = mix(shine, 0.05, film); bump.xy = mix(bump.xy, vec2(specks(at * 5.0 + uTime) - 0.5, specks(at * 5.0 - uTime + 9.0) - 0.5) * 0.10, film);
          color *= 1.0 - 0.18 * film;
          lather = swashFoam(at, up, swept) * smoothstep(-3.6, -0.6, up);
          color = mix(color, vec3(0.86), lather); shine = mix(shine, 0.7, lather);
        }

        float under = max(-vAir.y, 0.0) * smoothstep(0.0, 0.6, max(off, riverInside(at)) + (beach ? 0.0 : 9.0));
        if (under > 0.0) {
          vec2 sway = at * 0.17 + 0.06 * vec2(sin(uTime * 0.7 + at.y * 0.4), cos(uTime * 0.6 + at.x * 0.4));
          float nets = min(texture2D(uFoam, sway + uTime * vec2(0.013, 0.009)).g, texture2D(uFoam, sway.yx * 1.21 - uTime * vec2(0.011, -0.012)).g);
          float reef = smoothstep(0.46, 0.66, patches(at * 0.05 + 3.0)) * smoothstep(1.6, 3.4, under);
          color = mix(color, ground(at, 5.0, HILL) / HILL_MEAN * vec3(0.05, 0.075, 0.05), reef);
          color *= 1.0 + (PAINTED ? 0.9 : 2.6) * nets * smoothstep(0.05, 0.5, under) * exp(-under * 0.22) * uDay;
          // Water swallows red first. The light goes down and comes up again on a slant.
          float back = distance(vAir, cameraPosition) / max(cameraPosition.y - vAir.y, 0.3);
          color *= exp(-SWALLOWS * under * (1.1 + (cameraPosition.y < -0.1 ? 0.0 : 1.0) * min(1.0 / max(sqrt(1.0 - 0.565 * (1.0 - 1.0 / (back * back))), 0.4), 2.2)));
          shine = 0.95;
        }
        diffuseColor.rgb = max(color, 0.0);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = shine;')
      .replace('#include <normal_fragment_maps>', `normal = normalize(normal + (viewMatrix * vec4(bump.x, 0.0, bump.y, 0.0)).xyz * 0.9);\nif (vAir.y > 0.05) {${soakGlsl('1.0 - edge')}}`)
      .replace('#include <opaque_fragment>', outdoorsGlsl)
  }
  return late(material, 2)
}

export const landMaterial = createLandMaterial()
export const surfaceMaterial = createSurfaceMaterial()

import { DoubleSide, FrontSide, MeshLambertMaterial } from 'three'
import { SURFACE } from '@/shared/lib/mesh-kit'
import { bayUniforms, commonGlsl } from './common'

const is = (name: keyof typeof SURFACE) => `(kind == ${SURFACE[name]})`

/** Patterns in metres, faded out before they get finer than the pixels. */
const patternGlsl = /* glsl */ `
  varying vec3 vSurface;

  float line(float distance, float width, float pixel) { return 1.0 - smoothstep(width - pixel, width + pixel, abs(distance)); }
  /** 1 inside a rectangle around the middle of a cell. */
  float pane(vec2 p, vec2 middle, vec2 halfSize, vec2 pixel) {
    vec2 edge = smoothstep(halfSize + pixel, halfSize - pixel, abs(p - middle));
    return edge.x * edge.y;
  }

  vec3 surfaceColor(vec3 color, out vec3 glow) {
    int kind = int(vSurface.x + 0.5);
    vec2 at = vSurface.yz, pixel = max(fwidth(at), vec2(1e-4));
    glow = vec3(0.0);
    if ${is('brick')} {
      float row = floor(at.y / 0.24), fade = 1.0 - smoothstep(0.08, 0.3, max(pixel.x, pixel.y));
      vec2 cell = vec2(at.x / 0.52 + mod(row, 2.0) * 0.5, at.y / 0.24);
      vec2 inside = fract(cell);
      float joint = max(line(min(inside.x, 1.0 - inside.x), 0.025, pixel.x / 0.52), line(min(inside.y, 1.0 - inside.y), 0.06, pixel.y / 0.24));
      color *= 1.0 + fade * ((hash(floor(cell)) - 0.5) * 0.34 - joint * 0.28);
      color *= 0.82 + 0.36 * fbm(at * 0.55 + 3.0);                                  // a thousand years of weather
    } else if ${is('planks')} {
      float cell = at.y / 0.2, fade = 1.0 - smoothstep(0.05, 0.25, pixel.y);
      color *= 1.0 + fade * ((hash(vec2(floor(cell), 4.0)) - 0.5) * 0.25 - 0.4 * line(min(fract(cell), 1.0 - fract(cell)), 0.05, pixel.y / 0.2));
      color *= 0.9 + 0.2 * noise(vec2(at.x * 1.2, at.y * 22.0));
    } else if ${is('paving')} {
      vec2 cell = at / 0.9, inside = fract(cell);
      float fade = 1.0 - smoothstep(0.12, 0.6, max(pixel.x, pixel.y));
      float joint = max(line(min(inside.x, 1.0 - inside.x), 0.018, pixel.x / 0.9), line(min(inside.y, 1.0 - inside.y), 0.018, pixel.y / 0.9));
      float wave = step(0.5, fract((at.y + sin(at.x * 0.7) * 0.9) / 3.6));           // two tones in waves, as on the sea front
      color *= 1.0 + (wave - 0.5) * 0.14 + fade * ((hash(floor(cell)) - 0.5) * 0.12 - joint * 0.3);
    } else if ${is('facade')} {
      const vec2 ROOM = vec2(3.1, 3.3);
      float seed = dot(color, vec3(31.7, 17.3, 53.1));
      if (at.y < 4.0) {
        // Shops on the ground floor
        vec2 cell = vec2(at.x / 5.2, at.y / 4.0), inside = fract(cell);
        float shop = pane(inside, vec2(0.5, 0.42), vec2(0.4, 0.36), pixel / vec2(5.2, 4.0)), r = hash(vec2(floor(cell.x), seed));
        vec3 inner = mix(vec3(0.10, 0.13, 0.15), vec3(0.36, 0.33, 0.28), r * noise(at * 2.0));
        color = mix(color * 0.92, inner, shop);
        glow = shop * uNight * mix(vec3(1.0, 0.72, 0.38), vec3(0.75, 0.88, 1.0), step(0.75, r)) * (0.35 + 0.65 * r) * 0.9;
        float awning = step(3.35, at.y) * step(at.y, 3.75);
        color = mix(color, mix(vec3(0.72, 0.18, 0.14), vec3(0.12, 0.42, 0.4), step(0.5, r)) * (0.85 + 0.3 * step(0.5, fract(at.x * 1.4))), awning);
      } else {
        vec2 cell = vec2(at.x, at.y - 4.0) / ROOM + vec2(0.5, 0.0), inside = fract(cell), soft = pixel / ROOM;
        float far = smoothstep(0.18, 0.6, max(soft.x, soft.y)), r = hash(floor(cell) + seed);
        float glass = pane(inside, vec2(0.5, 0.52), vec2(0.3, 0.3), soft), frame = pane(inside, vec2(0.5, 0.52), vec2(0.345, 0.345), soft);
        float rail = pane(inside, vec2(0.5, 0.2), vec2(0.4, 0.13), soft) * (0.55 + 0.45 * step(0.5, fract(at.x * 5.0)));
        float shade = smoothstep(0.62, 0.82, inside.y) * glass;                      // the balcony above
        vec3 pane_ = mix(mix(vec3(0.16, 0.24, 0.29), uHorizon * 0.55, 0.35 + 0.3 * inside.y), vec3(0.78, 0.74, 0.66), step(0.66, r) * step(inside.x, 0.36 + 0.4 * fract(r * 7.0)));
        vec3 near = mix(mix(color, color * 1.12 + 0.03, frame), pane_ * (1.0 - 0.45 * shade), glass);
        near = mix(near, color * 0.7, rail * 0.75);
        color = mix(near, mix(color, vec3(0.3, 0.36, 0.4), 0.33), far);
        float lit = step(0.56, fract(r * 13.7));
        vec3 warm = mix(vec3(1.0, 0.68, 0.34), vec3(1.0, 0.88, 0.66), fract(r * 3.1));
        glow = uNight * mix(glass * lit * (0.45 + 0.55 * fract(r * 5.3)) * warm, vec3(0.15, 0.11, 0.07), far);
      }
    } else if ${is('plaster')} {
      color *= 0.86 + 0.24 * fbm(at * 0.45) + 0.05 * noise(at * 5.0);
      color *= 1.0 - 0.16 * smoothstep(1.2, 0.0, at.y) * noise(vec2(at.x * 1.7, 2.0));   // damp near the ground
    } else if ${is('roof')} {
      float row = at.y / 0.34, shift = mod(floor(row), 2.0) * 0.5, fade = 1.0 - smoothstep(0.06, 0.34, max(pixel.x, pixel.y));
      vec2 inside = vec2(fract(at.x / 0.3 + shift), fract(row));
      float r = hash(vec2(floor(at.x / 0.3 + shift), floor(row)));
      color *= 1.0 + fade * ((r - 0.5) * 0.3 - 0.35 * smoothstep(0.35, 0.0, inside.y) - 0.18 * abs(inside.x - 0.5));
    } else if ${is('lamp')} {
      glow = color * uNight * 1.7;
    } else if ${is('asphalt')} {
      color *= 0.88 + 0.2 * noise(at * 9.0) + 0.1 * fbm(at * 0.4);
      float dash = line(at.y - 5.0, 0.07, pixel.y) * step(fract(at.x / 6.0), 0.5), side = line(abs(at.y - 5.0) - 4.6, 0.06, pixel.y);
      color = mix(color, vec3(0.82, 0.8, 0.72), max(dash, side) * 0.8);
    } else if ${is('leaves')} {
      color *= 0.8 + 0.4 * noise(at * 3.0 + vSurface.zy);
    } else if ${is('stripes')} {
      color = mix(color, vec3(0.93, 0.9, 0.83), smoothstep(-pixel.x, pixel.x, abs(fract(at.x / 0.8) - 0.5) - 0.25));
    } else if ${is('glass')} {
      vec2 inside = fract(at / vec2(1.6, 2.2));
      float bar = max(line(min(inside.x, 1.0 - inside.x), 0.03, pixel.x / 1.6), line(min(inside.y, 1.0 - inside.y), 0.025, pixel.y / 2.2));
      color = mix(mix(color, uHorizon * 0.8, 0.25 + 0.03 * at.y), vec3(0.85), bar);
      glow = (1.0 - bar) * uNight * vec3(0.55, 0.42, 0.26);
    }
    return color;
  }
`

/** Lambert light on vertex colours, with patterns, lights that come on at dusk, and leaves that move in the wind. */
export function createSurfaceMaterial(doubleSided = false) {
  const material = new MeshLambertMaterial({ vertexColors: true, side: doubleSided ? DoubleSide : FrontSide })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 surface; varying vec3 vSurface; uniform float uTime;`)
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
      .replace('#include <common>', `#include <common>\n${commonGlsl}\n${patternGlsl}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 lampGlow; diffuseColor.rgb = surfaceColor(diffuseColor.rgb, lampGlow);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += lampGlow;')
  }
  return material
}

/** Sand and grass: grain and tufts up close, large soft patches from afar, and wet sand by the water. */
export function createLandMaterial() {
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPlace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = (modelMatrix * vec4(position, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vPlace;\n${commonGlsl}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        vec2 at = vPlace.xz;
        float pixel = max(fwidth(at.x), fwidth(at.y)), close = 1.0 - smoothstep(0.02, 0.16, pixel), middle = 1.0 - smoothstep(0.2, 1.2, pixel);
        float grass = smoothstep(-0.02, 0.12, diffuseColor.g - diffuseColor.r);
        float grain = noise(at * 34.0) - 0.5, tufts = noise(at * vec2(9.0, 7.0)) - 0.5, ripples = sin(at.y * 7.0 + 5.0 * noise(at * 0.7)) * 0.5;
        diffuseColor.rgb *= 1.0 + close * mix(grain * 0.16 + ripples * 0.045, grain * 0.3, grass) + middle * grass * tufts * 0.34 + (fbm(at * 0.07) - 0.47) * mix(0.16, 0.6, grass);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.6, 0.6), (1.0 - grass) * smoothstep(0.75, 0.25, vPlace.y + 0.25 * noise(at * 0.35)));`)
  }
  return material
}

export const landMaterial = createLandMaterial()
export const surfaceMaterial = createSurfaceMaterial()
export const leafMaterial = createSurfaceMaterial(true)

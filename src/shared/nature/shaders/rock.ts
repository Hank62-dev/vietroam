import { MeshStandardMaterial } from 'three'
import { surfacesGlsl } from '../lib/surfaces'
import { bayUniforms, commonGlsl, outdoorsGlsl } from './common'

/** Reads a photographed rock from two sides and from above, so that no wall of any direction draws it out into streaks. */
const aroundGlsl = /* glsl */ `
  varying vec3 vAir, vOut;
  uniform sampler2D uFoam;
  ${surfacesGlsl}
  struct Rock { vec3 color; vec3 bump; float rough; };
  /** Colour in relation to its average, and the slope of the relief in the axes of the world. */
  Rock rock(vec3 at, vec3 out_, float size, float layer, vec3 mean) {
    vec3 weight = pow(abs(out_), vec3(5.0)); weight /= weight.x + weight.y + weight.z;
    Rock sum = Rock(vec3(0.0), vec3(0.0), 0.0);
    vec2 uvs[3] = vec2[](at.zy / size, at.xy / size, at.xz / size);
    vec2 dx[3] = vec2[](dFdx(uvs[0]), dFdx(uvs[1]), dFdx(uvs[2])), dy[3] = vec2[](dFdy(uvs[0]), dFdy(uvs[1]), dFdy(uvs[2]));
    for (int i = 0; i < 3; i++) {
      float w = weight[i]; if (w < 0.04) continue;
      vec3 relief = textureGrad(uReliefs, vec3(uvs[i], layer), dx[i], dy[i]).xyz; vec2 slope = relief.xy * 2.0 - 1.0;
      sum.color += textureGrad(uColours, vec3(uvs[i], layer), dx[i], dy[i]).rgb / mean * w;
      sum.bump += (i == 0 ? vec3(0.0, slope.y, slope.x) : i == 1 ? vec3(slope, 0.0) : vec3(slope.x, 0.0, slope.y)) * w;
      sum.rough += relief.z * w;
    }
    return sum;
  }
`

/** `color` sets diffuseColor, bump and shine; `light` may change outgoingLight before lamps and air are added. */
export function createRock(key: string, color: string, light = '') {
  const material = new MeshStandardMaterial({ fog: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAir, vOut;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAir = (modelMatrix * vec4(position, 1.0)).xyz; vOut = mat3(modelMatrix) * normal;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${commonGlsl}\n${aroundGlsl}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 out_ = normalize(vOut), bump = vec3(0.0); float shine = 0.9;\n${color}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(shine, 0.05, 1.0);')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(bump, 0.0)).xyz);')
      .replace('#include <opaque_fragment>', `${light}\n${outdoorsGlsl}`)
  }
  material.customProgramCacheKey = () => `rock ${key}`
  return material
}

/** Limestone towers in the sea: grey walls with dark and ochre streaks of old rain, a bleached foot, and green on every ledge. */
export const createKarstMaterial = (green = 1) => createRock(`karst ${green}`, /* glsl */ `
  float away = distance(vAir, cameraPosition);
  Rock near = rock(vAir, out_, 9.0, KARST, KARST_MEAN), wide = rock(vAir + 31.0, out_, 41.0, KARST, KARST_MEAN);
  vec2 flat_ = vec2(vAir.x + vAir.z * 0.35, vAir.z - vAir.x * 0.35);
  // Rain runs straight down, so its traces hardly change with the height.
  float streak = noise(vec2(flat_.x * 0.42 + flat_.y * 0.37, vAir.y * 0.035)), fine = noise(vec2(flat_.x * 1.9 - flat_.y * 1.6, vAir.y * 0.11)), patches_ = fbm(vec2(flat_.x * 0.05 + 3.0, vAir.y * 0.07 + flat_.y * 0.05));
  vec3 color = mix(vec3(0.235, 0.232, 0.215), vec3(0.42, 0.405, 0.36), smoothstep(0.3, 0.7, patches_));
  color = mix(color, vec3(0.40, 0.27, 0.15), 0.55 * smoothstep(0.56, 0.8, noise(vec2(flat_.x * 0.11 + 9.0, vAir.y * 0.05 + flat_.y * 0.12))));
  color *= mix(1.0, 0.36, smoothstep(0.5, 0.82, streak * 0.75 + fine * 0.35));
  // The photographs show coloured veins; only their light and dark is of use here.
  vec3 grain = mix(vec3(dot(near.color, vec3(0.3, 0.5, 0.2))), near.color, 0.3), broad = mix(vec3(dot(wide.color, vec3(0.3, 0.5, 0.2))), wide.color, 0.4), pits = vec3(smoothstep(0.18, 0.62, noise(flat_ * 2.7 + vAir.y * vec2(2.1, 1.3)) * 0.6 + noise(flat_ * 7.0 - vAir.y * 5.0) * 0.4));
  color *= mix(vec3(1.0), grain, 0.8 * smoothstep(420.0, 60.0, away)) * mix(vec3(1.0), broad, 0.6) * mix(vec3(1.0), 0.62 + 0.5 * pits, smoothstep(70.0, 15.0, away));
  bump = near.bump * 0.95 * smoothstep(300.0, 40.0, away) + wide.bump * 0.8;
  // The foot: bleached above, black with oysters and weed where the tide comes and goes
  float tide = vAir.y + 0.5 * noise(flat_ * 0.9);
  color = mix(color, vec3(0.47, 0.44, 0.37) * near.color, 0.55 * smoothstep(4.2, 2.2, tide) * smoothstep(0.9, 1.8, tide));
  color = mix(color, vec3(0.045, 0.048, 0.036) * near.color, smoothstep(1.35, 0.75, tide)); shine = mix(0.9, 0.42, smoothstep(0.9, 0.2, tide));
  // Whatever holds on to the ledges, and hangs down from them
  float hold = out_.y + 0.45 * (fbm(vAir.xz * 0.16 + vAir.y * 0.11) - 0.5) + 0.22 * (near.color.g - 0.9), green = smoothstep(0.20, 0.42, hold) * smoothstep(2.6, 5.0, vAir.y);
  green = max(green, 0.75 * smoothstep(0.60, 0.74, noise(vec2(flat_.x * 0.2 + 40.0, vAir.y * 0.075))) * smoothstep(-0.15, 0.2, out_.y) * smoothstep(5.0, 9.0, vAir.y));
  vec3 leaves = texture2D(uFoam, vAir.xz * 0.05 + vAir.y * 0.03).b * vec3(0.05, 0.075, 0.018) + vec3(0.028, 0.050, 0.014);
  green *= ${green.toFixed(2)};
  color = mix(color, leaves * (0.65 + 0.7 * noise(flat_ * 1.4 + vAir.y)), green); shine = mix(shine, 0.85, green);
  diffuseColor.rgb = max(color, 0.0);`)

/** Dripstone in the light of hidden lamps. `light` may take away what is left of the day. */
export const createCavern = (light = '') => createRock(`cavern ${light.length}`, /* glsl */ `
  Rock near = rock(vAir, out_, 5.5, CAVERN, CAVERN_MEAN), wide = rock(vAir + 13.0, out_, 21.0, KARST, KARST_MEAN);
  float flow = noise(vec2(vAir.x * 1.3 + vAir.z * 1.1, vAir.y * 0.16)), damp = smoothstep(0.55, 0.8, noise(vAir.xz * 0.23 + vAir.y * 0.15));
  vec3 color = mix(vec3(0.33, 0.27, 0.19), vec3(0.56, 0.48, 0.36), flow) * mix(vec3(1.0), near.color, 0.75) * mix(vec3(1.0), wide.color, 0.45);
  color = mix(color, vec3(0.30, 0.17, 0.08), 0.4 * smoothstep(0.6, 0.85, noise(vAir.zy * 0.31 + 8.0)));
  bump = near.bump * 0.8 + wide.bump * 0.7;
  float floor_ = smoothstep(0.75, 0.95, out_.y);
  color = mix(color, vec3(0.15, 0.115, 0.08) * near.color, floor_ * 0.7);
  shine = mix(0.62, 0.26, damp);
  diffuseColor.rgb = max(color, 0.0);`, light)

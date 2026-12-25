import { createRock } from '@/shared/nature/shaders/rock'
import { MOUTHS } from '../lib/cave'

const mouth = (i: 0 | 1) => `vec3(${MOUTHS[i].at.map((value) => value.toFixed(1)).join(', ')})`

/** Dripstone in the light of hidden lamps. The sun only comes in through the mouths, and none of it is left where `inside` is 1. */
export const createCavernMaterial = () => createRock('cavern', /* glsl */ `
  Rock near = rock(vAir, out_, 5.5, CAVERN, CAVERN_MEAN), wide = rock(vAir + 13.0, out_, 21.0, KARST, KARST_MEAN);
  float flow = noise(vec2(vAir.x * 1.3 + vAir.z * 1.1, vAir.y * 0.16)), damp = smoothstep(0.55, 0.8, noise(vAir.xz * 0.23 + vAir.y * 0.15));
  vec3 color = mix(vec3(0.33, 0.27, 0.19), vec3(0.56, 0.48, 0.36), flow) * mix(vec3(1.0), near.color, 0.75) * mix(vec3(1.0), wide.color, 0.45);
  color = mix(color, vec3(0.30, 0.17, 0.08), 0.4 * smoothstep(0.6, 0.85, noise(vAir.zy * 0.31 + 8.0)));
  bump = near.bump * 0.8 + wide.bump * 0.7;
  float floor_ = smoothstep(0.75, 0.95, out_.y);
  color = mix(color, vec3(0.15, 0.115, 0.08) * near.color, floor_ * 0.7);
  shine = mix(0.62, 0.26, damp);
  diffuseColor.rgb = max(color, 0.0);`, /* glsl */ `
  float inside = smoothstep(0.0, 1.0, (min(distance(vAir, ${mouth(0)}), distance(vAir, ${mouth(1)})) - 8.0) / 24.0);
  outgoingLight = mix(outgoingLight, diffuseColor.rgb * uAmbient * 0.05, inside);`)

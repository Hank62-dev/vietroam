import { createCavern } from '@/shared/nature/shaders/rock'
import { MOUTHS } from '../lib/cave'

const mouth = (i: 0 | 1) => `vec3(${MOUTHS[i].at.map((value) => value.toFixed(1)).join(', ')})`

/** The sun only comes in through the mouths, and none of it is left where `inside` is 1. */
export const createCavernMaterial = () => createCavern(/* glsl */ `
  float inside = smoothstep(0.0, 1.0, (min(distance(vAir, ${mouth(0)}), distance(vAir, ${mouth(1)})) - 8.0) / 24.0);
  outgoingLight = mix(outgoingLight, diffuseColor.rgb * uAmbient * 0.05, inside);`)

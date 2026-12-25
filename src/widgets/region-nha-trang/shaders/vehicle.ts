import { MeshStandardMaterial, ShaderMaterial, AdditiveBlending } from 'three'
import { bayUniforms, commonGlsl, outdoorsGlsl } from '@/shared/nature/shaders/common'

/** Lacquer, rubber, chrome, glass and lamps in one material: vehicles.py wrote into each point what it is. The colour of an instance is its coat. */
export function createVehicleMaterial() {
  const material = new MeshStandardMaterial({ vertexColors: true, fog: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 uv1; varying vec3 vAir, vKind; varying vec3 vCoat, vOwn;')
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        vKind = vec3(uv.x, 1.0 - uv.y, floor(uv1.x * 8.0 + 0.5)); vOwn = color.rgb; vCoat = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
          vCoat = instanceColor.rgb;
        #endif`)
      .replace('#include <project_vertex>', /* glsl */ `#include <project_vertex>
        vec4 inWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          inWorld = instanceMatrix * inWorld;
        #endif
        vAir = (modelMatrix * inWorld).xyz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAir, vKind, vCoat, vOwn;\n${commonGlsl}`)
      .replace('#include <color_fragment>', 'int role = int(vKind.z + 0.5); diffuseColor.rgb = vOwn * (role == 1 ? vCoat : vec3(1.0));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vKind.x, 0.04, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(vKind.y, 0.0, 1.0);')
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        float dim = clamp(uNight, 0.0, 1.0);
        if (role == 2) totalEmissiveRadiance += vec3(1.0, 0.93, 0.8) * mix(0.5, 5.0, dim);
        else if (role == 3) totalEmissiveRadiance += vec3(1.0, 0.03, 0.02) * mix(0.03, 1.1, dim);
        else if (role == 4) totalEmissiveRadiance += vec3(1.0, 0.86, 0.62) * 0.16 * dim;
        else if (role == 6) totalEmissiveRadiance += vec3(1.0, 0.62, 0.24) * mix(0.75, 5.5, dim);
        else if (role == 5) totalEmissiveRadiance += vec3(1.0, 0.36, 0.04) * mix(0.7, 1.3, dim);`)
      .replace('#include <opaque_fragment>', outdoorsGlsl)
  }
  material.customProgramCacheKey = () => 'vehicle'
  return material
}

/** What the head lamps throw on the road at night. A flat quad, 0 to 1 in front of the vehicle. */
export const createBeamMaterial = () => new ShaderMaterial({
  uniforms: bayUniforms, transparent: true, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: 'varying vec2 vAt; void main() { vAt = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `varying vec2 vAt; uniform float uNight;
    void main() {
      float wide = 0.12 + 0.3 * vAt.y, across = (vAt.x - 0.5) / wide, glow = exp(-across * across * 2.2) * smoothstep(0.0, 0.12, vAt.y) * pow(max(1.0 - vAt.y, 0.0), 1.6);
      gl_FragColor = vec4(vec3(1.0, 0.88, 0.68) * glow * 0.42 * clamp(uNight, 0.0, 1.0), 1.0);
    }`,
})

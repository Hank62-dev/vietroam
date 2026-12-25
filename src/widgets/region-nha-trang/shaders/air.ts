import type { MeshStandardMaterial } from 'three'
import { bayUniforms, commonGlsl } from './common'

/** Puts the air of the bay between the eye and a material that comes with its own picture. Instances may bring a colour each. */
export function inAir(material: MeshStandardMaterial, { sway = 0 } = {}) {
  material.fog = false
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAir; uniform float uTime;')
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        ${sway ? `{
          vec3 root = vec3(modelMatrix[3]);
          #ifdef USE_INSTANCING
            root += instanceMatrix[3].xyz;
          #endif
          float high = max(position.y, 0.0), gust = 0.6 + 0.4 * sin(uTime * 0.5 + root.x * 0.05);
          transformed.xz += ${sway.toFixed(3)} * high * high * gust * vec2(sin(uTime * 1.3 + root.x + position.x), cos(uTime * 1.1 + root.z + position.z));
        }` : ''}`)
      .replace('#include <project_vertex>', /* glsl */ `#include <project_vertex>
        vec4 inWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          inWorld = instanceMatrix * inWorld;
        #endif
        vAir = (modelMatrix * inWorld).xyz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAir;\n${commonGlsl}`)
      .replace('#include <opaque_fragment>', 'outgoingLight = throughAir(outgoingLight, vAir - cameraPosition, distance(vAir, cameraPosition));\n#include <opaque_fragment>')
  }
  material.customProgramCacheKey = () => `air ${sway}`
  return material
}

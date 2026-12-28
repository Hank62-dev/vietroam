import { DoubleSide, MeshStandardMaterial, SRGBColorSpace, TextureLoader } from 'three'
import coloursUrl from '../assets/foliage.webp?url'
import holesUrl from '../assets/foliage-holes.webp?url'
import { late } from '@/shared/lib/order'
import { bayUniforms, commonGlsl, outdoorsGlsl } from './common'

/** Leaves on cards: they move in the wind, and the sun shines through them. With `grows`, copies far from the eye sink into the ground. */
function createFoliageMaterial(grows = 0) {
  const loader = new TextureLoader(), map = loader.load(coloursUrl), alphaMap = loader.load(holesUrl)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = alphaMap.anisotropy = 4
  const material = new MeshStandardMaterial({ map, alphaMap, alphaTest: 0.42, alphaToCoverage: true, vertexColors: true, side: DoubleSide, roughness: 0.62, fog: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float sway; varying vec3 vAir; uniform float uTime;')
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        vec4 root = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          root = instanceMatrix * root;
        #endif
        root = modelMatrix * root;
        float gust = 0.55 + 0.45 * sin(uTime * 0.45 + root.x * 0.06);
        transformed += sway * gust * vec3(sin(uTime * 1.5 + root.x * 0.8 + root.y), 0.7 * sin(uTime * 2.1 + root.z * 0.9 + root.x), cos(uTime * 1.3 + root.z * 0.7));
        ${grows ? `transformed.y *= 1.0 - smoothstep(${(grows * 0.62).toFixed(1)}, ${grows.toFixed(1)}, distance(root.xz, cameraPosition.xz));` : ''}`)
      .replace('#include <project_vertex>', /* glsl */ `#include <project_vertex>
        vec4 inWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          inWorld = instanceMatrix * inWorld;
        #endif
        vAir = (modelMatrix * inWorld).xyz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAir;\n${commonGlsl}`)
      // Both sides of a card belong to the same round crown, so its light does not flip.
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;')
      .replace('#include <opaque_fragment>', /* glsl */ `
        vec3 toEye = normalize(vAir - cameraPosition);
        outgoingLight += diffuseColor.rgb * vec3(1.15, 1.25, 0.45) * uSunColor * (0.05 + 0.22 * pow(max(dot(toEye, uSun), 0.0), 3.0)) * uDay;
        ${outdoorsGlsl}`)
  }
  material.customProgramCacheKey = () => `foliage ${grows}`
  return late(material, 1)
}

export const GRASS_REACH = 19
export const foliageMaterial = createFoliageMaterial(), grassMaterial = createFoliageMaterial(GRASS_REACH)

import { BackSide, ShaderMaterial } from 'three'
import { bayUniforms, commonGlsl } from './common'

export const createSkyMaterial = () => new ShaderMaterial({
  uniforms: bayUniforms,
  side: BackSide,
  depthWrite: false,
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = position;
      // The dome follows the camera and sits at the far plane.
      vec4 clip = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
      gl_Position = clip.xyww;
    }`,
  fragmentShader: /* glsl */ `
    ${commonGlsl}
    varying vec3 vDir;
    void main() {
      vec3 dir = normalize(vDir), color = skyColor(dir);
      if (dir.y > 0.015) {
        vec2 p = dir.xz / (dir.y + 0.12) * 1.1 + uTime * 0.004;
        float density = smoothstep(0.47, 0.78, fbm(p)), lit = fbm(p + uSun.xz * 0.22);
        vec3 cloud = mix(vec3(1.0, 0.96, 0.9), vec3(0.62, 0.68, 0.74), smoothstep(0.35, 0.75, lit));
        color = mix(color, cloud, density * 0.85 * smoothstep(0.015, 0.16, dir.y));
      }
      color += uSunColor * 6.0 * smoothstep(0.9994, 0.9998, dot(dir, uSun));
      gl_FragColor = vec4(color, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})

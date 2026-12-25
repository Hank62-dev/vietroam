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
        float cover = density * 0.85 * smoothstep(0.015, 0.16, dir.y);
        if (uNight > 0.0) {
          vec3 cell = dir * 150.0, id = floor(cell);
          float luck = hash(id.xy + id.z * 7.3), away = length(fract(cell) - 0.5);
          float star = step(0.985, luck) * smoothstep(0.32, 0.0, away) * (0.6 + 0.4 * sin(uTime * 2.0 + luck * 900.0));
          color += vec3(0.85, 0.92, 1.0) * star * uNight * uNight * smoothstep(0.02, 0.3, dir.y) * (1.0 - cover);
        }
        color = mix(color, mix(uCloud, uShade, smoothstep(0.35, 0.75, lit)), cover);
      }
      // The moon is a pale disc, and larger than life.
      float toLight = dot(dir, uSun);
      color += mix(uSunColor * 6.0 * smoothstep(0.9994, 0.9998, toLight), vec3(0.95, 0.96, 0.9) * smoothstep(0.99925, 0.9994, toLight), step(0.5, uNight));
      gl_FragColor = vec4(color, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})

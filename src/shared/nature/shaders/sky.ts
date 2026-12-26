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
    uniform vec3 uTrueSun;
    void main() {
      vec3 dir = normalize(vDir), color = skyColor(dir);
      if (cameraPosition.y < -0.1) {
        color = fromBelow(dir);
        gl_FragColor = vec4(max(color, 0.0), 1.0);
        return;
      }
      float clear = mix(textureLod(uSkyBefore, skyUv(dir), 0.0).a, textureLod(uSky, skyUv(dir), 0.0).a, uSkyBlend) * (1.0 - uRain);
      if (uNight > 0.0 && dir.y > 0.0) {
        vec3 cell = dir * 190.0, id = floor(cell);
        float luck = hash(id.xy + id.z * 7.3), away = length(fract(cell) - 0.5);
        color += vec3(0.8, 0.9, 1.0) * step(0.988, luck) * smoothstep(0.3, 0.0, away) * (0.7 + 0.3 * sin(uTime * 2.0 + luck * 900.0)) * uNight * uNight * clear * fract(luck * 1731.0);
      }
      // The disc of the sun is half a degree wide and darker at its edge.
      float off = acos(clamp(dot(dir, uTrueSun), -1.0, 1.0)) / 0.0062;
      if (off < 1.0 && dir.y > -0.004) color += uSunColor * 60.0 * sqrt(1.0 - off * off * 0.7) * clear;
      float moon = acos(clamp(dot(dir, uSun), -1.0, 1.0)) / 0.0085;
      if (uNight > 0.4) color += vec3(0.8, 0.82, 0.78) * smoothstep(1.0, 0.9, moon) * (0.75 + 0.35 * noise(dir.xy * 420.0)) * uNight * clear;
      gl_FragColor = vec4(color, 1.0);
    }`,
})

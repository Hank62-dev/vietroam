import { ShaderMaterial } from 'three'
import { bayUniforms, noiseGlsl, wetGlsl } from './common'

const material = (vertexShader: string, fragmentShader: string) => new ShaderMaterial({
  uniforms: bayUniforms, transparent: true, depthWrite: false,
  vertexShader: `attribute vec4 seed; uniform float uTime; varying vec2 vCard; varying float vShow;\n${noiseGlsl}\n${wetGlsl}\n${vertexShader}`,
  fragmentShader: `uniform vec3 uAmbient; varying vec2 vCard; varying float vShow;\n${fragmentShader}`,
})

/** Streaks as long as a drop falls while the eye looks. The box of drops goes along with the eye, but the drops in it stay in the world. */
export const createDropMaterial = () => material(/* glsl */ `
  const vec3 BOX = vec3(26.0, 15.0, 26.0);
  void main() {
    vec3 fall = normalize(vec3(0.10 + 0.05 * sin(uTime * 0.3), -1.0, 0.05)) * (8.5 + 2.5 * seed.w);
    vec3 at = mod(seed.xyz * BOX + fall * uTime - cameraPosition, BOX) + cameraPosition - BOX * 0.5;
    vec3 toEye = cameraPosition - at; float away = length(toEye);
    // Never thinner than a pixel, or it would flicker; instead it grows fainter.
    float wide = max(0.0035, away * 0.0011);
    vec3 side = normalize(cross(fall, toEye)) * wide;
    vShow = step(seed.w, uRain) * step(roofHeight(at.xz), at.y) * smoothstep(0.5, 1.6, away) * smoothstep(13.0, 8.0, away) * step(0.0, cameraPosition.y);
    vCard = position.xy;
    gl_Position = vShow > 0.0 ? projectionMatrix * viewMatrix * vec4(at + side * position.x * 2.0 + fall * 0.042 * position.y, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  }`, /* glsl */ `
  void main() { gl_FragColor = vec4(uAmbient * 1.5, vShow * 0.5 * (1.0 - 2.0 * abs(vCard.x)) * smoothstep(0.5, 0.1, abs(vCard.y))); }`)

/** Where a drop lands, a few droplets jump up. */
export const createSplashMaterial = () => material(/* glsl */ `
  varying float vAge;
  void main() {
    float beat = uTime * (2.2 + seed.w) + seed.z * 7.0, turn = floor(beat);
    vAge = beat - turn;
    vec2 where_ = vec2(hash(seed.xy * 91.0 + turn), hash(seed.yx * 57.0 + turn + 11.0)) - 0.5;
    where_ *= 22.0 * (0.25 + 0.75 * seed.z);
    vec3 at = vec3(cameraPosition.x + where_.x, 0.0, cameraPosition.z + where_.y);
    at.y = roofHeight(at.xz);
    vShow = step(seed.w, uRain) * step(-50.0, at.y) * step(0.0, cameraPosition.y);
    vCard = position.xy;
    vec3 side = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
    at += side * position.x * 0.11 + vec3(0.0, (position.y + 0.5) * 0.07, 0.0);
    gl_Position = vShow > 0.0 ? projectionMatrix * viewMatrix * vec4(at, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  }`, /* glsl */ `
  varying float vAge;
  void main() {
    float up = vCard.y + 0.5, high = 3.2 * vAge * (1.0 - vAge), spray = 0.0;
    for (int i = 0; i < 5; i++) { float x = (float(i) - 2.0) * 0.19, y = high * (0.35 + 0.65 * fract(float(i) * 0.618 + 0.3)); x *= 0.5 + vAge; spray += smoothstep(0.085, 0.03, length(vec2(vCard.x - x, up - y))); }
    gl_FragColor = vec4(uAmbient * 1.7, vShow * 0.42 * min(spray, 1.0) * (1.0 - vAge));
  }`)

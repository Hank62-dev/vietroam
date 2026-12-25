import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial, Vector2, type Points, type WebGLRenderer } from 'three'
import type { Vec3 } from '@/shared/lib/world'
import { bayUniforms } from './common'

/** One small bulb: where, which colour, and its place in the row, which decides when the running light gets there. */
export interface Bulb { at: Vec3; color: string; turn: number; size?: number }

export function bulbPoints(bulbs: Bulb[]) {
  const geometry = new BufferGeometry(), color = new Color(), places = new Float32Array(bulbs.length * 3), tints = new Float32Array(bulbs.length * 3), kinds = new Float32Array(bulbs.length * 3)
  for (const [i, bulb] of bulbs.entries()) {
    places.set(bulb.at, i * 3)
    color.set(bulb.color).toArray(tints, i * 3)
    // The third number is by chance, but the same every time: when this one glitters.
    kinds.set([bulb.turn, bulb.size ?? 1, Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1], i * 3)
  }
  geometry.setAttribute('position', new BufferAttribute(places, 3))
  geometry.setAttribute('tint', new BufferAttribute(tints, 3))
  geometry.setAttribute('kind', new BufferAttribute(kinds, 3))
  return geometry
}

const size = new Vector2()
/** Glowing, glittering bulbs. `rainbow` 0 keeps the colour of each, 1 lets all colours run through them. */
export const createSparkle = (rainbow: number) => new ShaderMaterial({
  uniforms: { ...bayUniforms, uHigh: { value: 600 }, uRainbow: { value: rainbow } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  vertexShader: /* glsl */ `attribute vec3 tint, kind; uniform float uTime, uHigh, uNight, uRainbow; varying vec3 vTint; varying float vStar;
    void main() {
      vec4 at = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * at;
      float dark = clamp(uNight, 0.0, 1.0), run = pow(0.5 + 0.5 * sin(6.2832 * (kind.x - uTime * 0.55)), 3.0);
      // Each one flashes at its own moment.
      vStar = pow(0.5 + 0.5 * sin(uTime * (2.0 + 2.6 * kind.z) + kind.z * 61.0), 14.0);
      float show = mod(uTime / 7.0, 3.0), r = length(position.xy), a = atan(position.y, position.x) / 6.2832;
      float wave = show < 1.0 ? r * 0.035 - uTime * 0.22 : show < 2.0 ? a * 3.0 + uTime * 0.16 : floor(r / 5.0) * 0.23 + uTime * 0.11;
      vec3 all_ = 0.5 + 0.5 * cos(6.2832 * (wave + vec3(0.0, 0.33, 0.67)));
      vTint = mix(tint, all_ * all_ * 1.3, uRainbow * dark) * (0.5 + 0.75 * run + 1.6 * vStar) * mix(0.42, 1.5, dark);
      float wide = kind.y * mix(0.3, 0.62, dark) * (1.0 + 0.9 * vStar), pixels = wide * projectionMatrix[1][1] * uHigh * 0.5 / max(-at.z, 0.1);
      // Never smaller than two pixels: then it only gets fainter.
      vTint *= min(pixels / 2.0, 1.0);
      gl_PointSize = clamp(pixels, 2.0, 90.0);
    }`,
  fragmentShader: /* glsl */ `varying vec3 vTint; varying float vStar;
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0; float d = length(p);
      float core = exp(-d * d * 26.0) * 2.2, halo = pow(max(1.0 - d, 0.0), 2.6) * 0.42, rays = (exp(-abs(p.x) * 26.0) + exp(-abs(p.y) * 26.0)) * pow(max(1.0 - d, 0.0), 1.5) * vStar * 1.1;
      gl_FragColor = vec4(vTint * (core + halo + rays) + vec3(core * 0.16) * vTint, 1.0);
    }`,
})
/** The size of a point is in pixels, so it depends on the picture that is being drawn. */
export function sizeSparkle(this: Points, renderer: WebGLRenderer) {
  (this.material as ShaderMaterial).uniforms.uHigh!.value = renderer.getRenderTarget()?.height ?? renderer.getDrawingBufferSize(size).y
}

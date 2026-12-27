import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial } from 'three'
import { bayUniforms, commonGlsl } from '../shaders/common'

export const WATERY = { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const

/** Falling water: threads that get longer the faster they fall, torn at both sides. `at` holds metres across, metres fallen, and how close the edge is. */
export const falling = new ShaderMaterial({
  uniforms: bayUniforms, side: DoubleSide, ...WATERY,
  vertexShader: /* glsl */ `attribute vec3 way; varying vec3 vWay, vWorld; void main() { vWay = way; vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }`,
  fragmentShader: /* glsl */ `
    ${commonGlsl}
    varying vec3 vWay, vWorld;
    void main() {
      // Seconds since this drop left the edge
      float fell = sqrt(max(vWay.y, 0.0) * 0.2039 + 0.02), clock = fell - uTime;
      float wide = noise(vec2(vWay.x * 0.55, clock * 1.3)), threads = noise(vec2(vWay.x * 3.1, clock * 3.4)) * 0.6 + noise(vec2(vWay.x * 8.7 + 9.0, clock * 7.0)) * 0.4;
      float body = smoothstep(0.16, 0.62, threads * 0.75 + wide * 0.45 - 0.08), torn = smoothstep(0.0, 0.5, vWay.z - 0.3 * noise(vec2(vWay.y * 0.4, clock * 2.0 + vWay.x)));
      float cover = clamp(body * torn, 0.0, 1.0) * 0.93;
      vec3 light = mix(vec3(0.36, 0.40, 0.36), vec3(0.88, 0.9, 0.9), body * (0.55 + 0.45 * threads)) * (uSunColor * (0.18 + 0.3 * max(uSun.y, 0.0)) + uAmbient * 0.9);
      vec3 away = vWorld - cameraPosition;
      gl_FragColor = vec4(max(throughAir(light, away, length(away)), 0.0) * cover, cover);
    }`,
})

export type Row = readonly [x: number, z: number, outX: number, outZ: number, along: number, edge: number]
/** A curtain that falls from each point of a line, bending outwards on its way. */
export function curtains(lines: { points: Row[]; top: number; foot: number; throw_: number }[]) {
  const at: number[] = [], way: number[] = [], index: number[] = [], DOWN = 14
  for (const { points, top, foot, throw_ } of lines) {
    const first = at.length / 3
    for (const [x, z, ox, oz, along, edge] of points) for (let k = 0; k <= DOWN; k++) {
      const fell = (k / DOWN) ** 1.5 * (top - foot), out = 0.1 + throw_ * Math.sqrt(fell / (top - foot))
      at.push(x + ox * out, top - fell, z + oz * out); way.push(along, fell, edge)
    }
    for (let i = 0; i + 1 < points.length; i++) for (let k = 0; k < DOWN; k++) { const a = first + i * (DOWN + 1) + k, b = a + DOWN + 1; index.push(a, a + 1, b, b, a + 1, b + 1) }
  }
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3)).setAttribute('way', new BufferAttribute(new Float32Array(way), 3))
  geometry.setIndex(index)
  return geometry
}

import { useLayoutEffect, useRef } from 'react'
import { Color, Object3D, ShaderMaterial, type InstancedMesh } from 'three'
import { PoolLights } from '@/features/daylight'
import { LAYER } from '@/shared/config/scene'
import { LANTERNS, POOLS } from '../lib/lanterns'
import { bayUniforms } from '@/shared/nature/shaders/common'

/** Paper on ribs around a small lamp: brightest where one looks straight at it. */
const paper = new ShaderMaterial({
  uniforms: bayUniforms,
  vertexShader: /* glsl */ `varying vec3 vRound, vPaint, vSide; varying float vFacing;
    void main() {
      vRound = position * 2.0; vPaint = instanceColor;
      vec3 out_ = normalize(mat3(modelMatrix) * normal), at = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
      vSide = out_; vFacing = max(dot(out_, normalize(cameraPosition - at)), 0.0);
      gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
    }`,
  fragmentShader: /* glsl */ `varying vec3 vRound, vPaint, vSide; varying float vFacing;
    uniform float uNight; uniform vec3 uSun, uSunColor, uAmbient;
    void main() {
      float width = max(fwidth(vRound.y) * 7.0, 0.001), rib = smoothstep(0.12 + width, 0.12, abs(fract(vRound.y * 7.0) - 0.5)) * (1.0 - smoothstep(0.3, 1.0, width)), cap = step(0.9, abs(vRound.y));
      vec3 paint = mix(vPaint * vPaint, vec3(0.05, 0.03, 0.02), cap), light = uAmbient + uSunColor * max(dot(normalize(vSide), uSun) * 0.6 + 0.4, 0.0);
      float glow = (0.16 + 0.95 * pow(vFacing, 2.0)) * (1.0 - 0.35 * rib) * (1.0 - cap) * (1.15 - 0.35 * vRound.y);
      gl_FragColor = vec4(paint * light * (1.0 - 0.2 * rib) + mix(paint, vec3(1.0, 0.62, 0.25), 0.3 * vFacing) * glow * 1.5 * clamp(uNight * 1.6, 0.0, 1.0), 1.0);
    }`,
})

/** Lanterns over the food stalls and the night market, and the light of the town. They come on by themselves at dusk. */
export function Lanterns() {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const thing = new Object3D(), color = new Color()
    for (const [i, { position, color: name }] of LANTERNS.entries()) {
      thing.position.set(...position)
      thing.scale.set(0.34, 0.4, 0.34)
      thing.updateMatrix()
      mesh.current!.setMatrixAt(i, thing.matrix)
      mesh.current!.setColorAt(i, color.set(name))
    }
    mesh.current!.computeBoundingSphere()
  }, [])
  return (
    <>
      <group name={LAYER.modern}>
        <instancedMesh ref={mesh} args={[undefined, paper, LANTERNS.length]}><sphereGeometry args={[0.5, 24, 16]} /></instancedMesh>
      </group>
      {/* Not in the group: the number of lights must not change. */}
      <PoolLights pools={POOLS} />
    </>
  )
}

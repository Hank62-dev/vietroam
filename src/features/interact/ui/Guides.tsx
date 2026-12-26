import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, Color, DoubleSide, ShaderMaterial, type Group } from 'three'
import type { Interactable } from '@/entities/interactable'
import { playerView } from '@/entities/player'
import { useSession } from '@/entities/session'
import { LAYER } from '@/shared/config/scene'

const HEIGHT = 16
/** Metres. */
const ARRIVED = 3.2

const time = { value: 0 }
const createGlow = () => new ShaderMaterial({
  uniforms: { uTime: time, uColor: { value: new Color('#ffd27a') } },
  transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
  vertexShader: /* glsl */ `
    varying vec2 vUv; varying float vFacing;
    void main() {
      vUv = uv;
      // Grows with the distance, or it would be thinner than a pixel from the next zone.
      float away = length((modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz);
      vec3 size = vec3(max(1.0, away * 0.008), max(1.0, away * 0.012), 1.0);
      vec3 grown = position * size.xyx;
      grown.y += (size.y - 1.0) * ${(HEIGHT / 2).toFixed(1)};                   // the foot stays on the ground
      vec4 seen = modelViewMatrix * vec4(grown, 1.0);
      vec2 out_ = normalize(normalMatrix * normal).xz, eye = normalize(-seen.xz);
      vFacing = abs(dot(out_, eye));                               // soft at the sides, like light in mist
      gl_Position = projectionMatrix * seen;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime; uniform vec3 uColor; varying vec2 vUv; varying float vFacing;
    void main() {
      // At the edges of a triangle these run a little past 0 and 1, and a power of less than nothing is not a number.
      float rise = 0.75 + 0.25 * sin(vUv.y * 26.0 - uTime * 2.2);
      gl_FragColor = vec4(uColor, pow(max(1.0 - vUv.y, 0.0), 1.5) * pow(max(vFacing, 0.0), 2.5) * 0.3 * rise);
      #include <colorspace_fragment>
    }`,
})

/** Pillars of light over the things worth walking to. */
export function Guides({ targets }: { targets: readonly Interactable[] }) {
  const group = useRef<Group>(null), glow = useMemo(() => createGlow(), []), visible = useSession((state) => state.mode !== 'photo')
  // Real time: they keep shimmering whatever the game clock does.
  useFrame((_, delta) => {
    time.value += delta
    // Whoever has arrived needs no light any more, and it would only stand in the way.
    for (const pillar of group.current?.children ?? []) pillar.visible = Math.hypot(pillar.position.x - playerView.position.x, pillar.position.z - playerView.position.z) > ARRIVED
  })
  return (
    <group ref={group} name={LAYER.guides} visible={visible}>
      {targets.map(({ id, position: [x, y, z] }) => (
        <mesh key={id} position={[x, y + HEIGHT / 2, z]} material={glow} renderOrder={2} frustumCulled={false}>
          <cylinderGeometry args={[0.5, 0.5, HEIGHT, 20, 1, true]} />
        </mesh>
      ))}
    </group>
  )
}

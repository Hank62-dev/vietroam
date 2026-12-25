import type { Ref } from 'react'
import type { Group } from 'three'
import { PLAYER } from '@/shared/config/player'
import { LAYER } from '@/shared/config/scene'

/** Stand-in for the character until M4: a capsule with a nón lá and a camera, so that its front is clear. Feet at the origin, facing -z. */
export function Avatar({ ref }: { ref: Ref<Group> }) {
  const { height, radius } = PLAYER
  return (
    <group ref={ref} name={LAYER.avatar}>
      <mesh castShadow position-y={height / 2}>
        <capsuleGeometry args={[radius * 0.85, height - radius * 1.9, 6, 14]} />
        <meshLambertMaterial color="#c0392b" />
      </mesh>
      <mesh castShadow position-y={height + 0.02}>
        <coneGeometry args={[0.42, 0.28, 18]} />
        <meshLambertMaterial color="#ecd9a0" />
      </mesh>
      <mesh position={[0, 1.15, -0.3]}>
        <boxGeometry args={[0.26, 0.18, 0.16]} />
        <meshLambertMaterial color="#22282c" />
      </mesh>
    </group>
  )
}

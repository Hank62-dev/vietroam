import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { gameClock } from '@/shared/lib/game-clock'
import { merge } from '@/shared/lib/mesh-kit'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { HERD } from './layout'
import { elephantBody, elephantEar, elephantHead } from './models'

/** They stand and eat, flap their ears against flies, and swing their trunks. Nobody rides them. */
export function Elephants() {
  const herd = useRef<Group>(null), [body, bull, cow, ear] = useMemo(() => [elephantBody(), elephantHead(true), elephantHead(false), elephantEar()].map((pieces) => merge(pieces)), [])
  useFrame(() => {
    herd.current?.children.forEach((one, i) => {
      const time = gameClock.elapsed * 0.8 + i * 9, [, head] = one.children, [, left, right] = head!.children, flap = 0.5 + 0.35 * Math.sin(time * 1.9) * (0.5 + 0.5 * Math.sin(time * 0.31))
      one.rotation.z = 0.012 * Math.sin(time * 0.6)
      head!.rotation.set(0.07 * Math.sin(time * 0.5) - 0.05, 0.16 * Math.sin(time * 0.37), 0.035 * Math.sin(time * 0.6 + 1))
      left!.rotation.y = flap
      right!.rotation.y = Math.PI - flap
    })
  })
  return (
    <group ref={herd}>
      {HERD.map(({ at, yaw, size, tusks }, i) => (
        <group key={i} position={at} rotation-y={yaw} scale={size}>
          <mesh geometry={body} material={surfaceMaterial} castShadow receiveShadow />
          <group position={[0, 1.92, -1.32]}>
            <mesh geometry={tusks ? bull : cow} material={surfaceMaterial} castShadow receiveShadow />
            {[1, -1].map((side) => <mesh key={side} geometry={ear} material={surfaceMaterial} position={[side * 0.36, 0.14, -0.12]} castShadow />)}
          </group>
        </group>
      ))}
    </group>
  )
}

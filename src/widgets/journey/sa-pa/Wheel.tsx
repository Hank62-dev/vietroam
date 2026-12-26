import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Mesh } from 'three'
import { merge } from '@/shared/lib/mesh-kit'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { WHEEL } from './layout'
import { waterWheel } from './models'

/** The stream turns it. */
export function Wheel() {
  const mesh = useRef<Mesh>(null), geometry = useMemo(() => merge(waterWheel()), [])
  useFrame((_, delta) => { mesh.current!.rotation.z += Math.min(delta, 0.1) * 0.55 })
  return <mesh ref={mesh} geometry={geometry} material={surfaceMaterial} position={WHEEL} castShadow receiveShadow />
}

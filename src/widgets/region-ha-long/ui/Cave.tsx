import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { haLongLand } from '../lib/world-shape'
import { dripstone } from '../models/cave'
import { createCavernMaterial } from '../shaders/cavern'

/** Hang Sửng Sốt from the inside. Only drawn for a camera that may see into it. */
export function Cave() {
  const group = useRef<Group>(null), stones = useMemo(() => dripstone(), []), material = useMemo(() => createCavernMaterial(), [])
  useFrame(({ camera: { position: { x, z } } }) => { group.current!.visible = Math.hypot(x + 200, z + 160) < 210 })
  return (
    <group ref={group}>
      <mesh geometry={haLongLand.cave} material={material} receiveShadow />
      <mesh geometry={stones} material={material} receiveShadow />
    </group>
  )
}

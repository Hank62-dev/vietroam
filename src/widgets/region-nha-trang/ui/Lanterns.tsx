import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { Color, MeshBasicMaterial, Object3D, type InstancedMesh, type PointLight } from 'three'
import { LAYER } from '@/shared/config/scene'
import { LANTERNS } from '../lib/lanterns'
import { bayUniforms } from '../shaders/common'

const paper = new MeshBasicMaterial(), dark = new Color('#6b5a48'), lit = new Color('#ffffff')
/** Real light where people gather. The lamps themselves only glow. */
const POOLS = [[22, 5, 38.5, 26], [91, 5.2, 63, 40], [112, 5.2, 63, 40]] as const

/** Lanterns over the food stalls and the night market. They come on by themselves at dusk. */
export function Lanterns() {
  const mesh = useRef<InstancedMesh>(null), pools = useRef<(PointLight | null)[]>([])
  useLayoutEffect(() => {
    const lantern = new Object3D(), color = new Color()
    for (const [i, { position, color: name }] of LANTERNS.entries()) {
      lantern.position.set(...position)
      lantern.scale.set(0.34, 0.4, 0.34)
      lantern.updateMatrix()
      mesh.current!.setMatrixAt(i, lantern.matrix)
      mesh.current!.setColorAt(i, color.set(name))
    }
    mesh.current!.computeBoundingSphere()
  }, [])
  useFrame(() => {
    const on = Math.min(bayUniforms.uNight.value * 2, 1)
    paper.color.lerpColors(dark, lit, on).multiplyScalar(1 + on * 0.9)
    for (const [i, light] of pools.current.entries()) if (light) light.intensity = on * POOLS[i]![3]
  })
  return (
    <group name={LAYER.modern}>
      <instancedMesh ref={mesh} args={[undefined, paper, LANTERNS.length]}><sphereGeometry args={[0.5, 12, 8]} /></instancedMesh>
      {POOLS.map(([x, y, z], i) => <pointLight key={x} ref={(light) => { pools.current[i] = light }} position={[x, y, z]} color="#ffb765" distance={26} decay={1.6} />)}
    </group>
  )
}

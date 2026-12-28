import { useLayoutEffect, useRef } from 'react'
import { Object3D, type BufferGeometry, type InstancedMesh, type Material } from 'three'
import type { Vec3 } from '@/shared/lib/world'

export interface PlantSpot { at: Vec3; turn: number; scale: number }

const place = new Object3D()

/** One plant many times. With `shadow="only"` they are not seen themselves. */
export function Copies({ geometry, material, spots, shadow = true }: { geometry: BufferGeometry; material: Material; spots: readonly PlantSpot[]; shadow?: boolean | 'only' }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    for (const [i, { at, turn, scale }] of spots.entries()) {
      place.position.set(...at)
      place.rotation.set(0, turn, 0)
      place.scale.setScalar(scale)
      place.updateMatrix()
      mesh.current!.setMatrixAt(i, place.matrix)
    }
    mesh.current!.instanceMatrix.needsUpdate = true
    mesh.current!.computeBoundingSphere()
  }, [spots])
  useLayoutEffect(() => {
    if (shadow !== 'only') return
    const things = mesh.current!, { count } = things, nothing = () => {}
    things.onBeforeRender = () => { things.count = 0 }
    things.onAfterRender = () => { things.count = count }
    return () => { things.onBeforeRender = things.onAfterRender = nothing }
  }, [shadow, spots])
  return <instancedMesh ref={mesh} args={[geometry, material, spots.length]} castShadow={shadow !== false} receiveShadow />
}

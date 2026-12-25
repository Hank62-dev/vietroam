import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D, type InstancedMesh } from 'three'
import { createPalmGeometry } from '../lib/palm-geometry'
import { PALMS as SPOTS } from '../lib/palms'
import { leafMaterial } from '../shaders/surface'

/** Trunks lean and fronds move in the wind. */
export function Palms() {
  const mesh = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => createPalmGeometry(), [])

  useLayoutEffect(() => {
    if (!mesh.current) return
    const palm = new Object3D()
    for (const [i, spot] of SPOTS.entries()) {
      palm.position.set(...spot.position)
      palm.rotation.y = spot.turn
      palm.scale.setScalar(spot.scale)
      palm.updateMatrix()
      mesh.current.setMatrixAt(i, palm.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [])

  return (
    <instancedMesh ref={mesh} args={[geometry, leafMaterial, SPOTS.length]} castShadow receiveShadow />
  )
}

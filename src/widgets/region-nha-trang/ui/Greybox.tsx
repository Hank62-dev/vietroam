import { useLayoutEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Color, Object3D, TubeGeometry, Vector3, type InstancedMesh } from 'three'
import type { Block } from '@/shared/lib/world'
import { BLOCKS, CABLE_POINTS } from '../lib/layout'

const VISIBLE = BLOCKS.filter(({ hidden }) => !hidden)

/** All blocks of one shape in a single draw call. */
function Blocks({ shape }: { shape: Block['shape'] }) {
  const mesh = useRef<InstancedMesh>(null), blocks = useMemo(() => VISIBLE.filter((block) => block.shape === shape), [shape])
  useLayoutEffect(() => {
    if (!mesh.current) return
    const part = new Object3D(), color = new Color()
    for (const [i, { position: [x, y, z], size, rotation, color: name }] of blocks.entries()) {
      part.position.set(x, y + size[1] / 2, z)
      part.rotation.set(...(rotation ?? [0, 0, 0]))
      part.scale.set(...size)
      part.updateMatrix()
      mesh.current.setMatrixAt(i, part.matrix)
      mesh.current.setColorAt(i, color.set(name))
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [blocks])

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, blocks.length]} castShadow receiveShadow>
      {shape === 'box' ? <boxGeometry /> : <cylinderGeometry args={[0.5, 0.5, 1, 16]} />}
      <meshLambertMaterial />
    </instancedMesh>
  )
}

export function Greybox() {
  const wire = useMemo(() => new TubeGeometry(new CatmullRomCurve3(CABLE_POINTS.map((point) => new Vector3(...point))), 80, 0.09, 4), [])
  return (
    <>
      <Blocks shape="box" />
      <Blocks shape="cylinder" />
      {[-4, 4].map((x) => (
        <mesh key={x} geometry={wire} position-x={x}>
          <meshBasicMaterial color="#39434a" />
        </mesh>
      ))}
    </>
  )
}

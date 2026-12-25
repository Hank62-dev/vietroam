import { useLayoutEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Color, Object3D, TubeGeometry, Vector3, type InstancedMesh } from 'three'
import { LAYER } from '@/shared/config/scene'
import type { Block } from '@/shared/lib/world'
import { BLOCKS, CABLE_POINTS } from '../lib/layout'

const pick = (shape: Block['shape'], modern: boolean) => BLOCKS.filter((block) => !block.hidden && block.shape === shape && !!block.modern === modern)
const OLD = { box: pick('box', false), cylinder: pick('cylinder', false) }, NEW = { box: pick('box', true), cylinder: pick('cylinder', true) }

/** All blocks of one shape in a single draw call. */
function Blocks({ shape, blocks }: { shape: Block['shape']; blocks: Block[] }) {
  const mesh = useRef<InstancedMesh>(null)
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
      <Blocks shape="box" blocks={OLD.box} />
      <Blocks shape="cylinder" blocks={OLD.cylinder} />
      <group name={LAYER.modern}>
        <Blocks shape="box" blocks={NEW.box} />
        <Blocks shape="cylinder" blocks={NEW.cylinder} />
        {[-4, 4].map((x) => (
          <mesh key={x} geometry={wire} position-x={x}>
            <meshBasicMaterial color="#39434a" />
          </mesh>
        ))}
      </group>
    </>
  )
}

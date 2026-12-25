import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D, type BufferGeometry, type InstancedMesh } from 'three'
import { useQuality } from '@/entities/settings'
import { ball } from '@/shared/lib/mesh-kit'
import { WOODS, type Tree } from '../lib/forest'
import { surfaceMaterial } from '../shaders/surface'

function Wood({ trees, crown, share }: { trees: Tree[]; crown: BufferGeometry; share: number }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const tree = new Object3D(), dark = new Color('#33602b'), light = new Color('#6f9c3f'), color = new Color()
    for (const [i, { at: [x, y, z], size, shade }] of trees.entries()) {
      tree.position.set(x, y + size * 0.35, z)
      tree.rotation.y = shade * 9
      tree.scale.set(size, size * (0.8 + shade * 0.5), size)
      tree.updateMatrix()
      mesh.current!.setMatrixAt(i, tree.matrix)
      mesh.current!.setColorAt(i, color.lerpColors(dark, light, shade))
    }
    mesh.current!.computeBoundingSphere()
  }, [trees])
  return <instancedMesh ref={mesh} args={[crown, surfaceMaterial, trees.length]} count={Math.round(trees.length * share)} />
}

/** Tree crowns that give the hills a rough, green edge. Too far away for trunks. */
export function Forest() {
  const share = useQuality() === 'high' ? 1 : 0.35, crown = useMemo(() => ball(1, '#ffffff', { scale: [1, 0.8, 1], fade: '#ffffff', surface: 'plaster' }, 6), [])
  return WOODS.map((trees, i) => <Wood key={i} trees={trees} crown={crown} share={share} />)
}

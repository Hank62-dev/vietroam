import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D, Vector2, type InstancedMesh } from 'three'
import { noise2 } from '@/shared/lib/noise'
import { tuft } from './models/foliage'
import { grassMaterial, GRASS_REACH } from './shaders/foliage'

const place = new Object3D(), paint = new Color()
/** Something other than grass: its colour in relation to grass, and its height in metres. */
export type Blades = (x: number, z: number) => { paint: readonly [number, number, number]; tall: number } | null
const CELL = 0.46, seen = new Vector2(Infinity, Infinity)
/** Blades of grass around the eye. They come up as one gets near, and are put down anew when it has moved on. */
export function Grass({ grows, height, blades }: { blades?: Blades; grows: (x: number, z: number) => boolean; height: (x: number, z: number) => number }) {
  const mesh = useRef<InstancedMesh>(null), geometry = useMemo(() => tuft(), []), room = Math.ceil(Math.PI * (GRASS_REACH / CELL) ** 2)
  useLayoutEffect(() => { seen.set(Infinity, Infinity) }, [])
  useFrame(({ camera }) => {
    const { x, z } = camera.position
    if (Math.hypot(seen.x - x, seen.y - z) < 1.6) return
    seen.set(x, z)
    let count = 0
    const steps = Math.ceil(GRASS_REACH / CELL), cx = Math.round(x / CELL), cz = Math.round(z / CELL)
    for (let i = -steps; i <= steps; i++) for (let k = -steps; k <= steps; k++) {
      if (i * i + k * k > steps * steps) continue
      const a = cx + i, b = cz + k, r = noise2(a * 1.71, b * 2.33), s = noise2(a * 3.1 + 40, b * 1.9), px = (a + r - 0.5) * CELL, pz = (b + s - 0.5) * CELL
      if (!grows(px, pz)) continue
      place.position.set(px, height(px, pz) - 0.01, pz)
      place.rotation.set(0, r * 40, 0)
      place.scale.set(0.5 + s * 0.35, (0.10 + 0.16 * r * r) * (0.6 + noise2(px * 0.3, pz * 0.3)), 0.5 + s * 0.35)
      const other = blades?.(px, pz)
      if (other) place.scale.set(0.42 + s * 0.2, other.tall * (0.8 + 0.4 * r), 0.42 + s * 0.2)
      if (blades) mesh.current!.setColorAt(count, other ? paint.setRGB(...other.paint) : paint.setRGB(1, 1, 1))
      place.updateMatrix()
      mesh.current!.setMatrixAt(count++, place.matrix)
    }
    mesh.current!.count = count
    mesh.current!.instanceMatrix.needsUpdate = true
    if (mesh.current!.instanceColor) mesh.current!.instanceColor.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[geometry, grassMaterial, room]} receiveShadow frustumCulled={false} />
}

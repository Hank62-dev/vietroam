import { use, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D, type InstancedMesh } from 'three'
import type { Model } from '@/shared/lib/model'
import type { Vec3 } from '@/shared/lib/world'
import { chairAt } from '../lib/seats'
import { TABLES } from '../lib/tables'
import { loadThing } from '../lib/things'

interface Spot { at: Vec3; turn?: number; scale?: number; color?: string }

function Copies({ model: { geometry, material }, spots }: { model: Model; spots: Spot[] }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const place = new Object3D(), color = new Color()
    for (const [i, spot] of spots.entries()) {
      place.position.set(...spot.at)
      place.rotation.y = spot.turn ?? 0
      place.scale.setScalar(spot.scale ?? 1)
      place.updateMatrix()
      mesh.current!.setMatrixAt(i, place.matrix)
      if (spot.color) mesh.current!.setColorAt(i, color.set(spot.color))
    }
    mesh.current!.instanceMatrix.needsUpdate = true
    mesh.current!.computeBoundingSphere()
  }, [spots])
  return <instancedMesh ref={mesh} args={[geometry, material, spots.length]} castShadow receiveShadow />
}

function Thing({ name, spots }: { name: string; spots: Spot[] }) {
  const models = use(loadThing(name))
  return models.map((model, i) => <Copies key={i} model={model} spots={spots} />)
}

/** Plastic chairs around the tables of the street kitchens. */
export function Chairs() {
  const near = useMemo(() => [50, 100].map((far, i) => TABLES.filter(({ at }) => at[2] < far && at[2] > i * 50).flatMap(({ at, chairs }, k) => ([-1, 1] as const).map((side): Spot => ({ at: chairAt(at, side), turn: side * (Math.PI / 2) + Math.PI + Math.sin(k * 5 + side) * 0.06, color: chairs })))), [])
  return near.map((spots, i) => <Thing key={i} name="chair" spots={spots} />)
}

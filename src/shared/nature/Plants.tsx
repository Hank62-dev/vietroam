import { useFrame } from '@react-three/fiber'
import { Fragment, useMemo, useRef } from 'react'
import { Vector3, type BufferGeometry, type Group } from 'three'
import { Copies, type PlantSpot } from './Copies'
import type { Plant } from './models/foliage'
import { foliageMaterial } from './shaders/foliage'
import { surfaceMaterial } from './shaders/surface'

/** Neighbours together, so that those out of sight are not drawn. */
function byPlace(spots: readonly PlantSpot[], fine: boolean) {
  const groups = new Map<number, PlantSpot[]>()
  for (const spot of spots) { const key = fine ? Math.floor(spot.at[0] / 48) * 1000 + Math.floor(spot.at[2] / 48) : Math.floor(spot.at[0] / 75); groups.set(key, [...(groups.get(key) ?? []), spot]) }
  return [...groups.values()]
}

/** Plants that are drawn with fewer leaves, and without shadows, as soon as they are far away. */
function Thicket({ near, far: { leaves: far, from }, spots }: { near: BufferGeometry; far: NonNullable<Plant['far']>; spots: readonly PlantSpot[] }) {
  const close = useRef<Group>(null), away = useRef<Group>(null)
  const { middle, wide } = useMemo(() => { const middle = new Vector3(); for (const { at: [x, y, z] } of spots) middle.add(new Vector3(x, y, z).divideScalar(spots.length)); return { middle, wide: Math.max(...spots.map(({ at }) => Math.hypot(at[0] - middle.x, at[1] - middle.y, at[2] - middle.z))) } }, [spots])
  useFrame(({ camera }) => {
    if (!close.current || !away.current) return
    close.current.visible = camera.position.distanceTo(middle) < wide + from
    away.current.visible = !close.current.visible
  })
  return <><group ref={close}><Copies geometry={near} material={foliageMaterial} spots={spots} shadow={false} /><Copies geometry={far} material={foliageMaterial} spots={spots} shadow="only" /></group><group ref={away} visible={false}><Copies geometry={far} material={foliageMaterial} spots={spots} shadow={false} /></group></>
}

/** One kind of plant in many places. */
export function Plants({ make, spots }: { make: () => Plant; spots: readonly PlantSpot[] }) {
  const { wood, leaves, far, groups } = useMemo(() => { const plant = make(); return { ...plant, groups: byPlace(spots, plant.far !== undefined) } }, [make, spots])
  return (
    <>
      {groups.map((group, i) => (
        <Fragment key={i}>
          {wood && <Copies geometry={wood} material={surfaceMaterial} spots={group} />}
          {far ? <Thicket near={leaves} far={far} spots={group} /> : <Copies geometry={leaves} material={foliageMaterial} spots={group} />}
        </Fragment>
      ))}
    </>
  )
}

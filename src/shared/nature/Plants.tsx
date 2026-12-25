import { Fragment, useMemo } from 'react'
import { Copies, type PlantSpot } from './Copies'
import type { Plant } from './models/foliage'
import { foliageMaterial } from './shaders/foliage'
import { surfaceMaterial } from './shaders/surface'

/** Neighbours together, so that those out of sight are not drawn. */
function byPlace(spots: readonly PlantSpot[]) {
  const groups = new Map<number, PlantSpot[]>()
  for (const spot of spots) { const key = Math.floor(spot.at[0] / 75); groups.set(key, [...(groups.get(key) ?? []), spot]) }
  return [...groups.values()]
}

/** One kind of plant in many places. */
export function Plants({ make, spots }: { make: () => Plant; spots: readonly PlantSpot[] }) {
  const { wood, leaves } = useMemo(() => make(), [make]), groups = useMemo(() => byPlace(spots), [spots])
  return (
    <>
      {groups.map((group, i) => (
        <Fragment key={i}>
          {wood && <Copies geometry={wood} material={surfaceMaterial} spots={group} />}
          <Copies geometry={leaves} material={foliageMaterial} spots={group} />
        </Fragment>
      ))}
    </>
  )
}

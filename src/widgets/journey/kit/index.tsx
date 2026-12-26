import type { PlacePlan } from './plan'
import { createRegion, shapeOf } from './region'
import { Scene } from './Scene'

/** Turns the plan of a place into everything the game needs to go there. */
export function createPlaceRegion(plan: PlacePlan) {
  const region = createRegion(plan)
  return { ...region, shape: shapeOf(plan.stage), Scene: () => <Scene stage={plan.stage} people={region.people} /> }
}

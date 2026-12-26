import { updateProgress, type SaveData } from '@/entities/progress'
import { isStepDone } from '@/entities/task'
import { t } from '@/shared/i18n'
import { tell } from './model'
import { region as currentRegion } from './region'

const region = currentRegion()

/** Metres of colour around the feet. */
export const NEAR_FEET = 42
/** Everything. */
const ALL = 2400

interface Deed { id: string; x: number; z: number; radius: number }

/** What has been done here, and how far the colour runs from it. */
export function deeds(save: SaveData): Deed[] {
  const { stampIds, wonderIds, completedSketchIds, discoveredLandmarkIds, tastedFoodIds, metNpcIds, visitedSpotIds } = save
  const found: Deed[] = [], add = (id: string, at: readonly number[], radius: number) => found.push({ id, x: at[0]!, z: at[2]!, radius })
  if (stampIds.includes(region.id) || wonderIds.includes(region.id)) add('all', region.spots[0]!.position, ALL)
  for (const { id, position } of region.spots) if (visitedSpotIds.includes(id)) add(`spot ${id}`, position, 62)
  for (const { id, stand, shot: { yaw } } of region.sketches) if (completedSketchIds.includes(id)) { add(`sketch ${id}`, stand, 95); add(`view ${id}`, [stand[0] - Math.sin(yaw) * 85, 0, stand[2] - Math.cos(yaw) * 85], 95) }
  for (const { id, bounds } of region.landmarks) if (discoveredLandmarkIds.includes(id)) add(`landmark ${id}`, bounds.center, 70)
  for (const { action, position } of region.targets) if (action.type === 'taste' && tastedFoodIds.includes(action.foodId)) add(`food ${action.foodId}`, position, 60)
  for (const { id, position } of region.people) if (metNpcIds.includes(id)) add(`npc ${id}`, position, 60)
  for (const task of region.tasks) for (const [step, at] of task.at.entries()) if (isStepDone(task, step, save) && !save.completedSketchIds.includes(task.sketchId)) add(`work ${task.id} ${step}`, at, 58)
  return found
}

export const tellPage = () => tell(t('Bạn đang ở trong trang vẽ của ông nội. Đi tới đâu, chỗ đó thành thật tới đó.'))

export function tellPainted() {
  updateProgress(({ wonderIds }) => ({ wonderIds: [...wonderIds, region.id] }))
  tell(t('Cả trang đã lên màu. Không sót chỗ nào!'), true)
}

import { use, useMemo, useState } from 'react'
import { loadPhysics, worldOf } from '@/entities/physics'
import { useProgress } from '@/entities/progress'
import { useSession } from '@/entities/session'
import { TargetFinder } from '@/features/interact'
import { Player } from '@/features/move-player'
import { PhotoCamera } from '@/features/photo-mode'
import { Guides, nhaTrang, nhaTrangShape } from '@/widgets/region-nha-trang'
import { guides, openTargets, recordShot, startPlace } from '../model'

export { loadPhysics }

/** The part of the game that lives inside the canvas. */
export default function PlayScene() {
  use(loadPhysics())
  const world = worldOf(nhaTrangShape), save = useProgress((state) => state.save), mode = useSession((state) => state.mode)
  const [spawn] = useState(() => startPlace(save))
  const { hasJournal, completedSketchIds } = save
  const lists = useMemo(() => ({ targets: openTargets({ ...save, hasJournal, completedSketchIds }), guides: guides({ ...save, hasJournal, completedSketchIds }) }), [save, hasJournal, completedSketchIds])
  return (
    <>
      <Player world={world} spawn={spawn} />
      <Guides targets={lists.guides} />
      {mode === 'walk' && <TargetFinder targets={lists.targets} />}
      {mode === 'photo' && <PhotoCamera world={world} landmarks={nhaTrang.landmarks} sketches={nhaTrang.sketches} completedSketchIds={completedSketchIds} onShot={recordShot} />}
    </>
  )
}

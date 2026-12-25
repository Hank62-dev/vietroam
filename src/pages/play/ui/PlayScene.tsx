import { use, useEffect, useMemo, useState } from 'react'
import { loadPhysics, worldOf } from '@/entities/physics'
import { useProgress } from '@/entities/progress'
import { useSession } from '@/entities/session'
import { TargetFinder } from '@/features/interact'
import { Player } from '@/features/move-player'
import { PhotoCamera } from '@/features/photo-mode'
import { useRide } from '@/features/ride-cable-car'
import { Soundscape } from '@/features/soundscape'
import { gameClock } from '@/shared/lib/game-clock'
import { Guides, nhaTrang, nhaTrangShape } from '@/widgets/region-nha-trang'
import { guides, openTargets, recordShot, startPlace } from '../model'
import { StillWorld } from './StillWorld'

export { loadPhysics }

/** The part of the game that lives inside the canvas. */
export default function PlayScene() {
  use(loadPhysics())
  const world = worldOf(nhaTrangShape), save = useProgress((state) => state.save), { mode, subject } = useSession(), aboard = useRide((state) => state.cabin !== null)
  const [spawn] = useState(() => startPlace(save))
  const targets = useMemo(() => openTargets(save), [save]), lights = useMemo(() => guides(save), [save])
  const still = mode === 'journal' || mode === 'paused'
  useEffect(() => {
    if (!still) return
    gameClock.setPaused(true)
    return () => gameClock.setPaused(false)
  }, [still])
  const partner = (mode === 'talking' && nhaTrang.people.find(({ id }) => id === subject)?.position) || null
  return (
    <>
      <Player world={world} spawn={spawn} partner={partner} />
      {!partner && <Guides targets={lights} />}
      {mode === 'walk' && !aboard && <TargetFinder targets={targets} />}
      <Soundscape map={nhaTrang.sounds} />
      {mode === 'journal' && <StillWorld />}
      {mode === 'photo' && <PhotoCamera world={world} landmarks={nhaTrang.landmarks} sketches={nhaTrang.sketches} completedSketchIds={save.completedSketchIds} onShot={recordShot} />}
    </>
  )
}

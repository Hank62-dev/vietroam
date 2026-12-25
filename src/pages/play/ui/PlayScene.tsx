import { use, useEffect, useMemo, useState } from 'react'
import { loadPerson, outfitOf } from '@/entities/character'
import { useCamp } from '@/entities/item'
import { loadPhysics, worldOf } from '@/entities/physics'
import { parkBike, usePlayerStore } from '@/entities/player'
import { useProgress } from '@/entities/progress'
import { useSession } from '@/entities/session'
import { TargetFinder } from '@/features/interact'
import { Player } from '@/features/move-player'
import { PhotoCamera } from '@/features/photo-mode'
import { useFair } from '@/features/ride-fair'
import { useRide } from '@/features/ride-cable-car'
import { Soundscape } from '@/features/soundscape'
import { gameClock } from '@/shared/lib/game-clock'
import { Guides, nhaTrang, nhaTrangShape } from '@/widgets/region-nha-trang'
import { ReadingCamera } from './ReadingCamera'
import { guides, openTargets, recordShot, startPlace } from '../model'

export { loadPhysics }
export const loadTraveller = () => loadPerson(outfitOf(useProgress.getState().save.outfit).look)

/** The part of the game that lives inside the canvas. */
export default function PlayScene() {
  use(loadPhysics())
  const world = worldOf(nhaTrangShape), save = useProgress((state) => state.save), { mode, subject } = useSession(), inCabin = useRide((state) => state.cabin !== null), atFair = useFair((state) => state.ride !== null), aboard = inCabin || atFair
  const [spawn] = useState(() => { parkBike(nhaTrang.bike.position, nhaTrang.bike.yaw); return startPlace(save) }), riding = usePlayerStore((state) => state.riding || state.swimming || state.rowing), hammock = useCamp((state) => state.hammock)
  const targets = useMemo(() => openTargets(save, hammock), [save, hammock]), lights = useMemo(() => guides(save), [save])
  const still = ['journal', 'bag', 'map', 'paused'].includes(mode)
  useEffect(() => {
    if (!still) return
    gameClock.setPaused(true)
    return () => gameClock.setPaused(false)
  }, [still])
  const view = (mode === 'reading' && nhaTrang.landmarks.find(({ id }) => id === subject)?.view) || null
  const partner = (mode === 'talking' && nhaTrang.people.find(({ id }) => id === subject)?.position) || null
  return (
    <>
      <Player world={world} spawn={spawn} partner={partner} lost={nhaTrang.lost} refuge={nhaTrang.refuge} swell={nhaTrang.swell} />
      {mode !== 'photo' && <ReadingCamera view={view} />}
      {!partner && !view && <Guides targets={lights} />}
      {mode === 'walk' && !aboard && !riding && <TargetFinder targets={targets} />}
      <Soundscape map={nhaTrang.sounds} />
      {mode === 'photo' && <PhotoCamera world={world} landmarks={nhaTrang.landmarks} sketches={nhaTrang.sketches} completedSketchIds={save.completedSketchIds} onShot={recordShot} />}
    </>
  )
}

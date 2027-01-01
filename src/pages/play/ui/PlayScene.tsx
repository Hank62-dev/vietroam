import { use, useEffect, useMemo, useState } from 'react'
import { loadPerson, outfitOf } from '@/entities/character'
import { useCamp } from '@/entities/item'
import { loadPhysics, worldOf } from '@/entities/physics'
import { parkBike, playerView, usePlayerStore } from '@/entities/player'
import { useProgress } from '@/entities/progress'
import { useSession } from '@/entities/session'
import { Angling, Things } from '@/features/do-task'
import { Guides, TargetFinder } from '@/features/interact'
import { Player } from '@/features/move-player'
import { Cartographer, Footprints } from '@/features/navigate'
import { PhotoCamera } from '@/features/photo-mode'
import { useBoat } from '@/features/ride-boat'
import { useFair } from '@/features/ride-fair'
import { useRide } from '@/features/ride-cable-car'
import { Soundscape } from '@/features/soundscape'
import { gameClock } from '@/shared/lib/game-clock'
import { ArrivalCamera } from './ArrivalCamera'
import { Painter } from './Painter'
import { ReadingCamera } from './ReadingCamera'
import { knownSketches, loadOf } from '../favours'
import { guides, openTargets, recordShot, startPlace } from '../model'
import { region } from '../region'

const here = region()

/** Physics, and the ground and walls of this place in it. */
export const loadWorld = () => loadPhysics().then(() => { worldOf(here.shape) })
export const loadTraveller = () => loadPerson(outfitOf(useProgress.getState().save.outfit).look)

/** The part of the game that lives inside the canvas. */
export default function PlayScene() {
  use(loadPhysics())
  const world = worldOf(here.shape), save = useProgress((state) => state.save), { mode, subject } = useSession(), inCabin = useRide((state) => state.cabin !== null), atFair = useFair((state) => state.ride !== null), sailing = useBoat((state) => state.stage !== 'waiting'), aboard = inCabin || atFair || sailing
  const [spawn] = useState(() => { parkBike(here.bike?.position ?? [0, -60, 0], here.bike?.yaw ?? 0); return startPlace(save) }), riding = usePlayerStore((state) => state.riding || state.swimming || state.rowing || state.gliding || state.sledding), hammock = useCamp((state) => state.hammock)
  const targets = useMemo(() => openTargets(save, hammock), [save, hammock]), lights = useMemo(() => guides(save), [save])
  const still = ['journal', 'bag', 'map', 'paused'].includes(mode)
  useEffect(() => {
    if (!still) return
    gameClock.setPaused(true)
    return () => gameClock.setPaused(false)
  }, [still])
  useEffect(() => { playerView.load = loadOf(save) }, [save])
  const view = (mode === 'reading' && here.landmarks.find(({ id }) => id === subject)?.view) || null
  const partner = (mode === 'talking' && here.people.find(({ id }) => id === subject)?.position) || null
  return (
    <>
      <Player world={world} spawn={spawn} partner={partner} lost={here.lost} refuge={here.refuge} swell={here.swell} />
      {mode !== 'photo' && <ReadingCamera view={view} />}
      {mode === 'arriving' && here.arrival && <ArrivalCamera flight={here.arrival} />}
      {!partner && !view && mode !== 'arriving' && <Guides targets={lights} />}
      {mode === 'walk' && !aboard && !riding && <TargetFinder targets={targets} />}
      <Painter />
      {!aboard && <Footprints place={here} world={world} />}
      {mode !== 'arriving' && <Cartographer shape={here.shape} isLand={here.isLand} onSand={here.onSand} />}
      <Things tasks={here.tasks} save={save} />
      <Angling />
      <Soundscape map={here.sounds} music={mode !== 'arriving'} />
      {mode === 'photo' && <PhotoCamera world={world} landmarks={here.landmarks} sketches={knownSketches(save)} completedSketchIds={save.completedSketchIds} onShot={recordShot} />}
    </>
  )
}

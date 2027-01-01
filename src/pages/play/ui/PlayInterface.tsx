import { useEffect, useMemo, useState } from 'react'
import { useTarget } from '@/entities/interactable'
import { loadPhysics, worldOf } from '@/entities/physics'
import { playerView, requestTravel, usePlayerStore } from '@/entities/player'
import { useProgress } from '@/entities/progress'
import { openBag, openJournal, openMap, openPhotoMode, pause, resumeWalk, useSession } from '@/entities/session'
import { Conversation } from '@/features/converse'
import { useSkill } from '@/entities/task'
import { SkillPanel } from '@/features/do-task'
import { InteractPrompt } from '@/features/interact'
import { MovePanel, TouchControls } from '@/features/move-player'
import { planWay, useWay } from '@/features/navigate'
import { PhotoPanel } from '@/features/photo-mode'
import { RestMenu } from '@/features/rest'
import { BoatPanel, useBoat } from '@/features/ride-boat'
import { FairPanel, useFair } from '@/features/ride-fair'
import { RidePanel, useRide } from '@/features/ride-cable-car'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import type { Spot, Vec3 } from '@/shared/lib/world'
import { AreaMap, type Pin } from '@/widgets/area-map'
import { DishCard, LandmarkCard } from '@/widgets/info-card'
import { Bag } from '@/widgets/bag'
import { Arrival, stopTheme } from '@/widgets/intro'
import { Journal } from '@/widgets/journal'
import { PlayHud } from '@/widgets/play-hud'
import { SettingsPanel } from '@/widgets/settings-panel'
import { useSettings } from '@/entities/settings'
import { MapSheet, VietnamMap } from '@/widgets/vietnam-map'
import { knownSketches, linesOf } from '../favours'
import { choosePin, chooseStep, dropPin, endGuidance, guide, pinsOf, stepsOf, useTracked } from '../guidance'
import { HOME, region, travelTo } from '../region'
import { startArrival, useArrival } from '../arrival'
import { act, bringJournal, endTalk, endVisit, keepPlace, lightToCome, rested, standUp, takeOut, tellEdge, tellFlight, tellSlide, tellRescue, useNews, visit, waitHere, wear } from '../model'

function News({ high = false }: { high?: boolean }) {
  const news = useNews((state) => state.news)
  if (!news) return null
  return <p key={news.id} role="status" className={`pointer-events-none absolute inset-x-4 ${high ? 'bottom-38 pointer-coarse:portrait:bottom-48 sideways:bottom-28' : 'bottom-4'} mx-auto w-fit max-w-full animate-news rounded-2xl px-4 py-1.5 text-center text-[0.9375rem] font-semibold text-pretty ${news.good ? 'bg-seal' : 'bg-ink/85'}`}>{news.text}</p>
}

/** More places to jump to with ?debug. */
function testSpots(): Spot[] {
  const { sketches, people, targets, tasks } = region()
  const beside = (id: string, name: string, [x, y, z]: Spot['position']): Spot => ({ id, name, position: [x, y + 0.3, z + 2], yaw: 0 })
  return [
    ...region().spots,
    ...people.filter(({ lines }) => lines).map(({ id, name, position }) => beside(id, name, position)),
    ...targets.filter(({ action }) => action.type === 'taste').map(({ id, prompt, position }) => ({ id, name: prompt, position, yaw: Math.PI })),
    ...targets.filter(({ action }) => action.type === 'rest').slice(0, 1).map(({ position }) => beside('bench', t('Ghế đá'), position)),
    ...tasks.flatMap(({ id, title, at }) => at.map(([x, y, z], i) => ({ id: `${id}-${i}`, name: t('Việc: {0}, chỗ {1}', title, i + 1), position: [x, y, z + 1.1] as Spot['position'], yaw: 0 }))),
    ...sketches.map(({ id, title, stand, shot }) => ({ id, name: t('Góc vẽ: {0}', title), position: stand, yaw: shot.yaw })),
    ...targets.flatMap(({ id, action, position }) => (action.type === 'sail' ? [{ id, name: region().boat!.rail ? t('Ga: {0}', region().boat!.stops[action.stop]!.name) : t('Bến: {0}', region().boat!.stops[action.stop]!.name), position, yaw: 0 }] : [])),
    ...targets.filter(({ action }) => action.type === 'board').map(({ id, position }) => ({ id, name: t('Sân ga: {0}', id), position, yaw: 0 })),
  ]
}

/** For the map: what the way to a pin looks like from where the player stands. */
const planTo = async (pin: Pin, signal: AbortSignal) => { await loadPhysics(); return planWay(region(), worldOf(region().shape), playerView.position.toArray() as Vec3, pin, signal) }
/** Milliseconds for looking around at a place one asked for, before the story leads on. */
const LOOK_AROUND = 6000

/** The part of the game that is ordinary web page, laid over the canvas. */
export default function PlayInterface({ debug, arriving, onLeave }: { debug: boolean; arriving: boolean; onLeave: () => void }) {
  const { mode, subject, revealing } = useSession(), save = useProgress((state) => state.save), inCabin = useRide((state) => state.cabin !== null), atFair = useFair((state) => state.ride !== null), sailing = useBoat((state) => state.stage !== 'waiting'), aboard = inCabin || atFair || sailing, { riding, swimming, rowing, gliding, sledding, rescued, edge } = usePlayerStore()
  const busy = useSkill((state) => state.skill !== null), near = useTarget((state) => state.target !== null)
  const { spots, landmarks, foods, people, sketches, cable, boat, id: here, name: hereName } = region(), walking = mode === 'walk', aiming = mode === 'photo', packed = mode === 'bag'
  const board = mode === 'reading' && landmarks.find(({ id }) => id === subject), dish = mode === 'tasting' && foods.find(({ id }) => id === subject), person = mode === 'talking' && people.find(({ id }) => id === subject)

  useEffect(keepPlace, [])
  useEffect(() => {
    const flight = gliding && playerView.gliding
    return () => { if (flight && !playerView.gliding) tellFlight(flight.far, playerView.position.y < 0.3) }
  }, [gliding])
  useEffect(() => {
    const ride = sledding && playerView.sledding
    return () => { if (ride && !playerView.sledding) tellSlide(ride.far, playerView.position.y < 0) }
  }, [sledding])
  useEffect(() => endVisit, [])
  useEffect(() => { bringJournal(); if (arriving) startArrival() }, [arriving])
  const flying = mode === 'arriving', { titled, drained } = useArrival(), living = useSettings((state) => state.living), [fresh] = useState(arriving)
  useEffect(() => { if (!flying) stopTheme() }, [flying])
  useEffect(() => { if (rescued) tellRescue() }, [rescued])
  useEffect(() => { if (edge) tellEdge() }, [edge])
  useEffect(() => { if (aiming) useNews.setState({ news: null }) }, [aiming])
  useShortcut('photo', () => (aiming ? resumeWalk() : openPhotoMode()), walking || aiming)
  useShortcut('journal', () => openJournal(), walking)
  useShortcut('map', () => (mode === 'map' ? closeMap() : openMap()), walking || mode === 'map')
  useShortcut('Escape', land, flying)
  useShortcut('bag', () => (packed ? resumeWalk() : openBag()), walking || packed)

  const arrived = useWay((state) => state.arrived), tracked = useTracked(), steps = useMemo(() => stepsOf(save), [save]), [country, setCountry] = useState(false)
  useEffect(() => { guide() }, [save])
  useEffect(() => endGuidance, [])
  useEffect(() => {
    if (!arrived) return
    const timer = setTimeout(dropPin, LOOK_AROUND)
    return () => clearTimeout(timer)
  }, [arrived])
  const marks = useMemo(() => steps.filter(({ id }) => id !== tracked).flatMap(({ targets }) => targets.slice(0, 1).map(({ position: [x, , z] }) => ({ x, z }))), [steps, tracked])

  function closeMap() { setCountry(false); resumeWalk() }
  /** Back to the nearest place with firm ground and room around it. */
  function getFree() {
    const { x, z } = playerView.position, away = ({ position: [px, , pz] }: (typeof spots)[number]) => Math.hypot(px - x, pz - z), [first, ...rest] = spots
    requestTravel(rest.reduce((best, spot) => (away(spot) < away(best) ? spot : best), first!))
    land()
  }
  function land() { playerView.deed = null; resumeWalk() }
  const extra = useMemo(() => (debug ? testSpots() : []), [debug])
  return (
    <>
      {flying && <Arrival titled={titled} drained={drained && living} place={here === HOME ? undefined : hereName} onSkip={land} />}
      {(walking || aiming) && <TouchControls jump={walking && !aboard && !riding && !rowing && !gliding && !sledding} water={walking && swimming} />}
      {walking && (
        <>
          <PlayHud spots={spots} testSpots={extra} steps={steps} tracked={tracked} sketches={{ done: sketches.filter(({ id }) => save.completedSketchIds.includes(id)).length, all: sketches.length }} marks={marks} fresh={fresh} aboard={aboard} busy={busy || near} onVisit={visit} onStep={chooseStep} onJournal={() => openJournal()} onMap={openMap} onPhoto={openPhotoMode} onBag={openBag} onPause={pause} />
          {!aboard && !riding && !swimming && !rowing && !gliding && !sledding && !busy && <InteractPrompt onAct={act} />}
          <SkillPanel />
          <MovePanel />
          <FairPanel />
          {boat && <BoatPanel stops={boat.stops} rail={boat.rail} />}
          {cable && <RidePanel platforms={cable.platforms} />}
          {!busy && <News high />}
        </>
      )}
      {aiming && <PhotoPanel sketches={knownSketches(save)} message={<News />} onClose={resumeWalk} onWait={waitHere} />}
      {mode === 'journal' && <Journal place={hereName} stamped={save.stampIds.includes(here)} sketches={sketches} landmarks={landmarks} foods={foods} map={<VietnamMap deliveredIds={save.deliveredIds} stampIds={save.stampIds} colours={save.colours} fresh={revealing} here={here} />} onClose={resumeWalk} />}
      {packed && <Bag bag={save.bag} outfit={save.outfit} onWear={wear} onUse={takeOut} onClose={resumeWalk} />}
      {mode === 'map' && !country && (
        <AreaMap name={hereName} pins={pinsOf(save, debug ? spots.map(({ id }) => id) : save.visitedSpotIds)} plan={planTo} onLead={(pin) => { choosePin(pin); closeMap() }} onTravel={(to) => { requestTravel(to); closeMap() }} onCountry={() => setCountry(true)} onClose={closeMap} />
      )}
      {mode === 'map' && country && <MapSheet deliveredIds={save.deliveredIds} stampIds={save.stampIds} colours={save.colours} here={here} onPick={(id) => (id === here ? setCountry(false) : travelTo(id))} onClose={closeMap} />}
      {mode === 'paused' && <SettingsPanel onClose={resumeWalk} onLeave={onLeave} onFree={aboard ? undefined : getFree} />}
      {mode === 'resting' && <RestMenu drawnAt={lightToCome(save)} onClose={rested} onStandUp={standUp} />}
      {board && <LandmarkCard landmark={board} onClose={resumeWalk} />}
      {dish && <DishCard dish={dish} onClose={resumeWalk} />}
      {person && person.lines && <Conversation key={person.id} name={person.name} lines={linesOf(person, save)} onEnd={() => endTalk(person.id)} />}
    </>
  )
}

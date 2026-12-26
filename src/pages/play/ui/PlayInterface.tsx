import { useEffect, useMemo, useState } from 'react'
import { playerView, usePlayerStore } from '@/entities/player'
import { useProgress } from '@/entities/progress'
import { openBag, openJournal, openMap, openPhotoMode, pause, resumeWalk, useSession } from '@/entities/session'
import { Conversation } from '@/features/converse'
import { useSkill } from '@/entities/task'
import { SkillPanel } from '@/features/do-task'
import { InteractPrompt } from '@/features/interact'
import { MovePanel, TouchControls } from '@/features/move-player'
import { PhotoPanel } from '@/features/photo-mode'
import { RestMenu } from '@/features/rest'
import { BoatPanel, useBoat } from '@/features/ride-boat'
import { FairPanel, useFair } from '@/features/ride-fair'
import { RidePanel, useRide } from '@/features/ride-cable-car'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import type { Spot } from '@/shared/lib/world'
import { DishCard, LandmarkCard } from '@/widgets/info-card'
import { Bag } from '@/widgets/bag'
import { Arrival, stopTheme } from '@/widgets/intro'
import { Journal } from '@/widgets/journal'
import { PlayHud } from '@/widgets/play-hud'
import { SettingsPanel } from '@/widgets/settings-panel'
import { useSettings } from '@/entities/settings'
import { MapSheet, VietnamMap } from '@/widgets/vietnam-map'
import { favours, knownSketches, linesOf } from '../favours'
import { HOME, region, travelTo } from '../region'
import { startArrival, useArrival } from '../arrival'
import { act, bringJournal, endTalk, endVisit, goal, keepPlace, standUp, takeOut, tellEdge, tellRescue, useNews, visit, wear } from '../model'

function News({ high = false }: { high?: boolean }) {
  const news = useNews((state) => state.news)
  if (!news) return null
  return <p key={news.id} role="status" className={`pointer-events-none absolute inset-x-4 ${high ? 'bottom-24' : 'bottom-4'} mx-auto w-fit max-w-full animate-news rounded px-4 py-2 text-center font-semibold text-pretty ${news.good ? 'bg-seal' : 'bg-ink/85'}`}>{news.text}</p>
}

/** More places to jump to with ?debug. */
function testSpots(): Spot[] {
  const { sketches, people, targets, tasks } = region()
  const beside = (id: string, name: string, [x, y, z]: Spot['position']): Spot => ({ id, name, position: [x, y + 0.3, z + 2], yaw: 0 })
  return [
    ...people.filter(({ lines }) => lines).map(({ id, name, position }) => beside(id, name, position)),
    ...targets.filter(({ action }) => action.type === 'taste').map(({ id, prompt, position }) => ({ id, name: prompt, position, yaw: Math.PI })),
    ...targets.filter(({ action }) => action.type === 'rest').slice(0, 1).map(({ position }) => beside('bench', t('Ghế đá'), position)),
    ...tasks.flatMap(({ id, title, at }) => at.map(([x, y, z], i) => ({ id: `${id}-${i}`, name: t('Việc: {0}, chỗ {1}', title, i + 1), position: [x, y, z + 1.1] as Spot['position'], yaw: 0 }))),
    ...sketches.map(({ id, title, stand, shot }) => ({ id, name: t('Góc vẽ: {0}', title), position: stand, yaw: shot.yaw })),
    ...targets.flatMap(({ id, action, position }) => (action.type === 'sail' ? [{ id, name: region().boat!.rail ? t('Ga: {0}', region().boat!.stops[action.stop]!.name) : t('Bến: {0}', region().boat!.stops[action.stop]!.name), position, yaw: 0 }] : [])),
    ...targets.filter(({ action }) => action.type === 'board').map(({ id, position }) => ({ id, name: t('Sân ga: {0}', id), position, yaw: 0 })),
  ]
}

/** The part of the game that is ordinary web page, laid over the canvas. */
export default function PlayInterface({ debug, arriving, onLeave }: { debug: boolean; arriving: boolean; onLeave: () => void }) {
  const { mode, subject, revealing } = useSession(), save = useProgress((state) => state.save), inCabin = useRide((state) => state.cabin !== null), atFair = useFair((state) => state.ride !== null), sailing = useBoat((state) => state.stage !== 'waiting'), aboard = inCabin || atFair || sailing, { riding, swimming, rowing, rescued, edge } = usePlayerStore()
  const busy = useSkill((state) => state.skill !== null)
  const { spots, landmarks, foods, people, sketches, cable, boat, id: here, name: hereName } = region(), walking = mode === 'walk', aiming = mode === 'photo', packed = mode === 'bag'
  const board = mode === 'reading' && landmarks.find(({ id }) => id === subject), dish = mode === 'tasting' && foods.find(({ id }) => id === subject), person = mode === 'talking' && people.find(({ id }) => id === subject)

  useEffect(keepPlace, [])
  useEffect(() => endVisit, [])
  useEffect(() => { bringJournal(); if (arriving) startArrival() }, [arriving])
  const flying = mode === 'arriving', { titled, drained } = useArrival(), living = useSettings((state) => state.living), [fresh] = useState(arriving)
  useEffect(() => { if (!flying) stopTheme() }, [flying])
  useEffect(() => { if (rescued) tellRescue() }, [rescued])
  useEffect(() => { if (edge) tellEdge() }, [edge])
  useEffect(() => { if (aiming) useNews.setState({ news: null }) }, [aiming])
  useShortcut('photo', () => (aiming ? resumeWalk() : openPhotoMode()), walking || aiming)
  useShortcut('journal', () => openJournal(), walking)
  useShortcut('map', () => (mode === 'map' ? resumeWalk() : openMap()), walking || mode === 'map')
  useShortcut('Escape', land, flying)
  useShortcut('bag', () => (packed ? resumeWalk() : openBag()), walking || packed)

  function land() { playerView.deed = null; resumeWalk() }
  const extra = useMemo(() => (debug ? testSpots() : []), [debug])
  return (
    <>
      {flying && <Arrival titled={titled} drained={drained && living} place={here === HOME ? undefined : hereName} onSkip={land} />}
      {(walking || aiming) && <TouchControls jump={walking && !aboard && !riding && !rowing} water={walking && swimming} />}
      {walking && (
        <>
          <PlayHud spots={spots} reachable={debug ? spots.map(({ id }) => id) : save.visitedSpotIds} extraSpots={extra} goal={goal(save)} favours={favours(save)} fresh={fresh} aboard={aboard} onVisit={visit} onJournal={() => openJournal()} onMap={openMap} onPhoto={openPhotoMode} onBag={openBag} onPause={pause} />
          {!aboard && !riding && !swimming && !rowing && !busy && <InteractPrompt onAct={act} />}
          <SkillPanel />
          <MovePanel />
          <FairPanel />
          {boat && <BoatPanel stops={boat.stops} rail={boat.rail} />}
          {cable && <RidePanel platforms={cable.platforms} />}
          {!busy && <News high />}
        </>
      )}
      {aiming && <PhotoPanel sketches={knownSketches(save)} message={<News />} onClose={resumeWalk} />}
      {mode === 'journal' && <Journal place={hereName} sketches={sketches} landmarks={landmarks} foods={foods} map={<VietnamMap stampIds={save.stampIds} colours={save.colours} fresh={revealing} here={here} />} onClose={resumeWalk} />}
      {packed && <Bag bag={save.bag} outfit={save.outfit} onWear={wear} onUse={takeOut} onClose={resumeWalk} />}
      {mode === 'map' && <MapSheet stampIds={save.stampIds} colours={save.colours} here={here} onPick={(id) => (id === here ? resumeWalk() : travelTo(id))} onClose={resumeWalk} />}
      {mode === 'paused' && <SettingsPanel onClose={resumeWalk} onLeave={onLeave} />}
      {mode === 'resting' && <RestMenu onClose={resumeWalk} onStandUp={standUp} />}
      {board && <LandmarkCard landmark={board} onClose={resumeWalk} />}
      {dish && <DishCard dish={dish} onClose={resumeWalk} />}
      {person && person.lines && <Conversation key={person.id} name={person.name} lines={linesOf(person, save)} onEnd={() => endTalk(person.id)} />}
    </>
  )
}

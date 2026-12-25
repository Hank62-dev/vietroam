import { useEffect, useMemo } from 'react'
import { useProgress } from '@/entities/progress'
import { openJournal, openPhotoMode, pause, resumeWalk, useSession } from '@/entities/session'
import { Conversation } from '@/features/converse'
import { InteractPrompt } from '@/features/interact'
import { TouchControls } from '@/features/move-player'
import { PhotoPanel } from '@/features/photo-mode'
import { RestMenu } from '@/features/rest'
import { RidePanel, useRide } from '@/features/ride-cable-car'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import type { Spot } from '@/shared/lib/world'
import { InfoCard } from '@/widgets/info-card'
import { Journal } from '@/widgets/journal'
import { PlayHud } from '@/widgets/play-hud'
import { nhaTrang } from '@/widgets/region-nha-trang'
import { SettingsPanel } from '@/widgets/settings-panel'
import { VietnamMap } from '@/widgets/vietnam-map'
import { act, endTalk, endVisit, goal, keepPlace, standUp, useNews, visit } from '../model'

function News() {
  const news = useNews((state) => state.news)
  if (!news) return null
  return <p key={news.id} role="status" className={`pointer-events-none absolute inset-x-4 bottom-4 mx-auto w-fit max-w-full animate-news rounded px-4 py-2 text-center font-semibold text-pretty ${news.good ? 'bg-seal' : 'bg-ink/85'}`}>{news.text}</p>
}

/** More places to jump to with ?debug. */
function testSpots(): Spot[] {
  const { journal, sketches, people, targets } = nhaTrang
  const beside = (id: string, name: string, [x, y, z]: Spot['position']): Spot => ({ id, name, position: [x, y + 0.3, z + 2], yaw: 0 })
  return [
    beside('journal', t('Cuốn sổ'), journal.position),
    ...people.filter(({ lines }) => lines).map(({ id, name, position }) => beside(id, name, position)),
    ...targets.filter(({ action }) => action.type === 'taste').map(({ id, prompt, position }) => ({ id, name: prompt, position, yaw: Math.PI })),
    beside('bench', t('Ghế đá'), targets.find(({ action }) => action.type === 'rest')!.position),
    ...sketches.map(({ id, title, stand, shot }) => ({ id, name: t('Góc vẽ: {0}', title), position: stand, yaw: shot.yaw })),
    ...targets.filter(({ action }) => action.type === 'board').map(({ id, position }) => ({ id, name: t('Sân ga: {0}', id), position, yaw: 0 })),
  ]
}

/** The part of the game that is ordinary web page, laid over the canvas. */
export default function PlayInterface({ debug, onLeave }: { debug: boolean; onLeave: () => void }) {
  const { mode, subject, revealing } = useSession(), save = useProgress((state) => state.save), aboard = useRide((state) => state.cabin !== null)
  const { spots, landmarks, foods, people, sketches, cable } = nhaTrang, walking = mode === 'walk', aiming = mode === 'photo'
  const board = mode === 'reading' && landmarks.find(({ id }) => id === subject), dish = mode === 'tasting' && foods.find(({ id }) => id === subject), person = mode === 'talking' && people.find(({ id }) => id === subject)

  useEffect(keepPlace, [])
  useEffect(() => endVisit, [])
  useEffect(() => { if (aiming) useNews.setState({ news: null }) }, [aiming])
  useShortcut('photo', () => (aiming ? resumeWalk() : openPhotoMode()), walking || aiming)
  useShortcut('journal', () => openJournal(), walking && save.hasJournal)

  const extra = useMemo(() => (debug ? testSpots() : []), [debug])
  return (
    <>
      {(walking || aiming) && <TouchControls jump={walking && !aboard} />}
      {walking && (
        <>
          <PlayHud spots={spots} reachable={debug ? spots.map(({ id }) => id) : save.visitedSpotIds} extraSpots={extra} goal={goal(save)} hasJournal={save.hasJournal} aboard={aboard} onVisit={visit} onJournal={() => openJournal()} onPhoto={openPhotoMode} onPause={pause} />
          {!aboard && <InteractPrompt onAct={act} />}
          <RidePanel platforms={cable.platforms} />
          <News />
        </>
      )}
      {aiming && <PhotoPanel sketches={sketches} message={<News />} onClose={resumeWalk} />}
      {mode === 'journal' && <Journal place={nhaTrang.name} sketches={sketches} landmarks={landmarks} foods={foods} map={<VietnamMap stampIds={save.stampIds} fresh={revealing} />} onClose={resumeWalk} />}
      {mode === 'paused' && <SettingsPanel onClose={resumeWalk} onLeave={onLeave} />}
      {mode === 'resting' && <RestMenu onClose={resumeWalk} onStandUp={standUp} />}
      {board && <InfoCard title={board.name} text={board.description} sources={board.sources} action={t('Đi tiếp')} onClose={resumeWalk} />}
      {dish && <InfoCard title={dish.name} text={dish.description} sources={dish.sources} quote={`“${dish.serving}”`} action={t('Ngon quá, đi tiếp')} beside onClose={resumeWalk} />}
      {person && person.lines && <Conversation key={person.id} name={person.name} lines={person.lines(save)} onEnd={() => endTalk(person.id)} />}
    </>
  )
}

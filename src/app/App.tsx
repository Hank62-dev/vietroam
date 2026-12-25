import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { loadPhotos } from '@/entities/photo'
import { usePlayerStore } from '@/entities/player'
import { emptySave, loadProgress, resetProgress, useProgress } from '@/entities/progress'
import { arrive } from '@/entities/session'
import { setHour } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { chosenRegion, HOME, justArrived, loadRegion, travelTo } from '@/pages/play'
import { TELL } from '@/shared/config/debug'
import { hasWebGL2 } from '@/shared/lib/webgl'
import { hideLoader, showLoader } from '@/shared/ui/loader'
import { Loft } from '@/widgets/intro'
import { SettingsPanel } from '@/widgets/settings-panel'
import { TitleScreen } from '@/widgets/title-screen'
import { MapSheet } from '@/widgets/vietnam-map'
import { Unsupported } from './Unsupported'

const PLACE = chosenRegion()
const Stage = lazy(async () => {
  showLoader({ label: t('Đang tải {0}…', PLACE.name), share: 0.3 })
  await loadRegion()
  showLoader({ label: t('Đang dựng cảnh vịnh biển…'), share: 0.6 })
  const stage = await import('./Stage')
  return stage
})
const SUPPORTED = hasWebGL2()

void loadProgress().then(() => setHour(useProgress.getState().save.hour))
void loadPhotos()

export function App() {
  const [ready, setReady] = useState(false), [scene, setScene] = useState<'title' | 'loft' | 'play'>(() => (justArrived() ? 'play' : 'title')), playing = scene === 'play', [panel, setPanel] = useState<'map' | 'settings' | null>(null)
  /** The flight along the shore follows the story in the loft, whose last picture is pure light. Whoever comes from another destination flies in as well. */
  const [arriving, setArriving] = useState(() => justArrived() && TELL), [light, setLight] = useState(false)
  const close = () => setPanel(null)
  const onReady = useCallback(() => setReady(true), []), onLeave = useCallback(() => { setArriving(false); setScene('title') }, [])
  const loaded = useProgress((state) => state.loaded), started = useProgress((state) => state.save.hasJournal || state.save.place !== null), stampIds = useProgress((state) => state.save.stampIds)
  const start = () => { close(); setScene('play') }, tell = () => { close(); setScene('loft') }
  const present = usePlayerStore((state) => state.present)
  useEffect(() => {
    if (light && present) {
      // A few frames to get going, then the light gives way to the bay.
      const timer = setTimeout(() => setLight(false), 500)
      return () => clearTimeout(timer)
    }
    if (!SUPPORTED || light || scene === 'loft' || (playing ? present : ready && loaded)) hideLoader()
    else if (playing) showLoader({ label: justArrived() ? t('Đang tới {0}…', PLACE.name) : t('Đang xuống bãi biển…'), glass: ready })
    else if (ready) showLoader({ label: t('Đang mở Sổ Tay Di Sản…'), share: 0.9 })
  }, [ready, loaded, playing, present, scene, light])

  if (!SUPPORTED) return <Unsupported />
  return (
    <div className="relative h-full">
      <Suspense>
        <Stage playing={playing && ready && loaded} asleep={scene === 'loft'} arriving={arriving} onReady={onReady} onLeave={onLeave} />
      </Suspense>
      {scene === 'title' && <TitleScreen ready={ready && loaded} started={started} onStart={started || !TELL ? start : tell} onStory={tell} onMap={() => setPanel('map')} onSettings={() => setPanel('settings')} onRestart={() => { resetProgress(); setHour(emptySave().hour); (TELL ? tell : start)() }} />}
      {scene === 'loft' && <Loft onEnd={() => { if (PLACE.id !== HOME) return travelTo(HOME); arrive(); setArriving(true); setLight(true); start() }} onSkip={() => { setArriving(false); start() }} />}
      <div aria-hidden className={`intro-light pointer-events-none fixed inset-0 z-10 ${light ? '' : 'opacity-0'}`} />
      {panel === 'settings' && <SettingsPanel onClose={close} onLoaded={() => { setHour(useProgress.getState().save.hour); close() }} />}
      {panel === 'map' && <MapSheet stampIds={stampIds} here={PLACE.id} onPick={(id) => (id === PLACE.id ? start() : travelTo(id))} onClose={close} />}
    </div>
  )
}

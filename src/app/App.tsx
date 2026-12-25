import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { loadPhotos } from '@/entities/photo'
import { usePlayerStore } from '@/entities/player'
import { emptySave, loadProgress, resetProgress, useProgress } from '@/entities/progress'
import { setHour } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { chosenRegion, justArrived, loadRegion, travelTo } from '@/pages/play'
import { hasWebGL2 } from '@/shared/lib/webgl'
import { hideLoader, showLoader } from '@/shared/ui/loader'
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
  const [ready, setReady] = useState(false), [playing, setPlaying] = useState(justArrived), [panel, setPanel] = useState<'map' | 'settings' | null>(null)
  const close = () => setPanel(null)
  const onReady = useCallback(() => setReady(true), []), onLeave = useCallback(() => setPlaying(false), [])
  const loaded = useProgress((state) => state.loaded), started = useProgress((state) => state.save.hasJournal || state.save.place !== null), stampIds = useProgress((state) => state.save.stampIds)
  const start = () => { close(); setPlaying(true) }
  const present = usePlayerStore((state) => state.present)
  useEffect(() => {
    if (!SUPPORTED || (playing ? present : ready && loaded)) hideLoader()
    else if (playing) showLoader({ label: justArrived() ? t('Đang tới {0}…', PLACE.name) : t('Đang xuống bãi biển…'), glass: ready })
    else if (ready) showLoader({ label: t('Đang mở Sổ Tay Di Sản…'), share: 0.9 })
  }, [ready, loaded, playing, present])

  if (!SUPPORTED) return <Unsupported />
  return (
    <div className="relative h-full">
      <Suspense>
        <Stage playing={playing && ready && loaded} onReady={onReady} onLeave={onLeave} />
      </Suspense>
      {!playing && <TitleScreen ready={ready && loaded} started={started} onStart={start} onMap={() => setPanel('map')} onSettings={() => setPanel('settings')} onRestart={() => { resetProgress(); setHour(emptySave().hour); start() }} />}
      {panel === 'settings' && <SettingsPanel onClose={close} onLoaded={() => { setHour(useProgress.getState().save.hour); close() }} />}
      {panel === 'map' && <MapSheet stampIds={stampIds} here={PLACE.id} onPick={(id) => (id === PLACE.id ? start() : travelTo(id))} onClose={close} />}
    </div>
  )
}

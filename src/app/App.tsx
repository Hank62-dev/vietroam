import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { loadPhotos } from '@/entities/photo'
import { usePlayerStore } from '@/entities/player'
import { emptySave, loadProgress, resetProgress, useProgress } from '@/entities/progress'
import { setHour } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { hasWebGL2 } from '@/shared/lib/webgl'
import { Dialog } from '@/shared/ui/dialog'
import { hideLoader, showLoader } from '@/shared/ui/loader'
import { SettingsPanel } from '@/widgets/settings-panel'
import { TitleScreen } from '@/widgets/title-screen'
import { VietnamMap } from '@/widgets/vietnam-map'
import { Unsupported } from './Unsupported'

const Stage = lazy(async () => {
  showLoader({ label: t('Đang tải Nha Trang…'), share: 0.3 })
  const stage = await import('./Stage')
  showLoader({ label: t('Đang dựng cảnh vịnh biển…'), share: 0.6 })
  return stage
})
const SUPPORTED = hasWebGL2()

void loadProgress().then(() => setHour(useProgress.getState().save.hour))
void loadPhotos()

export function App() {
  const [ready, setReady] = useState(false), [playing, setPlaying] = useState(false), [panel, setPanel] = useState<'map' | 'settings' | null>(null)
  const close = () => setPanel(null)
  const onReady = useCallback(() => setReady(true), []), onLeave = useCallback(() => setPlaying(false), [])
  const loaded = useProgress((state) => state.loaded), started = useProgress((state) => state.save.hasJournal || state.save.place !== null), stampIds = useProgress((state) => state.save.stampIds)
  const start = () => { close(); setPlaying(true) }
  const present = usePlayerStore((state) => state.present)
  useEffect(() => {
    if (!SUPPORTED || (playing ? present : ready && loaded)) hideLoader()
    else if (playing) showLoader({ label: t('Đang xuống bãi biển…'), glass: true })
    else if (ready) showLoader({ label: t('Đang mở Sổ Tay Di Sản…'), share: 0.9 })
  }, [ready, loaded, playing, present])

  if (!SUPPORTED) return <Unsupported />
  return (
    <div className="relative h-full">
      <Suspense>
        <Stage playing={playing} onReady={onReady} onLeave={onLeave} />
      </Suspense>
      {!playing && <TitleScreen ready={ready && loaded} started={started} onStart={start} onMap={() => setPanel('map')} onSettings={() => setPanel('settings')} onRestart={() => { resetProgress(); setHour(emptySave().hour); start() }} />}
      {panel === 'settings' && <SettingsPanel onClose={close} onLoaded={() => { setHour(useProgress.getState().save.hour); close() }} />}
      {panel === 'map' && (
        <Dialog label={t('Bản đồ Việt Nam')} onClose={close} className="h-dvh max-h-none w-[min(44rem,100vw)] max-w-none overflow-y-auto p-4 sm:h-auto sm:max-h-[94dvh] sm:rounded-md sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-hand text-xl/[1.8] sm:text-2xl/[1.8]">{t('Ông đã đi những đâu')}</h2>
            <button type="button" onClick={close} className="min-h-11 cursor-pointer rounded-md px-3 font-semibold hover:bg-ink/8">{t('Đóng')}</button>
          </div>
          <VietnamMap stampIds={stampIds} onPick={start} />
        </Dialog>
      )}
    </div>
  )
}

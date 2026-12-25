import { lazy, Suspense, useCallback, useState } from 'react'
import { loadPhotos } from '@/entities/photo'
import { loadProgress, resetProgress, useProgress } from '@/entities/progress'
import { hasWebGL2 } from '@/shared/lib/webgl'
import { TitleScreen } from '@/widgets/title-screen'
import { Unsupported } from './Unsupported'

const Stage = lazy(() => import('./Stage'))
const SUPPORTED = hasWebGL2()

void loadProgress()
void loadPhotos()

export function App() {
  const [ready, setReady] = useState(false), [playing, setPlaying] = useState(false)
  const onReady = useCallback(() => setReady(true), []), onLeave = useCallback(() => setPlaying(false), [])
  const loaded = useProgress((state) => state.loaded), started = useProgress((state) => state.save.hasJournal || state.save.place !== null)

  if (!SUPPORTED) return <Unsupported />
  return (
    <div className="relative h-full">
      <Suspense>
        <Stage playing={playing} onReady={onReady} onLeave={onLeave} />
      </Suspense>
      {!playing && <TitleScreen ready={ready && loaded} started={started} onStart={() => setPlaying(true)} onRestart={() => { resetProgress(); setPlaying(true) }} />}
    </div>
  )
}

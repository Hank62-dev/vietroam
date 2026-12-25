import { lazy, Suspense, useCallback, useState } from 'react'
import { hasWebGL2 } from '@/shared/lib/webgl'
import { TitleScreen } from '@/widgets/title-screen'
import { Unsupported } from './Unsupported'

const Stage = lazy(() => import('./Stage'))
const SUPPORTED = hasWebGL2()
const DEBUG = new URLSearchParams(location.search).has('debug')

export function App() {
  const [ready, setReady] = useState(false), [playing, setPlaying] = useState(false)
  const onReady = useCallback(() => setReady(true), []), onLeave = useCallback(() => setPlaying(false), [])

  if (!SUPPORTED) return <Unsupported />
  return (
    <div className="relative h-full">
      <Suspense>
        <Stage playing={playing} debug={DEBUG} onReady={onReady} onLeave={onLeave} />
      </Suspense>
      {!playing && <TitleScreen ready={ready} onStart={() => setPlaying(true)} />}
    </div>
  )
}

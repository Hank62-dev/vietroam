import { lazy, Suspense, useCallback, useState } from 'react'
import { hasWebGL2 } from '@/shared/lib/webgl'
import { TitleScreen } from '@/widgets/title-screen'
import { Unsupported } from './Unsupported'

const Stage = lazy(() => import('./Stage'))
const SUPPORTED = hasWebGL2()
const DEBUG = new URLSearchParams(location.search).has('debug')

export function App() {
  const [ready, setReady] = useState(false), [exploring, setExploring] = useState(false)
  const onReady = useCallback(() => setReady(true), [])

  if (!SUPPORTED) return <Unsupported />
  return (
    <div className="relative h-full">
      <Suspense>
        <Stage exploring={exploring} debug={DEBUG} onReady={onReady} />
      </Suspense>
      {exploring ? (
        <>
          <button
            type="button"
            onClick={() => setExploring(false)}
            className="absolute top-4 right-4 min-h-11 cursor-pointer rounded-md bg-ink/70 px-4 font-semibold hover:bg-ink"
          >
            Về màn đầu
          </button>
          <p className="pointer-events-none absolute inset-x-0 bottom-8 text-center text-shadow-md">Kéo để nhìn quanh, cuộn hoặc chụm để lại gần</p>
        </>
      ) : (
        <TitleScreen ready={ready} onStart={() => setExploring(true)} />
      )}
    </div>
  )
}

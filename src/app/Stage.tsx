import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { NoToneMapping } from 'three'
import { useSession } from '@/entities/session'
import { useQuality } from '@/entities/settings'
import { advanceDay } from '@/entities/time-of-day'
import { AdaptResolution } from '@/features/adapt-resolution'
import { PlayInterface, PlayScene, preloadPlay, region, Studio } from '@/pages/play'
import { DEBUG, FULL_DPR } from '@/shared/config/debug'
import { gameClock } from '@/shared/lib/game-clock'
import { beginFrame } from '@/shared/lib/pace'
import { DebugPanel, DebugProbe } from '@/widgets/debug-panel'
import { ContextWatch, LostPicture } from './LostPicture'
import { Picture } from './Picture'
import { TitleCamera } from './TitleCamera'

const { Scene, view, title: { home, look } } = region()

interface Props { playing: boolean; /** Something else covers the picture. */ asleep: boolean; /** Begin with the flight along the shore. */ arriving: boolean; onReady: () => void; onLeave: () => void }

/** Moves the game clock before anything else in the frame reads it. */
function ClockDriver() {
  useFrame((_, delta) => {
    beginFrame()
    gameClock.advance(delta)
    advanceDay(gameClock.delta)
  }, -100)
  return null
}

export default function Stage({ playing, asleep, arriving, onReady, onLeave }: Props) {
  const [settled, setSettled] = useState(false), [lost, setLost] = useState(false), reading = useSession((state) => state.mode === 'journal'), full = useQuality() === 'low' ? Math.min(FULL_DPR, 1.25) : FULL_DPR
  return (
    <>
      <Canvas
        className="touch-none"
        shadows="percentage"
        dpr={full}
        frameloop={asleep ? 'never' : 'always'}
        camera={{ fov: 50, near: 0.15, far: 4000, position: home }}
        gl={{ toneMapping: NoToneMapping, antialias: false }}
        // One frame is drawn in several steps, and the measurements are about all of them.
        onCreated={({ gl }) => { gl.info.autoReset = false; gl.debug.checkShaderErrors = DEBUG }}
        aria-label={view}
        role="img"
      >
        <ClockDriver />
        <ContextWatch onChange={setLost} />
        <Scene />
        {playing ? <Suspense><PlayScene /></Suspense> : <TitleCamera home={home} look={look} />}
        {settled && <Suspense><Studio /></Suspense>}
        <Picture onReady={() => { onReady(); setSettled(true); preloadPlay() }} />
        <AdaptResolution key={full} full={full} paused={reading} />
        {DEBUG && <DebugProbe />}
      </Canvas>
      {playing && <Suspense><PlayInterface debug={DEBUG} arriving={arriving} onLeave={onLeave} /></Suspense>}
      {DEBUG && <DebugPanel />}
      {lost && <LostPicture />}
    </>
  )
}

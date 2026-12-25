import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useRef, useState } from 'react'
import { NoToneMapping } from 'three'
import { useSession } from '@/entities/session'
import { useQuality } from '@/entities/settings'
import { advanceDay } from '@/entities/time-of-day'
import { AdaptResolution } from '@/features/adapt-resolution'
import { PlayInterface, PlayScene, preloadPlay, Studio } from '@/pages/play'
import { DEBUG, FULL_DPR } from '@/shared/config/debug'
import { t } from '@/shared/i18n'
import { gameClock } from '@/shared/lib/game-clock'
import { DebugPanel, DebugProbe } from '@/widgets/debug-panel'
import { NhaTrangBay } from '@/widgets/region-nha-trang'
import { ContextWatch, LostPicture } from './LostPicture'
import { Picture } from './Picture'
import { TitleCamera } from './TitleCamera'

interface Props { playing: boolean; onReady: () => void; onLeave: () => void }

/** Moves the game clock before anything else in the frame reads it. */
function ClockDriver() {
  useFrame((_, delta) => {
    gameClock.advance(delta)
    advanceDay(gameClock.delta)
  }, -100)
  return null
}

/** Reports once the first picture is on screen, after the shaders have compiled. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => { if (++frames.current === 2) onReady() })
  return null
}

export default function Stage({ playing, onReady, onLeave }: Props) {
  const [settled, setSettled] = useState(false), [lost, setLost] = useState(false), reading = useSession((state) => state.mode === 'journal'), full = useQuality() === 'low' ? Math.min(FULL_DPR, 1.25) : FULL_DPR
  return (
    <>
      <Canvas
        className="touch-none"
        shadows="percentage"
        dpr={full}
        camera={{ fov: 50, near: 0.15, far: 4000, position: [-9, 4.2, 17] }}
        gl={{ toneMapping: NoToneMapping, antialias: false }}
        // One frame is drawn in several steps, and the measurements are about all of them.
        onCreated={({ gl }) => { gl.info.autoReset = false }}
        aria-label={t('Vịnh Nha Trang buổi sớm')}
        role="img"
      >
        <ClockDriver />
        <ContextWatch onChange={setLost} />
        <NhaTrangBay />
        {playing ? <Suspense><PlayScene /></Suspense> : <TitleCamera />}
        {settled && <Suspense><Studio /></Suspense>}
        <Picture />
        <AdaptResolution key={full} full={full} paused={reading} />
        <ReadySignal onReady={() => { onReady(); setSettled(true); preloadPlay() }} />
        {DEBUG && <DebugProbe />}
      </Canvas>
      {playing && <Suspense><PlayInterface debug={DEBUG} onLeave={onLeave} /></Suspense>}
      {DEBUG && <DebugPanel />}
      {lost && <LostPicture />}
    </>
  )
}

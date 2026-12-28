import { Canvas, useFrame } from '@react-three/fiber'
import { startTransition, Suspense, useEffect, useState, type ReactNode } from 'react'
import { NoToneMapping } from 'three'
import { Crowd } from '@/entities/character'
import { useSession } from '@/entities/session'
import { useQuality } from '@/entities/settings'
import { advanceDay } from '@/entities/time-of-day'
import { AdaptResolution } from '@/features/adapt-resolution'
import { PlayInterface, PlayScene, preloadPlay, region, Studio } from '@/pages/play'
import { DEBUG, FULL_DPR } from '@/shared/config/debug'
import { gameClock } from '@/shared/lib/game-clock'
import { sortThings } from '@/shared/lib/order'
import { beginFrame } from '@/shared/lib/pace'
import { hold } from '@/shared/lib/readiness'
import { moveLoader } from '@/shared/ui/loader'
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

/** Lets React put up the scene in many small steps, between which the browser can go on moving the loading screen. */
function Unhurried({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (on) return
    startTransition(() => setOn(true))
    return hold()
  }, [on])
  return on && children
}

export default function Stage({ playing, asleep, arriving, onReady, onLeave }: Props) {
  const [settled, setSettled] = useState(false), [lost, setLost] = useState(false), reading = useSession((state) => state.mode === 'journal'), full = useQuality() === 'low' ? Math.min(FULL_DPR, 1.25) : FULL_DPR
  useEffect(() => { void preloadPlay().then(hold()) }, [])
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
        onCreated={({ gl }) => { sortThings(gl); gl.info.autoReset = false; gl.debug.checkShaderErrors = DEBUG }}
        aria-label={view}
        role="img"
      >
        <ClockDriver />
        <ContextWatch onChange={setLost} />
        <Unhurried><Scene /></Unhurried>
        <Crowd />
        {playing ? <Suspense><PlayScene /></Suspense> : <TitleCamera home={home} look={look} />}
        <Suspense><Studio on={settled} /></Suspense>
        <Picture onStep={(share) => { if (!settled) moveLoader(0.2 + share * 0.76) }} onReady={() => { onReady(); setSettled(true) }} />
        {/* Building the place says nothing about how fast it can be drawn. */}
        {settled && <AdaptResolution key={full} full={full} paused={reading} />}
        {DEBUG && <DebugProbe />}
      </Canvas>
      {playing && <Suspense><PlayInterface debug={DEBUG} arriving={arriving} onLeave={onLeave} /></Suspense>}
      {DEBUG && <DebugPanel />}
      {lost && <LostPicture />}
    </>
  )
}

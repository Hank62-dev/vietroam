import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import { NeutralToneMapping } from 'three'
import { AdaptResolution } from '@/features/adapt-resolution'
import { Player, preloadPlayer, TouchControls } from '@/features/move-player'
import { gameClock } from '@/shared/lib/game-clock'
import { DebugPanel, DebugProbe } from '@/widgets/debug-panel'
import { PlayHud } from '@/widgets/play-hud'
import { NhaTrangBay, nhaTrangShape, nhaTrangSpots } from '@/widgets/region-nha-trang'
import { TitleCamera } from './TitleCamera'

interface Props { playing: boolean; debug: boolean; onReady: () => void; onLeave: () => void }

const FULL_DPR = Math.min(devicePixelRatio, 1.5)

/** Moves the game clock before anything else in the frame reads it. */
function ClockDriver() {
  useFrame((_, delta) => gameClock.advance(delta), -100)
  return null
}

/** Reports once the first picture is on screen, after the shaders have compiled. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => { 
    if (++frames.current !== 2) return
    onReady()
    preloadPlayer()
  })
  return null
}

export default function Stage({ playing, debug, onReady, onLeave }: Props) {
  return (
    <>
      <Canvas
        className="touch-none"
        shadows="percentage"
        dpr={FULL_DPR}
        camera={{ fov: 50, near: 0.15, far: 4000, position: [-9, 4.2, 17] }}
        gl={{ toneMapping: NeutralToneMapping }}
        aria-label="Vịnh Nha Trang buổi sớm"
        role="img"
      >
        <ClockDriver />
        <NhaTrangBay />
        {playing
          ? <Suspense><Player shape={nhaTrangShape} spawn={nhaTrangSpots[0]!} /></Suspense>
          : <TitleCamera />}
        <AdaptResolution full={FULL_DPR} />
        <ReadySignal onReady={onReady} />
        {debug && <DebugProbe />}
      </Canvas>
      {playing && <TouchControls />}
      {playing && <PlayHud spots={nhaTrangSpots} onLeave={onLeave} />}
      {debug && <DebugPanel />}
    </>
  )
}

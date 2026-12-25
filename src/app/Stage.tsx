import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { NeutralToneMapping } from 'three'
import { gameClock } from '@/shared/lib/game-clock'
import { DebugPanel, DebugProbe } from '@/widgets/debug-panel'
import { NhaTrangBay } from '@/widgets/region-nha-trang'
import { TitleCamera } from './TitleCamera'

interface Props { exploring: boolean; debug: boolean; onReady: () => void }

/** Moves the game clock before anything else in the frame reads it. */
function ClockDriver() {
  useFrame((_, delta) => gameClock.advance(delta), -100)
  return null
}

/** Reports once the first picture is on screen, after the shaders have compiled. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => { if (++frames.current === 2) onReady() })
  return null
}

export default function Stage({ exploring, debug, onReady }: Props) {
  return (
    <>
      <Canvas
        className="touch-none"
        dpr={[1, 1.5]}
        camera={{ fov: 50, near: 0.1, far: 2500, position: [-9, 4.2, 17] }}
        gl={{ toneMapping: NeutralToneMapping }}
        aria-label="Vịnh Nha Trang buổi sớm nhìn từ bãi biển"
        role="img"
      >
        <ClockDriver />
        <NhaTrangBay />
        {exploring
          ? <OrbitControls makeDefault target={[0, 4, 0]} enablePan={false} minDistance={8} maxDistance={55} minPolarAngle={0.7} maxPolarAngle={1.52} />
          : <TitleCamera />}
        <ReadySignal onReady={onReady} />
        {debug && <DebugProbe />}
      </Canvas>
      {debug && <DebugPanel />}
    </>
  )
}

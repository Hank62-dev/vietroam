import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { playerView } from '@/entities/player'
import { createFrameMeter } from '@/shared/lib/frame-stats'
import { useDebugStore } from './store'

/** Goes inside the canvas and measures it. */
export function DebugProbe() {
  const meter = useRef<ReturnType<typeof createFrameMeter>>(null)
  useFrame(({ gl, scene, camera }, delta) => {
    if (!meter.current) Object.assign(window, { stage: { gl, scene, camera } })   // for measuring by hand
    meter.current ??= createFrameMeter()
    const stats = meter.current(delta)
    // The counts are those of the previous frame: this runs before the current one is drawn.
    if (!stats) return
    const { calls, triangles } = gl.info.render, place = playerView.position.toArray().map((value) => value.toFixed(1)).join(' / ')
    useDebugStore.setState({ reading: { ...stats, calls, triangles, dpr: gl.getPixelRatio(), place } })
  })
  return null
}

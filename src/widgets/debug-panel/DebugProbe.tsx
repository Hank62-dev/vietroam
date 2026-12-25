import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { createFrameMeter } from '@/shared/lib/frame-stats'
import { useDebugStore } from './store'

/** Goes inside the canvas and measures it. */
export function DebugProbe() {
  const meter = useRef<ReturnType<typeof createFrameMeter>>(null)
  useFrame(({ gl }, delta) => {
    meter.current ??= createFrameMeter()
    const stats = meter.current(delta)
    // The counts are those of the previous frame: this runs before the current one is drawn.
    if (stats) useDebugStore.setState({ reading: { ...stats, calls: gl.info.render.calls, triangles: gl.info.render.triangles } })
  })
  return null
}

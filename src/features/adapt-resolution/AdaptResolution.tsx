import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { reportStruggle } from '@/entities/settings'
import { STILL } from '@/shared/config/debug'
import { createGovernor } from './governor'

/** Draws fewer pixels on machines that cannot keep up. */
export function AdaptResolution({ full, paused }: { full: number; paused: boolean }) {
  const governor = useRef<ReturnType<typeof createGovernor>>(null)
  useFrame(({ setDpr }, delta) => {
    if (paused || STILL) return                                              // nothing is drawn, so there is nothing to measure
    governor.current ??= createGovernor()
    const scale = governor.current.frame(delta)
    if (scale !== null) setDpr(full * scale)
    if (governor.current.struggling) reportStruggle()
  })
  return null
}

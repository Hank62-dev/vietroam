import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { createGovernor } from './governor'

/** Draws fewer pixels on machines that cannot keep up. */
export function AdaptResolution({ full }: { full: number }) {
  const governor = useRef<ReturnType<typeof createGovernor>>(null)
  useFrame(({ setDpr }, delta) => {
    governor.current ??= createGovernor()
    const scale = governor.current.frame(delta)
    if (scale !== null) setDpr(full * scale)
  })
  return null
}

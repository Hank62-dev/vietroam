import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

/** Behind the open journal the world stands still, and is only drawn again when the picture changes its size. */
export function StillWorld() {
  const drawn = useRef('')
  // A positive priority makes this the one place that draws.
  useFrame(({ gl, scene, camera, size }) => {
    const now = `${size.width} ${size.height} ${gl.getPixelRatio()}`
    if (drawn.current === now) return
    drawn.current = now
    gl.render(scene, camera)
  }, 1)
  return null
}

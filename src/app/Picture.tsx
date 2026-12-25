import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector2 } from 'three'
import { useSession } from '@/entities/session'
import { useQuality } from '@/entities/settings'
import { createDarkroom, type Darkroom } from '@/shared/lib/darkroom'
import { createPass, SCREEN, type Pass } from '@/shared/lib/post'

const pixels = new Vector2()

/**
 * Draws every frame, except in photo mode, where the camera of the player does it. Behind the open journal
 * the world stands still, and is only drawn again when the picture changes its size.
 */
export function Picture() {
  const quality = useQuality(), gl = useThree((state) => state.gl), room = useRef<Darkroom>(null), screen = useRef<Pass>(null), drawn = useRef('')
  useEffect(() => {
    const made = createDarkroom({ corners: quality === 'high', samples: quality === 'high' ? 4 : 2 }), pass = createPass({ tColor: { value: made.texture } }, SCREEN)
    room.current = made
    screen.current = pass
    drawn.current = ''
    return () => { room.current = screen.current = null; made.dispose(); pass.dispose() }
  }, [quality, gl])

  // A positive priority makes this the one place that draws.
  useFrame(({ scene, camera }) => {
    const { mode } = useSession.getState(), { x, y } = gl.getDrawingBufferSize(pixels), now = mode === 'journal' ? `${x} ${y}` : ''
    if (mode === 'photo' || !room.current || !screen.current || (now && drawn.current === now)) return
    drawn.current = now
    gl.info.reset()
    room.current.expose(gl, scene, camera, x, y)
    screen.current.draw(gl)
  }, 1)
  return null
}

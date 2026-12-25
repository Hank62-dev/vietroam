import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector2 } from 'three'
import { useSession } from '@/entities/session'
import { useQuality } from '@/entities/settings'
import { FULL_DPR } from '@/shared/config/debug'
import { createDarkroom, type Darkroom } from '@/shared/lib/darkroom'
import { drawAgain, drawn as rest, drawsNow } from '@/shared/lib/pace'
import { createPass, SCREEN, type Pass } from '@/shared/lib/post'

const pixels = new Vector2()

/** The fewer pixels are drawn, the more their edges have to be helped. */
function sharpen({ uniforms }: Pass, size: Vector2, share: number) {
  (uniforms.uSize!.value as Vector2).copy(size)
  uniforms.uSharp!.value = 0.35 + 0.9 * Math.max(1 - share, 0)
}

/**
 * Draws every frame, except in photo mode, where the camera of the player does it. Behind the open journal
 * the world stands still, and is only drawn again when the picture changes its size.
 */
export function Picture({ onReady }: { onReady: () => void }) {
  const quality = useQuality(), gl = useThree((state) => state.gl), room = useRef<Darkroom>(null), screen = useRef<Pass>(null), drawn = useRef(''), stage = useRef<'new' | 'preparing' | 'ready'>('new'), frames = useRef(0)
  useEffect(() => {
    const made = createDarkroom({ corners: quality === 'high', samples: quality === 'high' ? 4 : 2 }), pass = createPass({ tColor: { value: made.texture }, uSize: { value: new Vector2() }, uSharp: { value: 0 } }, SCREEN)
    room.current = made
    screen.current = pass
    drawn.current = ''
    drawAgain()
    return () => { room.current = screen.current = null; made.dispose(); pass.dispose() }
  }, [quality, gl])

  // A positive priority makes this the one place that draws.
  useFrame(({ scene, camera }) => {
    const { mode } = useSession.getState(), { x, y } = gl.getDrawingBufferSize(pixels), now = mode === 'journal' ? `${x} ${y}` : ''
    if (mode === 'photo' || !room.current || !screen.current || (now && drawn.current === now) || !drawsNow()) return
    if (stage.current !== 'ready') {
      if (stage.current === 'new') {
        const done = () => { stage.current = 'ready' }
        stage.current = 'preparing'
        room.current.prepare(gl, scene, camera).then(done, done)     // what could not be prepared is made when it is drawn
      }
      return
    }
    drawn.current = now
    gl.info.reset()
    room.current.expose(gl, scene, camera, x, y)
    sharpen(screen.current, pixels, gl.getPixelRatio() / FULL_DPR)
    screen.current.draw(gl)
    if (++frames.current === 2) onReady()
    if (frames.current >= 2) rest()
  }, 1)
  return null
}

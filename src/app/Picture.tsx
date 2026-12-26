import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Mesh, Points, Texture, Vector2, type Material, type Object3D, type Scene } from 'three'
import { useSession } from '@/entities/session'
import { useQuality } from '@/entities/settings'
import { FULL_DPR } from '@/shared/config/debug'
import { createDarkroom, type Darkroom } from '@/shared/lib/darkroom'
import { drawAgain, drawn as rest, drawsNow } from '@/shared/lib/pace'
import { createPass, SCREEN, type Pass } from '@/shared/lib/post'
import { complete, share } from '@/shared/lib/readiness'
import { shaderCount, shadersReady } from '@/shared/lib/shaders'
import { bayUniforms } from '@/shared/nature/shaders/common'

const pixels = new Vector2()
/** Milliseconds after which the place opens even if a file is still on its way. */
const PATIENCE = 15_000
/** Frames without anything new before the place counts as complete: what has just arrived still has to be put up. */
const QUIET = 6

/** Pictures nobody sees, drawn behind the loading screen. */
const REHEARSALS = 14

/** The fewer pixels are drawn, the more their edges have to be helped. */
function sharpen({ uniforms }: Pass, size: Vector2, share: number) {
  (uniforms.uSize!.value as Vector2).copy(size)
  uniforms.uSharp!.value = 0.35 + 0.9 * Math.max(1 - share, 0)
}

/** Every picture that lies on something in the scene. */
function texturesOf(scene: Scene) {
  const found = new Set<Texture>(), look = (material: Material) => { for (const value of Object.values(material)) if (value instanceof Texture && value.image) found.add(value) }
  scene.traverse((object) => { if (object instanceof Mesh) for (const material of [object.material as Material | Material[]].flat()) look(material) })
  for (const { value } of [bayUniforms.uColours, bayUniforms.uReliefs]) if (value) found.add(value)
  return [...found]
}

/** Handing every shape to the card in one picture would stop everything for a second, so the first pictures show a few things each. Returns what is to be done before each of them. */
function rehearsals(scene: Scene) {
  const all: [Object3D, number][] = []
  scene.traverse((object) => { if (object instanceof Mesh || object instanceof Points) all.push([object, object.layers.mask]) })
  const few = Math.ceil(all.length / REHEARSALS), hide = () => { for (const [object] of all) object.layers.mask = 0 }, show = (things: typeof all) => { for (const [object, mask] of things) object.layers.mask = mask }
  return [...Array.from({ length: REHEARSALS }, (_, i) => () => { hide(); show(all.slice(i * few, (i + 1) * few)) }), () => show(all)].reverse()
}

interface Props {
  onReady: () => void
  /** Hears how far the place is, 0 to 1. */
  onStep: (share: number) => void
}

/**
 * Draws every frame, except in photo mode, where the camera of the player does it. Behind the open journal
 * the world stands still, and is only drawn again when the picture changes its size.
 * Nothing is drawn before the place is complete, its shaders are made and its pictures lie on the card.
 */
export function Picture({ onReady, onStep }: Props) {
  const quality = useQuality(), gl = useThree((state) => state.gl), room = useRef<Darkroom>(null), screen = useRef<Pass>(null), drawn = useRef(''), frames = useRef(0)
  const stage = useRef<'building' | 'shaders' | 'pictures' | 'ready'>('building'), quiet = useRef(0), since = useRef(0), waiting = useRef<Texture[]>([]), hidden = useRef<(() => void)[]>([])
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
    if (!room.current || !screen.current) return
    if (stage.current === 'building') {
      since.current ||= performance.now()
      quiet.current = complete() ? quiet.current + 1 : 0
      onStep(share() * 0.55)
      if (quiet.current < QUIET && performance.now() - since.current < PATIENCE) return
      stage.current = 'shaders'
      room.current.ask(gl, scene, camera)
      screen.current.ask(gl, true)
      const wanted = shaderCount(gl)
      void shadersReady(gl, (ready) => onStep(0.55 + ready * 0.25)).then(() => {
        waiting.current = texturesOf(scene)
        // Something may have come in meanwhile.
        stage.current = shaderCount(gl) > wanted ? 'building' : 'pictures'
      })
      return
    }
    if (stage.current === 'shaders') return
    if (stage.current === 'pictures') {
      const next = waiting.current.pop()
      if (next) { onStep(0.88 - Math.min(waiting.current.length, 8) * 0.01); return gl.initTexture(next) }
      stage.current = 'ready'
      hidden.current = rehearsals(scene)
    }
    const rehearse = hidden.current.pop()
    if (rehearse) {
      rehearse()
      onStep(1 - (hidden.current.length / REHEARSALS) * 0.12)
      if (hidden.current.length) return room.current.expose(gl, scene, camera, ...gl.getDrawingBufferSize(pixels).toArray())
    }
    const { mode } = useSession.getState(), { x, y } = gl.getDrawingBufferSize(pixels), now = mode === 'journal' ? `${x} ${y}` : ''
    if (mode === 'photo' || (now && drawn.current === now) || !drawsNow()) return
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

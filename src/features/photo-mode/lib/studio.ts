import { Vector2, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three'
import { createDarkroom } from '@/shared/lib/darkroom'
import { createPass, passToCanvas, toJpeg } from '@/shared/lib/post'
import { PICTURE_ASPECT } from '@/shared/config/scene'
import { PHOTO } from './photo-shader'

export interface Look { blur: number; filter: number; /** In stops. */ ev: number; /** The sharp place, from the top left. */ point: { x: number; y: number } }

const THUMBNAIL = 420

/** Draws through the lens: to the viewfinder while aiming, or into a picture file. */
export function createStudio(corners: boolean) {
  const room = createDarkroom({ corners })
  const uniforms = {
    tColor: { value: room.texture }, tDepth: { value: room.depth },
    uSize: { value: new Vector2() }, uRange: { value: new Vector2() }, uBlur: { value: 0 }, uTime: { value: 0 }, uFilter: { value: 0 }, uExposure: { value: 1 }, uPoint: { value: new Vector2(0.5, 0.5) },
  }
  const pass = createPass(uniforms, PHOTO)

  function drawScene(gl: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, look: Look, width: number, height: number) {
    uniforms.uSize.value.set(width, height)
    uniforms.uRange.value.set(camera.near, camera.far)
    uniforms.uBlur.value = look.blur
    uniforms.uFilter.value = look.filter
    uniforms.uExposure.value = 2 ** look.ev
    uniforms.uPoint.value.set(look.point.x, 1 - look.point.y)
    uniforms.uTime.value = performance.now() / 1000
    room.expose(gl, scene, camera, width, height)
  }

  return {
    /** `frame` is in CSS pixels from the bottom left, as the renderer counts. */
    preview(gl: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, look: Look, frame: { x: number; y: number; width: number; height: number }) {
      const density = gl.getPixelRatio()
      drawScene(gl, scene, camera, look, Math.max(Math.round(frame.width * density), 1), Math.max(Math.round(frame.height * density), 1))
      gl.setViewport(frame.x, frame.y, frame.width, frame.height)
      pass.draw(gl)
    },
    async take(gl: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, look: Look, width: number) {
      const height = Math.round(width / PICTURE_ASPECT)
      drawScene(gl, scene, camera, look, width, height)
      const picture = await passToCanvas(gl, pass, width, height), small = document.createElement('canvas')
      small.width = THUMBNAIL
      small.height = THUMBNAIL / PICTURE_ASPECT
      small.getContext('2d')!.drawImage(picture, 0, 0, small.width, small.height)
      const [image, thumbnail] = await Promise.all([toJpeg(picture), toJpeg(small, 0.85)])
      return { image, thumbnail }
    },
    dispose() {
      room.dispose()
      pass.dispose()
    },
  }
}

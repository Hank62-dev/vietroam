import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { BufferAttribute, CanvasTexture, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SIGNS } from '../lib/signs'
import { bayUniforms } from '../shaders/common'

const WIDTH = 1024, ROW = 80, FONT = '"Be Vietnam Pro", sans-serif'

/** Every sign of the town, painted into one picture. */
function paint(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  for (const [i, { text, size: [w, h], ink, paper, free }] of SIGNS.entries()) {
    const y = i * ROW, wide = Math.min((w / h) * ROW, WIDTH)
    if (free) {
      context.fillStyle = ink
      context.font = `800 ${ROW * 0.78}px ${FONT}`
      context.fillText(text, wide / 2, y + ROW * 0.58, wide - 8)
      continue
    }
    context.fillStyle = paper
    context.fillRect(0, y, wide, ROW)
    context.strokeStyle = context.fillStyle = ink
    context.lineWidth = 3
    context.strokeRect(6, y + 6, wide - 12, ROW - 12)
    context.font = `700 ${ROW * 0.52}px ${FONT}`
    context.fillText(text, wide / 2, y + ROW * 0.54, wide - 36)
  }
}

function createSigns() {
  const height = SIGNS.length * ROW
  return mergeGeometries(SIGNS.map(({ at, size: [w, h], turn = 0 }, i) => {
    const plane = new PlaneGeometry(w, h), uv = plane.getAttribute('uv') as BufferAttribute, wide = Math.min((w / h) * ROW, WIDTH) / WIDTH
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * wide, 1 - ((i + 1 - uv.getY(k)) * ROW) / height)
    // A plane faces +z; the signs face -z.
    return plane.rotateY(Math.PI + turn).translate(...at)
  }))
}

export function Signs() {
  const geometry = useMemo(() => createSigns(), [])
  const { material, canvas } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = SIGNS.length * ROW
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    return { material: new MeshBasicMaterial({ map, alphaTest: 0.4 }), canvas }
  }, [])
  useEffect(() => {
    let gone = false
    // Text needs its font first; without it the fallback is still readable.
    void document.fonts.load(`700 40px ${FONT}`, 'ỆẾỢ').catch(() => []).then(() => {
      if (gone) return
      paint(canvas)
      material.map!.needsUpdate = true
    })
    return () => { gone = true }
  }, [canvas, material])
  // Lit by the day, and by their own lamps at night.
  useFrame(() => { material.color.setScalar(Math.max(bayUniforms.uDay.value * 0.95, bayUniforms.uNight.value * 1.1)) })
  return <mesh geometry={geometry} material={material} />
}

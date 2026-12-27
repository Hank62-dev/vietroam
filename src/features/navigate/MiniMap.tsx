import { useEffect, useRef } from 'react'
import { playerView } from '@/entities/player'
import { t } from '@/shared/i18n'
import { controls } from '@/shared/lib/controls'
import { useAtlas } from './Cartographer'
import { useWay } from './model'

/** Metres from the middle to the rim, on foot and on the motorbike. */
const REACH = { foot: 46, bike: 95 }
const RED = '#c8291d', PAPER = '#fff8e6'

/** Everything around the player, with the way they look pointing up. */
function draw(canvas: HTMLCanvasElement, reach: number, marks: readonly { x: number; z: number }[]) {
  const pen = canvas.getContext('2d')!, side = canvas.width, half = side / 2, zoom = half / reach, { near, atlas: whole } = useAtlas.getState(), { goal, legs, leg, muted, arrived } = useWay.getState(), { x, z } = playerView.position
  pen.setTransform(1, 0, 0, 1, 0, 0)
  pen.fillStyle = '#a9d3d6'
  pen.fillRect(0, 0, side, side)
  const pixel = side / 150
  pen.translate(half, half)
  pen.rotate(controls.yaw)
  pen.scale(zoom, zoom)
  pen.translate(-x, -z)
  const atlas = near && Math.abs((near.edge.x[0] + near.edge.x[1]) / 2 - x) < 130 && Math.abs((near.edge.z[0] + near.edge.z[1]) / 2 - z) < 130 ? near : whole
  if (atlas) {
    // Only the part that can be seen: cutting it out is far cheaper than drawing the whole.
    const { picture, edge, scale } = atlas, wide = reach * 1.45, left = Math.max(x - wide, edge.x[0]), top = Math.max(z - wide, edge.z[0]), right = Math.min(x + wide, edge.x[1]), low = Math.min(z + wide, edge.z[1])
    if (right > left && low > top) pen.drawImage(picture, (left - edge.x[0]) * scale, (top - edge.z[0]) * scale, (right - left) * scale, (low - top) * scale, left, top, right - left, low - top)
  }
  const points = !muted && !arrived ? legs?.[leg]?.points : undefined
  if (points) {
    pen.lineJoin = pen.lineCap = 'round'
    for (const [color, width] of [[PAPER, 7], [RED, 4]] as const) {
      pen.beginPath()
      for (const [px, , pz] of points) pen.lineTo(px, pz)
      pen.strokeStyle = color
      pen.lineWidth = (width * pixel) / zoom
      pen.stroke()
    }
  }
  const dot = (at: { x: number; z: number }, size: number, color: string, always: boolean) => {
    let dx = at.x - x, dz = at.z - z
    const away = Math.hypot(dx, dz), rim = reach * 0.9
    if (away > rim) { if (!always) return; dx *= rim / away; dz *= rim / away }
    pen.beginPath()
    pen.arc(x + dx, z + dz, (size * pixel) / zoom, 0, Math.PI * 2)
    pen.fillStyle = color
    pen.fill()
    pen.lineWidth = (1.8 * pixel) / zoom
    pen.strokeStyle = PAPER
    pen.stroke()
  }
  for (const mark of marks) dot(mark, 3.6, '#d98a1e', false)
  // On the way to a boat, the boat is what one walks to.
  const next = legs?.[leg]?.then?.from ?? goal?.position
  if (next) dot({ x: next[0], z: next[2] }, 6, RED, true)
  // North
  pen.setTransform(1, 0, 0, 1, half, half)
  pen.rotate(controls.yaw)
  pen.translate(0, -half + 12 * pixel)
  pen.rotate(-controls.yaw)
  pen.font = `800 ${11 * pixel}px "Be Vietnam Pro", sans-serif`
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.lineWidth = 3 * pixel
  pen.strokeStyle = PAPER
  pen.strokeText(t('B'), 0, 0)
  pen.fillStyle = '#12343a'
  pen.fillText(t('B'), 0, 0)
  // The player
  pen.setTransform(1, 0, 0, 1, half, half)
  pen.rotate(controls.yaw - playerView.facing)
  pen.beginPath()
  pen.moveTo(0, -9 * pixel); pen.lineTo(6.5 * pixel, 7 * pixel); pen.lineTo(0, 3.5 * pixel); pen.lineTo(-6.5 * pixel, 7 * pixel); pen.closePath()
  pen.fillStyle = '#12343a'
  pen.strokeStyle = PAPER
  pen.lineJoin = 'round'
  pen.lineWidth = 2.6 * pixel
  pen.stroke()
  pen.fill()
}

/** The round map in the corner. `marks` are the other places where somebody waits. */
export function MiniMap({ marks }: { marks: readonly { x: number; z: number }[] }) {
  const canvas = useRef<HTMLCanvasElement>(null), reach = useRef(REACH.foot)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!canvas.current || document.hidden) return
      reach.current += ((playerView.riding || playerView.gliding ? REACH.bike : REACH.foot) - reach.current) * 0.12
      draw(canvas.current, reach.current, marks)
    }, 60)
    return () => clearInterval(timer)
  }, [marks])
  return <canvas ref={canvas} width={300} height={300} aria-hidden className="block size-full rounded-full" />
}

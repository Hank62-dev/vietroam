import { useEffect, useRef, useState } from 'react'
import { useSettings } from '@/entities/settings'
import { clamp, smoothstep } from '@/shared/lib/math'
import { fbm2 } from '@/shared/lib/noise'

const WIDTH = 600, HEIGHT = 400, SECONDS = 4.2, WAIT = 0.9
/** Coarse grid for the order in which the paper gets wet. Pixels in between are interpolated. */
const CELL = 5
/** Width of the wet border, as a share of the whole time. */
const SOFT = 0.1

const DROPS = [[0.3, 0.62], [0.72, 0.45], [0.5, 0.2], [0.12, 0.2], [0.9, 0.85]] as const

/** For every pixel the moment, 0 to 1, when the paint reaches it: spreading from a few drops with ragged edges. */
function wettingOrder() {
  const columns = WIDTH / CELL + 1, rows = HEIGHT / CELL + 1, coarse = new Float32Array(columns * rows)
  let last = 0
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const x = i / (columns - 1), y = j / (rows - 1)
    const drop = Math.min(...DROPS.map(([dx, dy], k) => Math.hypot((x - dx) * 1.5, y - dy) + k * 0.09))
    const moment = drop + (fbm2(x * 9 + 3, y * 6 + 3, 4) - 0.5) * 0.75
    coarse[j * columns + i] = moment
    last = Math.max(last, moment)
  }
  const order = new Float32Array(WIDTH * HEIGHT)
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL), u = x / CELL - i, v = y / CELL - j, at = j * columns + i
    const top = coarse[at]! * (1 - u) + coarse[at + 1]! * u, bottom = coarse[at + columns]! * (1 - u) + coarse[at + columns + 1]! * u
    order[y * WIDTH + x] = Math.max((top * (1 - v) + bottom * v) / last, 0)
  }
  return order
}

/** The pencil drawing takes on its colours, like water running into dry paint. */
export function ColourReveal({ pencil, colour, alt, onDone }: { pencil: string; colour: string; alt: string; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), [done, setDone] = useState(false)
  const finish = useRef(onDone)
  useEffect(() => { finish.current = onDone })

  useEffect(() => {
    let frame = 0, stopped = false
    const end = () => { if (!stopped) { setDone(true); finish.current() } }
    const image = new Image()
    image.src = colour
    image.decode().then(() => {
      const context = canvas.current?.getContext('2d', { willReadFrequently: true })
      if (stopped || !context) return
      if (useSettings.getState().calm) return end()
      context.drawImage(image, 0, 0, WIDTH, HEIGHT)
      const picture = context.getImageData(0, 0, WIDTH, HEIGHT), source = picture.data.slice(), { data } = picture, order = wettingOrder()
      context.clearRect(0, 0, WIDTH, HEIGHT)
      const start = performance.now() + WAIT * 1000
      const paint = (now: number) => {
        const time = clamp((now - start) / (SECONDS * 1000), 0, 1), front = smoothstep(-0.15, 1, time) * (1 + SOFT)
        for (let i = 0, p = 0; i < order.length; i++, p += 4) {
          const wet = clamp((front - order[i]!) / SOFT, 0, 1), pool = 1 - wet * (1 - wet) * 1.1      // pigment gathers at the edge
          data[p] = source[p]! * pool
          data[p + 1] = source[p + 1]! * pool
          data[p + 2] = source[p + 2]! * pool
          data[p + 3] = wet * 255
        }
        context.putImageData(picture, 0, 0)
        if (time < 1) frame = requestAnimationFrame(paint)
        else end()
      }
      frame = requestAnimationFrame(paint)
    }).catch(end)
    return () => { stopped = true; cancelAnimationFrame(frame) }
  }, [colour])

  return (
    <div className="relative size-full">
      <img src={done ? colour : pencil} alt={alt} className="size-full object-cover" />
      {!done && <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden className="absolute inset-0 size-full" />}
    </div>
  )
}

import { useEffect, useRef, type PointerEvent } from 'react'
import { t } from '@/shared/i18n'
import { controls, look, releaseAll } from '@/shared/lib/controls'

const REACH = 52

/** Left half of the screen is a stick that appears under the thumb, right half looks around. */
export function TouchControls({ jump = true, water = false }: { jump?: boolean; /** In the sea: buttons for down and up. */ water?: boolean }) {
  const ring = useRef<HTMLDivElement>(null), knob = useRef<HTMLDivElement>(null)
  const stick = useRef<{ id: number; x: number; y: number }>(null), eye = useRef<{ id: number; x: number; y: number }>(null)
  useEffect(() => releaseAll, [])

  const down = (event: PointerEvent<HTMLDivElement>) => {
    const { pointerId: id, pointerType, clientX: x, clientY: y } = event
    if (pointerType === 'mouse') return                             // a laptop with a touch screen has both
    event.currentTarget.setPointerCapture(id)
    if (x < innerWidth / 2 && !stick.current) {
      stick.current = { id, x, y }
      if (ring.current) { ring.current.style.translate = `${x}px ${y}px`; ring.current.style.opacity = '1' }
    } else if (!eye.current) eye.current = { id, x, y }
  }
  const move = ({ pointerId, clientX: x, clientY: y }: PointerEvent) => {
    if (stick.current?.id === pointerId) {
      const dx = x - stick.current.x, dy = y - stick.current.y, short = Math.max(Math.hypot(dx, dy) / REACH, 1)
      controls.stick.x = dx / short / REACH
      controls.stick.y = -dy / short / REACH
      if (knob.current) knob.current.style.translate = `${dx / short}px ${dy / short}px`
    } else if (eye.current?.id === pointerId) {
      look(x - eye.current.x, y - eye.current.y, 0.006)
      eye.current.x = x
      eye.current.y = y
    }
  }
  const up = ({ pointerId }: PointerEvent) => {
    if (eye.current?.id === pointerId) eye.current = null
    if (stick.current?.id !== pointerId) return
    stick.current = null
    controls.stick.x = controls.stick.y = 0
    if (ring.current) ring.current.style.opacity = '0'
    if (knob.current) knob.current.style.translate = '0 0'
  }

  return (
    <div className="absolute inset-0 hidden touch-none select-none pointer-coarse:block">
      <div data-testid="touch-area" className="absolute inset-0" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div ref={ring} className="pointer-events-none absolute -top-14 -left-14 size-28 rounded-full border-2 border-paper/70 bg-ink/25 opacity-0">
        <div ref={knob} className="absolute inset-0 m-auto size-12 rounded-full bg-paper/80" />
      </div>
      {water && (['dive', 'jump'] as const).map((action, i) => (
        <button
          key={action}
          type="button"
          onPointerDown={() => { controls.held.add(action) }}
          onPointerUp={() => { controls.held.delete(action) }}
          onPointerCancel={() => { controls.held.delete(action) }}
          onPointerLeave={() => { controls.held.delete(action) }}
          className={`absolute right-6 size-18 rounded-full border-2 border-paper bg-sea/90 font-semibold active:scale-95 ${i ? 'bottom-[calc(max(2rem,env(safe-area-inset-bottom))+5.5rem)]' : 'bottom-[max(2rem,env(safe-area-inset-bottom))]'}`}
        >
          {action === 'dive' ? t('Lặn') : t('Ngoi lên')}
        </button>
      ))}
      {jump && !water && <button
        type="button"
        onPointerDown={() => { controls.jump = true }}
        className="absolute right-6 bottom-[max(2rem,env(safe-area-inset-bottom))] size-18 rounded-full border-2 border-paper bg-seal/90 font-semibold active:scale-95"
      >
        {t('Nhảy')}
      </button>}
    </div>
  )
}

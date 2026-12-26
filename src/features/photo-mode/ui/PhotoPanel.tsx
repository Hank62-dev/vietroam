import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { KeyCap, useSettings } from '@/entities/settings'
import { useSketchArt, type Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { keyName } from '@/shared/lib/bindings'
import { playEffect } from '@/shared/lib/sound'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { apertureOf, focalLength, STOPS } from '../lib/exposure'
import { pressShutter, useLens, ZOOM } from '../lib/lens'
import { FilmDial } from './FilmDial'
import { Finder } from './Finder'
import { Wheel } from './Wheel'

interface Props {
  sketches: readonly Sketch[]
  /** Shown over the viewfinder after a photo. */
  message: ReactNode
  onClose: () => void
  /** Sits down right here until the light is right. */
  onWait: () => void
}

/** A click on the picture, unlike a drag that turns the camera, chooses what is sharp. */
function useFocusPoint() {
  useEffect(() => {
    const stop = new AbortController(), from = { x: 0, y: 0 }
    addEventListener('pointerdown', ({ clientX, clientY }) => { from.x = clientX; from.y = clientY }, { signal: stop.signal })
    addEventListener('pointerup', ({ target, clientX, clientY }) => {
      const finder = document.querySelector('.photo-finder')
      if (!finder || Math.hypot(clientX - from.x, clientY - from.y) > 5 || !(target instanceof HTMLElement) || target.closest('button, label, section')) return
      const { left, top, width, height } = finder.getBoundingClientRect(), x = (clientX - left) / width, y = (clientY - top) / height
      if (x < 0 || x > 1 || y < 0 || y > 1) return
      playEffect('focus')
      useLens.setState(({ point: { times } }) => ({ point: { x, y, times: times + 1 } }))
    }, { signal: stop.signal })
    return () => stop.abort()
  }, [])
}

/** The back of the camera: screen in the middle, rings and dials beside it, or below it on a phone held upright. */
export function PhotoPanel({ sketches, message, onClose, onWait }: Props) {
  const { fov, roll, blur, ev, grid, overlay, busy, sketchId, hint, match, early, presses } = useLens()
  const art = useSketchArt((all) => (sketchId ? all[sketchId] : undefined)), sketch = sketches.find(({ id }) => id === sketchId)
  const finder = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null)
  const set = useLens.setState, keys = useSettings((state) => state.keys)
  useShortcut('Escape', onClose)
  useShortcut('act', onWait, early)
  useFocusPoint()

  // The renderer has to know where the viewfinder is.
  useLayoutEffect(() => {
    const measure = () => {
      if (!finder.current || !body.current) return
      const outer = body.current.getBoundingClientRect(), { x, y, width, height } = finder.current.getBoundingClientRect()
      useLens.setState({ frame: { x: x - outer.x, y: y - outer.y, width, height } })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(finder.current!)
    observer.observe(body.current!)
    measure()
    return () => observer.disconnect()
  }, [])

  // A click must not leave the focus on a button, or the next Space would press that again instead of the shutter.
  const keepShutter = (event: MouseEvent) => { if (!(event.target instanceof HTMLInputElement && event.target.type === 'range')) event.preventDefault() }
  const key = 'flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-gradient-to-b from-[#43484c] to-[#202325] px-3 text-sm font-semibold shadow-[0_2px_5px_#000b,inset_0_1px_0_#ffffff30] active:translate-y-px'
  return (
    <div ref={body} className="photo-body pointer-events-none absolute inset-0 grid">
      <div onMouseDown={keepShutter} className="photo-power pointer-events-auto flex items-center px-4">
        <button type="button" onClick={onClose} className={key}><span aria-hidden className="size-2 rounded-full bg-[#7dff8a] shadow-[0_0_6px_#7dff8a]" />{t('Cất máy')}</button>
      </div>
      <div aria-hidden className="photo-eye pointer-events-auto flex justify-center"><div className="eyecup"><span /></div></div>
      <div onMouseDown={keepShutter} className="photo-release pointer-events-auto flex items-center justify-end gap-4 px-5 portrait:justify-center">
        <button type="button" aria-pressed={grid} onClick={() => set({ grid: !grid })} className={`${key} aria-pressed:text-[#ffc24d]`}>
          <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="1.5" y="1.5" width="17" height="17" rx="1.5" /><path d="M7.2 1.5v17M12.8 1.5v17M1.5 7.2h17M1.5 12.8h17" /></svg>
          {t('Lưới')}
        </button>
        <button type="button" aria-label={t('Chụp')} disabled={busy} onClick={pressShutter} className="shutter shrink-0" />
      </div>

      <section aria-label={t('Tranh của ông')} onMouseDown={keepShutter} className="photo-sketch pointer-events-auto flex flex-col gap-3 overflow-y-auto p-4">
        {sketch ? (
          <>
            {/* His page, taped to the back of the camera */}
            {art?.pencil && (
              <figure className="relative w-full max-w-64 rotate-[-1.4deg] bg-paper p-2 pb-1 text-ink shadow-[0_6px_14px_#000a] max-sm:w-32">
                <span aria-hidden className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-[#e8d9a4]/80 shadow-sm" />
                <img src={art.pencil} alt={t('Phác thảo: {0}', sketch.title)} className="w-full" />
                <figcaption className="py-1 text-center font-hand text-sm/7 max-sm:hidden">{sketch.title}</figcaption>
              </figure>
            )}
            <div className="flex flex-col gap-1.5">
              <p role="status" data-testid="sketch-hint" className={`w-fit rounded-sm px-2.5 py-1.5 text-sm font-semibold ${match ? 'bg-[#7dff8a] text-black' : 'bg-black/70 text-[#ffc24d]'}`}>{hint}</p>
              {early && <button type="button" onClick={onWait} className="flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-md bg-[#ffc24d] px-3.5 font-bold text-black shadow-[0_2px_5px_#000b] active:translate-y-px">{t('Ngồi đợi ở đây')}<KeyCap action="act" /></button>}
              <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-sm text-sm [text-shadow:0_1px_2px_#000]">
                <input type="checkbox" checked={overlay} onChange={(event) => set({ overlay: event.target.checked })} className="size-5 accent-seal" />
                {t('Đặt tranh lên khung ngắm')}
              </label>
            </div>
          </>
        ) : <p className="text-sm text-pretty [text-shadow:0_1px_2px_#000]">{t('Quanh đây không có góc vẽ nào của ông. Cứ chụp thoải mái nhé.')}</p>}
        <p className="mt-auto text-xs/relaxed text-pretty opacity-85 [text-shadow:0_1px_2px_#000] pointer-coarse:hidden">{t('Kéo chuột để ngắm, bấm vào chỗ muốn rõ nét, cuộn để zoom, {0} để dời máy, {1} để chụp.', [keys.forward, keys.left, keys.back, keys.right].map(keyName).join(' '), keyName(keys.jump))}</p>
      </section>

      <div className="photo-stage relative grid place-items-center overflow-hidden">
        <div ref={finder} data-testid="viewfinder" className="photo-finder relative overflow-hidden">
          {sketch && overlay && art?.pencil && <img src={art.pencil} alt="" className={`absolute inset-0 size-full mix-blend-multiply transition-opacity ${match ? 'opacity-25' : 'opacity-60'}`} />}
          <Finder />
          {/* Two curtains run over the picture while it is taken. */}
          {presses > 0 && <div key={presses} aria-hidden className="absolute inset-0">{['origin-top', 'origin-bottom bottom-0'].map((edge) => <span key={edge} className={`absolute inset-x-0 h-1/2 animate-curtain bg-black ${edge}`} />)}</div>}
          {message}
        </div>
      </div>

      <section aria-label={t('Chỉnh máy ảnh')} onMouseDown={keepShutter} className="photo-settings pointer-events-auto flex flex-col gap-4 overflow-y-auto p-4 [text-shadow:0_1px_2px_#000] portrait:grid portrait:grid-cols-[1fr_auto] portrait:items-center portrait:gap-x-4 portrait:gap-y-2 portrait:py-2">
        <div className="flex flex-col gap-4 portrait:gap-2">
          <Wheel label={t('Góc nhìn')} value={fov} shown={`${focalLength(fov)} mm`} min={ZOOM.min} max={ZOOM.max} onChange={(value) => set({ fov: value })} />
          <Wheel label={t('Khẩu độ')} value={Math.round(blur * (STOPS.length - 1))} shown={`f/${apertureOf(blur)}`} min={0} max={STOPS.length - 1} onChange={(value) => set({ blur: value / (STOPS.length - 1) })} />
          <Wheel label={t('Bù sáng')} value={Math.round(ev * 3)} shown={`${ev > 0 ? '+' : ''}${ev.toFixed(1)} EV`} min={-6} max={6} onChange={(value) => set({ ev: value / 3 })} />
          <Wheel label={t('Nghiêng')} value={roll} shown={`${roll}°`} min={-45} max={45} onChange={(value) => set({ roll: value })} />
        </div>
        <div className="mt-auto pt-2 portrait:mt-0 portrait:pt-0"><FilmDial /></div>
      </section>
    </div>
  )
}

import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { useSettings } from '@/entities/settings'
import { useSketchArt, type Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { keyName } from '@/shared/lib/bindings'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Slider } from '@/shared/ui/slider'
import { FILTERS, pressShutter, useLens, ZOOM } from '../lib/lens'

interface Props {
  sketches: readonly Sketch[]
  /** Shown over the viewfinder after a photo. */
  message: ReactNode
  onClose: () => void
}

/** The back of the camera: viewfinder in the middle, settings beside it, or below it on a phone held upright. */
export function PhotoPanel({ sketches, message, onClose }: Props) {
  const { fov, roll, blur, filter, overlay, busy, sketchId, hint, match, presses } = useLens()
  const art = useSketchArt((all) => (sketchId ? all[sketchId] : undefined)), sketch = sketches.find(({ id }) => id === sketchId)
  const finder = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null)
  const set = useLens.setState, keys = useSettings((state) => state.keys)
  useShortcut('Escape', onClose)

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

  const side = 'pointer-events-auto flex flex-col gap-3 overflow-y-auto bg-ink p-4'
  // A click must not leave the focus on a button, or the next Space would press that again instead of the shutter.
  const keepShutter = (event: MouseEvent) => { if (!(event.target instanceof HTMLInputElement && event.target.type === 'range')) event.preventDefault() }
  return (
    <div ref={body} className="photo-body pointer-events-none absolute inset-0 grid">
      <section aria-label={t('Tranh của ông')} onMouseDown={keepShutter} className={`${side} photo-sketch`}>
        {sketch ? (
          <>
            {art?.pencil && <img src={art.pencil} alt={t('Phác thảo: {0}', sketch.title)} className="w-full max-w-64 rounded-sm shadow-lg max-sm:w-32" />}
            <div className="flex flex-col gap-1">
              <p className="font-semibold">{sketch.title}</p>
              <p role="status" data-testid="sketch-hint" className={`w-fit rounded px-2 py-1 text-sm ${match ? 'bg-seal font-semibold' : 'bg-paper/12'}`}>{hint}</p>
              <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" checked={overlay} onChange={(event) => set({ overlay: event.target.checked })} className="size-5 accent-seal" />
                {t('Đặt tranh lên khung ngắm')}
              </label>
            </div>
          </>
        ) : <p className="text-sm text-pretty opacity-80">{t('Quanh đây không có góc vẽ nào của ông. Cứ chụp thoải mái nhé.')}</p>}
      </section>

      <div className="photo-stage relative grid place-items-center overflow-hidden">
        <div ref={finder} data-testid="viewfinder" className="photo-finder relative overflow-hidden outline-1 outline-paper/25">
          {sketch && overlay && art?.pencil && <img src={art.pencil} alt="" className={`absolute inset-0 size-full mix-blend-multiply transition-opacity ${match ? 'opacity-25' : 'opacity-60'}`} />}
          <div aria-hidden className={`absolute inset-3 border-2 transition-colors ${match ? 'border-seal' : 'border-paper/0'}`} />
          {presses > 0 && <div key={presses} aria-hidden className="absolute inset-0 animate-flash bg-white" />}
          {message}
        </div>
      </div>

      <section aria-label={t('Chỉnh máy ảnh')} onMouseDown={keepShutter} className={`${side} photo-settings portrait:gap-1`}>
        <Slider label={t('Góc nhìn')} value={fov} shown={`${fov}°`} min={ZOOM.min} max={ZOOM.max} onChange={(value) => set({ fov: value })} />
        <Slider label={t('Nghiêng')} value={roll} shown={`${roll}°`} min={-45} max={45} onChange={(value) => set({ roll: value })} />
        <Slider label={t('Xóa phông')} value={blur} shown={`${Math.round(blur * 100)}%`} min={0} max={1} step={0.05} onChange={(value) => set({ blur: value })} />
        <fieldset className="photo-filters flex flex-wrap gap-1.5">
          <legend className="mb-1.5 text-sm portrait:sr-only">{t('Bộ lọc')}</legend>
          {FILTERS.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => set({ filter: id })} className="min-h-9 shrink-0 cursor-pointer rounded border border-paper/30 px-2.5 text-sm aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:font-semibold aria-pressed:text-ink">
              {name}
            </button>
          ))}
        </fieldset>
        <div className="sticky -bottom-4 mt-auto flex items-center justify-between gap-3 bg-ink py-2">
          <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-md px-3 font-semibold hover:bg-paper/10">{t('Cất máy')}</button>
          <button type="button" aria-label={t('Chụp')} disabled={busy} onClick={pressShutter} className="size-16 cursor-pointer rounded-full border-4 border-paper bg-seal outline-offset-2 transition-transform active:scale-92 disabled:opacity-60" />
        </div>
        <p className="text-xs text-pretty opacity-75 pointer-coarse:hidden">{t('Kéo chuột để ngắm, cuộn để zoom, {0} để dời máy, {1} để chụp.', [keys.forward, keys.left, keys.back, keys.right].map(keyName).join(' '), keyName(keys.jump))}</p>
      </section>
    </div>
  )
}

import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react'
import { useSettings } from '@/entities/settings'
import { language, t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { playEffect } from '@/shared/lib/sound'
import { createFilm, type Film } from './film'
import { SHOTS } from './shots'
import { startTheme } from './theme'

const FADE = 1.3, LIGHT = 1.6, COVER = SHOTS.findIndex(({ id }) => id === 'cover'), LAST = SHOTS.length - 1
/** Where the cover lies in its picture: left, top, right, bottom. */
const BOOK = [0.34, 0.12, 0.7, 0.9] as const
/** Dust that nobody wipes off is blown away in the end. */
const PATIENCE = 6.5, CLEAN = 0.62

interface Props {
  /** The sun of the sea has come through the page. */
  onEnd: () => void
  onSkip: () => void
}

/** The opening in the loft: four pictures, a hand that wipes off the dust, and a map with a red circle. */
export function Loft({ onEnd, onSkip }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), film = useRef<Film>(null), hand = useRef<[number, number] | null>(null), heard = useRef(0)
  const story = useRef({ shot: 0, at: 0, time: 0, before: null as { shot: number; at: number } | null, swept: 0, blown: false, over: false })
  const [words, setWords] = useState<{ text: string; his: boolean; written: boolean } | null>(null), [dusty, setDusty] = useState(false)
  const finish = useEffectEvent(onEnd), leave = useEffectEvent(onSkip)

  function next() {
    const now = story.current
    if (now.shot === LAST) { now.at = Math.max(now.at, SHOTS[LAST]!.seconds - LIGHT); return }
    now.before = { shot: now.shot, at: now.at }
    now.shot++
    now.at = 0
    if (now.shot === LAST) playEffect('page')
    setDusty(now.shot === COVER)
  }
  /** Any key goes on; the dust is wiped off by the first one. */
  const goOn = useEffectEvent(() => {
    const now = story.current
    if (now.shot === COVER && !now.blown) { now.blown = true; playEffect('dust'); return }
    next()
  })

  useEffect(() => {
    const stop = new AbortController()
    let frame = 0, then = performance.now()
    addEventListener('keydown', (event) => {
      if (event.repeat || event.target instanceof HTMLButtonElement) return
      if (event.code === 'Escape') leave()
      else if (event.code === 'Enter' || event.code === 'Space') { event.preventDefault(); goOn() }
    }, { signal: stop.signal })
    const tick = (stamp: number) => {
      frame = requestAnimationFrame(tick)
      const now = story.current, delta = Math.min((stamp - then) / 1000, 0.1), { calm } = useSettings.getState()
      then = stamp
      now.time += delta
      now.at += delta
      if (now.before) { now.before.at += delta; if (now.at > FADE) now.before = null }
      const shot = SHOTS[now.shot]!
      if (now.shot === COVER) {
        if (!now.blown && (now.at > PATIENCE || film.current!.clean(BOOK) > CLEAN)) { now.blown = true; playEffect('dust') }
        if (now.blown) now.swept = Math.min(now.swept + delta / 1.1, 1)
        if (now.swept === 1 && now.at > 3.6 && !now.before) { now.swept = 1; next() }
      } else if (now.shot < LAST && now.at >= shot.seconds) next()
      const said = shot.words.find(({ from, to }) => now.at >= from && now.at < to)
      setWords((old) => (old?.text === said?.text ? old : said ? { text: said.text, his: !!said.his, written: !!said.written && language() === 'vi' } : null))
      const glow = now.shot === LAST ? smoothstep(shot.seconds - LIGHT, shot.seconds, now.at) : 0
      film.current!.draw({
        shot: now.shot, share: Math.min(now.at / shot.seconds, 1), before: now.before && { shot: now.before.shot, share: Math.min(now.before.at / SHOTS[now.before.shot]!.seconds, 1) },
        mix: smoothstep(0, FADE, now.at), dust: now.shot === COVER ? 1 - now.swept : 0, glow, dark: 1 - smoothstep(0, 1.8, now.time), calm,
      }, now.time)
      if (now.shot === LAST && now.at >= shot.seconds && !now.over) { now.over = true; finish() }
    }
    void createFilm(canvas.current!, SHOTS, stop.signal).then((made) => {
      film.current = made
      then = performance.now()
      startTheme()
      playEffect('sweep')
      frame = requestAnimationFrame(tick)
    }).catch((error: unknown) => { if (stop.signal.aborted) return; console.warn('The opening could not be shown', error); leave() })
    return () => {
      stop.abort()
      cancelAnimationFrame(frame)
      film.current?.dispose()
    }
  }, [])

  const spot = ({ clientX, clientY, currentTarget }: PointerEvent): [number, number] => { const { left, top, width, height } = currentTarget.getBoundingClientRect(); return [(clientX - left) / width, (clientY - top) / height] }
  function wipe(event: PointerEvent) {
    const to = spot(event)
    if (dusty && film.current && !story.current.blown) {
      film.current.wipe(hand.current ?? to, to)
      if (event.timeStamp - heard.current > 260) { heard.current = event.timeStamp; playEffect('dust') }
    }
    hand.current = to
  }
  return (
    <section aria-label={t('Mở đầu')} className="fixed inset-0 z-20 bg-black">
      <canvas
        ref={canvas} aria-hidden
        className={`size-full touch-none ${dusty ? 'cursor-grab' : 'cursor-pointer'}`}
        onPointerMove={(event) => { if (event.pointerType === 'mouse' || event.buttons) wipe(event) }}
        onPointerDown={(event) => { hand.current = spot(event); if (dusty) wipe(event) }}
        onPointerUp={() => { if (story.current.shot !== COVER) next(); hand.current = null }}
        onPointerLeave={() => { hand.current = null }}
      />
      <div aria-live="polite" className="pointer-events-none absolute inset-x-6 bottom-[max(9svh,2rem)] flex justify-center text-center">
        {words && <p key={words.text} className={`intro-words max-w-2xl text-balance ${words.his ? 'font-hand text-xl/[2.1] sm:text-2xl/[2.1]' : 'text-lg sm:text-xl'} ${words.written ? 'landscape:sr-only' : ''}`}>{words.text}</p>}
        {dusty && <p className="intro-words max-w-2xl text-lg sm:text-xl">{t('Phủi lớp bụi trên bìa sổ')}</p>}
      </div>
      <button type="button" onClick={onSkip} className="absolute top-3 right-3 min-h-11 cursor-pointer rounded-md px-4 font-semibold text-shadow-md hover:bg-paper/15 sm:top-5 sm:right-6">{t('Bỏ qua')}</button>
    </section>
  )
}

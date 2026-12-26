import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react'
import { useSettings } from '@/entities/settings'
import { language, t } from '@/shared/i18n'
import { clamp, smoothstep } from '@/shared/lib/math'
import { createFilm, type Film } from './film'
import { openRoom, sound } from './foley'
import { BEAT, SHOTS } from './shots'
import { follow, startTheme } from './theme'

const LIGHT = 1.6, COVER = SHOTS.findIndex(({ id }) => id === 'book'), LAST = SHOTS.length - 1
const SECONDS = SHOTS.map(({ beats }) => beats * BEAT)
/** Where the cover lies in its picture: left, top, right, bottom. */
const BOOK = [0.53, 0.1, 0.89, 0.86] as const
/** Dust that nobody wipes off is blown away in the end. */
const PATIENCE = 6.5, CLEAN = 0.62

interface Props {
  /** The sun of the sea has come through the page. */
  onEnd: () => void
  onSkip: () => void
}

/** The opening in the loft: a film of an afternoon, a hand that wipes off the dust, and steps across a map to a red circle. */
export function Loft({ onEnd, onSkip }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), film = useRef<Film>(null), hand = useRef<[number, number] | null>(null), heard = useRef(0), told = useRef(0)
  const story = useRef({ shot: 0, at: 0, time: 0, before: null as { shot: number; at: number } | null, swept: 0, blown: false, over: false })
  const [words, setWords] = useState<{ text: string; his: boolean; written: boolean } | null>(null), [dusty, setDusty] = useState(false)
  const finish = useEffectEvent(onEnd), leave = useEffectEvent(onSkip)

  function next() {
    const now = story.current
    if (now.shot === LAST) { now.at = Math.max(now.at, SECONDS[LAST]! - LIGHT); return }
    now.before = { shot: now.shot, at: now.at }
    now.shot++
    now.at = 0
    told.current = 0
    follow(now.shot)
    setDusty(now.shot === COVER)
  }
  /** Any key goes on; the dust is wiped off by the first one. */
  const goOn = useEffectEvent(() => {
    const now = story.current
    if (now.shot === COVER && !now.blown) { now.blown = true; sound('gust'); return }
    next()
  })

  useEffect(() => {
    const stop = new AbortController()
    let frame = 0, then = performance.now(), leaveRoom = () => {}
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
      const shot = SHOTS[now.shot]!, seconds = SECONDS[now.shot]!
      if (now.before) { now.before.at += delta; if (now.at > shot.fade) now.before = null }
      while (told.current < shot.cues.length && now.at >= shot.cues[told.current]![0]) sound(shot.cues[told.current++]![1])
      if (now.shot === COVER) {
        if (!now.blown && (now.at > PATIENCE || film.current!.clean(BOOK) > CLEAN)) { now.blown = true; sound('gust') }
        if (now.blown) now.swept = Math.min(now.swept + delta / 1.1, 1)
        if (now.swept === 1 && now.at > 3.6 && !now.before) { now.swept = 1; next() }
      } else if (now.shot < LAST && now.at >= seconds) next()
      const said = shot.words.find(({ from, to }) => now.at >= from && now.at < to)
      setWords((old) => (old?.text === said?.text ? old : said ? { text: said.text, his: !!said.his, written: !!said.written && language() === 'vi' } : null))
      const glow = now.shot === LAST ? smoothstep(seconds - LIGHT, seconds, now.at) : 0
      film.current!.draw({
        shot: now.shot, share: Math.min(now.at / seconds, 1), before: now.before && { shot: now.before.shot, share: Math.min(now.before.at / SECONDS[now.before.shot]!, 1) },
        mix: smoothstep(0, shot.fade, now.at), ink: shot.ink ? clamp((now.at - shot.ink.from) / (shot.ink.to - shot.ink.from), 0, 1) : 1, dust: now.shot === COVER ? 1 - now.swept : 0, glow, dark: 1 - smoothstep(0, 1.8, now.time), calm,
      }, now.time)
      if (now.shot === LAST && now.at >= seconds && !now.over) { now.over = true; finish() }
    }
    void createFilm(canvas.current!, SHOTS, stop.signal).then((made) => {
      film.current = made
      then = performance.now()
      startTheme()
      follow(0)
      leaveRoom = openRoom()
      frame = requestAnimationFrame(tick)
    }).catch((error: unknown) => { if (stop.signal.aborted) return; console.warn('The opening could not be shown', error); leave() })
    return () => {
      stop.abort()
      cancelAnimationFrame(frame)
      leaveRoom()
      film.current?.dispose()
    }
  }, [])

  const spot = ({ clientX, clientY, currentTarget }: PointerEvent): [number, number] => { const { left, top, width, height } = currentTarget.getBoundingClientRect(); return [(clientX - left) / width, (clientY - top) / height] }
  function wipe(event: PointerEvent) {
    const to = spot(event)
    if (dusty && film.current && !story.current.blown) {
      film.current.wipe(hand.current ?? to, to)
      if (event.timeStamp - heard.current > 260) { heard.current = event.timeStamp; sound('wipe') }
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
      <div aria-live="polite" className="pointer-events-none absolute inset-x-6 bottom-[max(11svh,2rem)] flex justify-center text-center">
        {words && <p key={words.text} className={`intro-words max-w-2xl text-balance ${words.his ? 'font-hand text-xl/[2.1] sm:text-2xl/[2.1]' : 'text-lg sm:text-xl'} ${words.written ? 'landscape:sr-only' : ''}`}>{words.text}</p>}
        {dusty && <p className="intro-words max-w-2xl text-lg sm:text-xl">{t('Phủi lớp bụi trên bìa sổ')}</p>}
      </div>
      <div aria-hidden className="intro-bars pointer-events-none absolute inset-0 portrait:hidden" />
      <button type="button" onClick={onSkip} className="absolute top-3 right-3 min-h-11 cursor-pointer rounded-md px-4 font-semibold text-shadow-md hover:bg-paper/15 sm:top-5 sm:right-6">{t('Bỏ qua')}</button>
    </section>
  )
}

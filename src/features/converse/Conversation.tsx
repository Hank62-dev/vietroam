import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { Line } from '@/entities/npc'
import { speech } from '@/entities/session'
import { t } from '@/shared/i18n'
import { gameClock } from '@/shared/lib/game-clock'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Icon } from '@/shared/ui/icons'
import { answer, LETTERS, pickedBy, spokenFor } from './script'

/** One line at a time at the bottom of the screen. An answer decides what comes after it. */
export function Conversation({ name, lines, onEnd }: { name: string; lines: readonly Line[]; onEnd: () => void }) {
  const [script, setScript] = useState(lines), [answered, setAnswered] = useState(false), [at, setAt] = useState(0)
  const line = script[at], first = useRef<HTMLButtonElement>(null)
  const go = () => { if (at + 1 < script.length) setAt(at + 1); else onEnd() }
  const pick = (i: number) => { setScript(answer(script, at, i)); setAnswered(true); setAt(0) }
  const choose = useEffectEvent((event: KeyboardEvent) => {
    const picked = event.repeat || event.ctrlKey || event.metaKey || event.altKey ? null : pickedBy(event, line?.choices?.length ?? 0)
    if (picked === null) return
    event.preventDefault()
    pick(picked)
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => choose(event)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])
  useShortcut('act', go, !line?.choices)
  // What An says needs no button: the other one just replies.
  const mine = line?.from === 'me' && !line.choices ? line.text : null, reply = useEffectEvent(go), picked = answered && at === 0
  useEffect(() => {
    if (mine === null) return
    const timer = setTimeout(() => reply(), spokenFor(mine, picked))
    return () => clearTimeout(timer)
  }, [mine, picked, at, script])
  useShortcut('Escape', onEnd)
  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    first.current?.focus()
  }, [line])
  const who = line?.from ?? null, asking = !!line?.choices
  useEffect(() => {
    Object.assign(speech, { who: asking ? null : who, first: at === 0 && !answered, since: gameClock.elapsed })
    return () => { speech.who = null }
  }, [who, asking, at, script, answered])
  if (!line) return null

  return (
    <section aria-label={t('Trò chuyện với {0}', name)} className="absolute inset-x-3 bottom-3 mx-auto w-fit max-w-[min(38rem,calc(100vw-1.5rem))] rounded-2xl bg-ink/85 py-3 pr-3 pl-5 text-paper shadow-lg sm:bottom-6">
      {line.choices ? (
        <div className="flex flex-col gap-1.5 py-0.5 pr-2 pointer-coarse:flex-row pointer-coarse:flex-wrap">
          {line.choices.map(({ text }, i) => (
            <button key={text} ref={i === 0 ? first : undefined} type="button" aria-keyshortcuts={LETTERS[i]} onClick={() => pick(i)} className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-full bg-paper py-1.5 pr-5 pl-1.5 text-left font-semibold text-ink hover:bg-white pointer-coarse:pl-4">
              <kbd aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-sans font-bold text-paper group-hover:bg-[#b3261e] pointer-coarse:hidden">{LETTERS[i]}</kbd>
              {text}
            </button>
          ))}
        </div>
      ) : (
        <div aria-live="polite" className="flex items-center gap-4">
          <p key={at} className="flex min-h-11 flex-1 animate-rise items-center text-pretty"><span>
            <b className={`mr-2 font-bold ${line.from === 'me' ? 'text-paper/75' : 'text-[#ffd98a]'}`}>{line.from === 'me' ? t('Bạn') : name}</b>
            {line.text}
          </span></p>
          {mine === null && <button ref={first} type="button" aria-label={at + 1 < script.length ? t('Tiếp') : t('Xong')} onClick={go} className="grid size-11 shrink-0 cursor-pointer place-items-center self-end rounded-full bg-paper text-ink hover:bg-white [&_svg]:size-5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[2.4] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]">
            <Icon name={at + 1 < script.length ? 'next' : 'done'} />
          </button>}
        </div>
      )}
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import type { Line } from '@/entities/npc'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'

/** One line at a time at the bottom of the screen. An answer decides what comes after it. */
export function Conversation({ name, lines, onEnd }: { name: string; lines: readonly Line[]; onEnd: () => void }) {
  const [script, setScript] = useState(lines), [at, setAt] = useState(0)
  const line = script[at], first = useRef<HTMLButtonElement>(null)
  const go = () => { if (at + 1 < script.length) setAt(at + 1); else onEnd() }
  useShortcut('act', go, !line?.choices)
  useShortcut('Escape', onEnd)
  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    first.current?.focus()
  }, [line])
  if (!line) return null

  return (
    <section aria-label={t('Trò chuyện với {0}', name)} className="absolute inset-x-3 bottom-3 mx-auto max-w-2xl rounded-md bg-paper p-5 text-ink shadow-2xl sm:bottom-8 sm:p-6">
      <h2 className="text-sm font-semibold text-seal">{line.from === 'me' ? t('Bạn') : name}</h2>
      {line.choices ? (
        <div className="mt-3 flex flex-col gap-2">
          {line.choices.map(({ text, then }, i) => (
            <button key={text} ref={i === 0 ? first : undefined} type="button" onClick={() => { setScript([{ from: 'me', text }, ...then]); setAt(0) }} className="min-h-11 cursor-pointer rounded-md border border-ink/30 px-4 text-left font-semibold hover:bg-ink hover:text-paper">
              {text}
            </button>
          ))}
        </div>
      ) : (
        <div aria-live="polite" className="mt-1 flex items-end gap-4">
          <p key={at} className="min-h-14 flex-1 animate-rise text-lg text-pretty">{line.text}</p>
          <button ref={first} type="button" onClick={go} className="min-h-11 shrink-0 cursor-pointer rounded-md bg-ink px-4 font-semibold text-paper">{at + 1 < script.length ? t('Tiếp') : t('Xong')}</button>
        </div>
      )}
    </section>
  )
}

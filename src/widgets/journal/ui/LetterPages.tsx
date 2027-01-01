import { useEffect, useRef } from 'react'
import { carried, LETTER, linesFound, REPLIES } from '@/entities/parcel'
import { updateProgress, useProgress } from '@/entities/progress'
import { DESTINATIONS } from '@/shared/config/destinations'
import { t } from '@/shared/i18n'
import { LETTERS, useLetters } from '@/shared/lib/letters'
import { playEffect } from '@/shared/lib/sound'

const nameOf = (place: string) => DESTINATIONS.find(({ id }) => id === place)!.name

/** Grandfather's letter as far as it has been put together, and what is still on its way to somebody. */
export function LetterPages({ fresh }: { fresh: boolean }) {
  const save = useProgress((state) => state.save), found = linesFound(save), whole = found === LETTER.length, parcels = carried(save), { replyId } = save, answered = replyId !== null && REPLIES[replyId]
  const newest = useRef<HTMLParagraphElement>(null)
  // The notebook has to be open first. Then the eye is led down to the new line.
  useEffect(() => {
    if (!fresh) return
    const timer = setTimeout(() => newest.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 500)
    return () => clearTimeout(timer)
  }, [fresh])
  const reply = (index: number) => { updateProgress(() => ({ replyId: index })); playEffect('match') }
  useLetters(whole && !answered ? REPLIES.length : 0, reply)
  return (
    <div className="notebook-spread flex-1">
      <article aria-label={t('Lá thư của ông')} className="flex flex-col gap-3">
        <h3 className="font-hand text-2xl/[1.8]">{t('Lá thư xé ra nhiều mảnh')}</h3>
        {found === 0 && <p className="notebook-line">{t('Trang này chưa có chữ nào. Ở mỗi nơi, khi ba bức họa đã đủ màu, người giữ con dấu sẽ nhờ bạn mang một món quà tới nơi khác. Trao tận tay, họ sẽ gởi lại một mảnh thư của ông.')}</p>}
        <div className="notebook-ruled">
          {LETTER.slice(0, found).map((line, i) => <p key={line} ref={i === found - 1 ? newest : undefined} className={fresh && i === found - 1 ? 'animate-rise text-seal' : undefined}>{line}</p>)}
        </div>
        {found > 0 && !whole && <p className="text-sm font-semibold text-ink/75">{t('Đã ráp {0}/{1} mảnh. Phần còn lại vẫn nằm đâu đó, trong tay một người đang đợi.', found, LETTER.length)}</p>}
      </article>
      <div className="flex flex-col gap-5 md:sticky md:top-0 md:self-start">
        {parcels.length > 0 && (
          <section className="notebook-slip">
            <h4 className="font-semibold">{t('Đang mang theo')}</h4>
            <ul className="mt-1 flex flex-col gap-1.5">
              {parcels.map(({ from, to, thing }) => <li key={from}><b>{thing}</b><br /><span className="text-sm">{t('Từ {0}, gởi tới {1}', nameOf(from), nameOf(to))}</span></li>)}
            </ul>
          </section>
        )}
        {whole && !answered && (
          <section className="flex animate-rise flex-col gap-2">
            <h4 className="font-hand text-lg/[1.9] text-seal">{t('Viết cho ông một dòng')}</h4>
            {REPLIES.map((line, i) => (
              <button key={line} type="button" onClick={() => reply(i)} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-ink/25 bg-[#fffaf0] px-3 py-2 text-left hover:bg-ink/8">
                <kbd className="grid size-7 shrink-0 place-items-center rounded-md bg-ink font-semibold text-paper">{LETTERS[i]}</kbd><span className="text-pretty">{line}</span>
              </button>
            ))}
          </section>
        )}
        {whole && answered && (
          <section className="flex animate-rise flex-col gap-1">
            <p className="text-sm font-semibold text-seal">{t('An viết tiếp, bằng mực xanh')}</p>
            <p className="notebook-ruled text-[#1c5fa8]">{answered}</p>
          </section>
        )}
      </div>
    </div>
  )
}

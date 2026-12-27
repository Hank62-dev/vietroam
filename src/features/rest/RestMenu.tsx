import { useState } from 'react'
import { dayClock, skipTo } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { formatHour, hoursUntil } from '@/shared/lib/hours'
import { LETTERS, useLetters } from '@/shared/lib/letters'
import { Dialog } from '@/shared/ui/dialog'
import { Icon, type IconName } from '@/shared/ui/icons'

const CHOICES: { hour: number; name: string; icon: IconName }[] = [
  { hour: 5.7, name: t('Bình minh'), icon: 'sunrise' }, { hour: 9, name: t('Buổi sáng'), icon: 'sun' }, { hour: 16.6, name: t('Chiều xuống'), icon: 'sunset' }, { hour: 19.5, name: t('Buổi tối'), icon: 'moon' },
]
const ITEM = 'relative flex min-h-14 min-w-19 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold hover:bg-paper/15 max-sm:min-w-0 max-sm:flex-1 max-sm:px-1 max-sm:text-xs [&_svg]:size-6 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]'

/** Sitting lets the hours pass. `drawnAt` is the hour of a drawing that waits for its light close by. */
export function RestMenu({ drawnAt, onClose, onStandUp }: { drawnAt: number | null; onClose: () => void; onStandUp: () => void }) {
  const [now] = useState(() => dayClock.hour)
  const choices: { name: string; icon: IconName; hint?: string; look?: string; pick: () => void }[] = [
    ...(drawnAt === null ? [] : [{ name: t('Giờ ông vẽ'), icon: 'pencil' as const, look: 'bg-[#ffc24d] text-black hover:bg-[#ffd27a]', pick: () => { skipTo(drawnAt); onStandUp() } }]),
    ...CHOICES.map(({ hour, name, icon }) => ({ name, icon, hint: t('{0} giờ nữa', Math.round(hoursUntil(now, hour)) || t('dưới 1')), pick: () => { skipTo(hour); onClose() } })),
    { name: t('Đứng dậy'), icon: 'person', pick: onStandUp },
  ]
  useLetters(choices.length, (i) => choices[i]?.pick())
  return (
    <Dialog label={t('Ngồi nghỉ tới lúc nào?')} onClose={onStandUp} low className="max-w-[calc(100vw-1rem)] rounded-2xl p-1.5">
      <div data-first tabIndex={-1} className="flex items-stretch gap-0.5 outline-none">
        <p className="flex flex-col justify-center px-3 text-center max-sm:hidden"><b className="text-lg/tight tabular-nums">{formatHour(now)}</b><span className="text-xs opacity-80">{t('bây giờ')}</span></p>
        {choices.map(({ name, icon, hint, look = '', pick }, i) => (
          <button key={name} type="button" title={hint} aria-keyshortcuts={LETTERS[i]} onClick={pick} className={`${ITEM} ${look}`}>
            <kbd aria-hidden className="absolute top-1 left-1 grid size-5 place-items-center rounded-full bg-paper font-sans text-xs font-bold text-ink pointer-coarse:hidden">{LETTERS[i]}</kbd>
            <Icon name={icon} />{name}
          </button>
        ))}
      </div>
    </Dialog>
  )
}

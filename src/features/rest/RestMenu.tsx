import { useState } from 'react'
import { dayClock, skipTo } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { formatHour, hoursUntil } from '@/shared/lib/hours'
import { Dialog } from '@/shared/ui/dialog'
import { Icon, type IconName } from '@/shared/ui/icons'

const CHOICES: { hour: number; name: string; icon: IconName }[] = [
  { hour: 5.7, name: t('Bình minh'), icon: 'sunrise' }, { hour: 9, name: t('Buổi sáng'), icon: 'sun' }, { hour: 16.6, name: t('Chiều xuống'), icon: 'sunset' }, { hour: 19.5, name: t('Buổi tối'), icon: 'moon' },
]
const ITEM = 'flex min-h-14 min-w-19 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold hover:bg-paper/15 max-sm:min-w-0 max-sm:flex-1 max-sm:px-1 max-sm:text-xs [&_svg]:size-6 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]'

/** Sitting lets the hours pass. `drawnAt` is the hour of a drawing that waits for its light close by. */
export function RestMenu({ drawnAt, onClose, onStandUp }: { drawnAt: number | null; onClose: () => void; onStandUp: () => void }) {
  const [now] = useState(() => dayClock.hour)
  return (
    <Dialog label={t('Ngồi nghỉ tới lúc nào?')} onClose={onStandUp} low className="max-w-[calc(100vw-1rem)] rounded-2xl p-1.5">
      <div data-first tabIndex={-1} className="flex items-stretch gap-0.5 outline-none">
        <p className="flex flex-col justify-center px-3 text-center max-sm:hidden"><b className="text-lg/tight tabular-nums">{formatHour(now)}</b><span className="text-xs opacity-80">{t('bây giờ')}</span></p>
        {drawnAt !== null && <button type="button" onClick={() => { skipTo(drawnAt); onStandUp() }} className={`${ITEM} bg-[#ffc24d] text-black hover:bg-[#ffd27a]`}><Icon name="pencil" />{t('Giờ ông vẽ')}</button>}
        {CHOICES.map(({ hour, name, icon }) => <button key={name} type="button" title={t('{0} giờ nữa', Math.round(hoursUntil(now, hour)) || t('dưới 1'))} onClick={() => { skipTo(hour); onClose() }} className={ITEM}><Icon name={icon} />{name}</button>)}
        <span aria-hidden className="mx-1 my-2 w-px bg-paper/25" />
        <button type="button" onClick={onStandUp} className={ITEM}><Icon name="person" />{t('Đứng dậy')}</button>
      </div>
    </Dialog>
  )
}

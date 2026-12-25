import { useState } from 'react'
import { dayClock, skipTo } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { formatHour, hoursUntil } from '@/shared/lib/hours'
import { Dialog } from '@/shared/ui/dialog'

const CHOICES = [
  { hour: 5.7, name: t('Bình minh'), note: t('Mặt trời lên từ phía biển') },
  { hour: 9, name: t('Buổi sáng'), note: t('Nắng trong, nước xanh ngọc') },
  { hour: 16.6, name: t('Chiều xuống'), note: t('Nắng xiên, vàng dần') },
  { hour: 19.5, name: t('Buổi tối'), note: t('Chợ đêm lên đèn') },
]

/** Sitting on a bench lets the hours pass. */
export function RestMenu({ onClose, onStandUp }: { onClose: () => void; onStandUp: () => void }) {
  const [now] = useState(() => dayClock.hour)
  return (
    <Dialog label={t('Ngồi nghỉ')} onClose={onStandUp} beside className="w-[min(26rem,calc(100vw-2rem))] rounded-md p-6">
      <h2 className="font-hand text-2xl/[1.8]">{t('Ngồi nghỉ tới lúc nào?')}</h2>
      <p className="mt-2">{t('Bây giờ là {0}.', formatHour(now))}</p>
      <div className="mt-4 flex flex-col gap-2">
        {CHOICES.map(({ hour, name, note }) => (
          <button key={name} type="button" onClick={() => { skipTo(hour); onClose() }} className="flex min-h-12 cursor-pointer items-baseline gap-3 rounded-md border border-ink/30 px-4 py-2 text-left hover:bg-ink hover:text-paper">
            <span className="font-semibold">{name}</span>
            <span className="flex-1 text-sm opacity-80">{note}</span>
            <span className="text-sm tabular-nums opacity-80">{t('{0} giờ nữa', Math.round(hoursUntil(now, hour)) || t('dưới 1'))}</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={onStandUp} className="mt-4 min-h-11 cursor-pointer rounded-md px-4 font-semibold hover:bg-ink/8">{t('Đứng dậy đi tiếp')}</button>
    </Dialog>
  )
}

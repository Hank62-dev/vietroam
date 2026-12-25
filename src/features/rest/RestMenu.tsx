import { useState } from 'react'
import { dayClock, skipTo } from '@/entities/time-of-day'
import { formatHour, hoursUntil } from '@/shared/lib/hours'
import { Dialog } from '@/shared/ui/dialog'

const CHOICES = [
  { hour: 5.7, name: 'Bình minh', note: 'Mặt trời lên từ phía biển' },
  { hour: 9, name: 'Buổi sáng', note: 'Nắng trong, nước xanh ngọc' },
  { hour: 16.6, name: 'Chiều xuống', note: 'Nắng xiên, vàng dần' },
  { hour: 19.5, name: 'Buổi tối', note: 'Chợ đêm lên đèn' },
]

/** Sitting on a bench lets the hours pass. */
export function RestMenu({ onClose }: { onClose: () => void }) {
  const [now] = useState(() => dayClock.hour)
  return (
    <Dialog label="Ngồi nghỉ" onClose={onClose} className="w-[min(30rem,calc(100vw-2rem))] rounded-md p-6">
      <h2 className="font-hand text-2xl/[1.8]">Ngồi nghỉ tới lúc nào?</h2>
      <p className="mt-2">Bây giờ là {formatHour(now)}.</p>
      <div className="mt-4 flex flex-col gap-2">
        {CHOICES.map(({ hour, name, note }) => (
          <button key={name} type="button" onClick={() => { skipTo(hour); onClose() }} className="flex min-h-12 cursor-pointer items-baseline gap-3 rounded-md border border-ink/30 px-4 py-2 text-left hover:bg-ink hover:text-paper">
            <span className="font-semibold">{name}</span>
            <span className="flex-1 text-sm opacity-80">{note}</span>
            <span className="text-sm tabular-nums opacity-80">{Math.round(hoursUntil(now, hour)) || 'dưới 1'} giờ nữa</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={onClose} className="mt-4 min-h-11 cursor-pointer rounded-md px-4 font-semibold hover:bg-ink/8">Đứng dậy đi tiếp</button>
    </Dialog>
  )
}

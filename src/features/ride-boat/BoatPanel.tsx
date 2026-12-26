import { KeyCap } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { leaveBoat, useBoat } from './model'

/** On the way between the stops of the bay: how far it still is, and the way ashore. */
export function BoatPanel({ stops, rail }: { stops: readonly { name: string }[]; rail?: boolean }) {
  const { stage, stop, left } = useBoat()
  useShortcut('act', leaveBoat, stage === 'moored')
  if (stage === 'waiting') return null
  const shell = 'absolute inset-x-4 bottom-[12%] mx-auto w-fit', { name } = stops[stop]!
  if (stage === 'sailing') return <p role="status" className={`${shell} rounded-md bg-ink/75 px-5 py-2.5 tabular-nums`}>{t('Đang tới {0}, còn {1} m', name, left)}</p>
  return (
    <div className={`${shell} flex flex-wrap items-center justify-center gap-3`}>
      <p className="rounded-md bg-ink/75 px-5 py-2.5 tabular-nums">{rail ? t('Đã tới {0}. {1} giây nữa tàu chạy tiếp.', name, left) : t('Đã tới {0}. {1} giây nữa thuyền đi tiếp.', name, left)}</p>
      <button type="button" onClick={leaveBoat} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white"><KeyCap action="act" className="py-0.5 text-sm" />{rail ? t('Xuống tàu') : t('Lên bờ')}</button>
    </div>
  )
}

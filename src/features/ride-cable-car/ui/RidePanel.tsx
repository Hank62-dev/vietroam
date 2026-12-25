import { KeyCap } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import type { Spot } from '@/shared/lib/world'
import { getOff, useRide } from '../model'

/** What a passenger needs to know: where the cabin goes, how long it takes, and when to step out. */
export function RidePanel({ platforms }: { platforms: readonly [Spot, Spot] }) {
  const { waitingAt, cabin, docked, next, seconds } = useRide()
  const out = docked === null ? null : platforms[docked]
  useShortcut('act', () => { if (out) getOff(out) }, cabin !== null && out !== null)

  const shell = 'absolute inset-x-4 bottom-[14%] mx-auto w-fit rounded-md'
  if (cabin === null) return waitingAt === null ? null : <p role="status" className={`${shell} bg-ink/85 px-5 py-3`}>{t('Cabin sắp tới, đợi một chút…')}</p>
  if (out) {
    return (
      <button type="button" onClick={() => getOff(out)} className={`${shell} flex min-h-12 animate-rise cursor-pointer items-center gap-3 bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white`}>
        <KeyCap action="act" className="py-0.5 text-sm" />
        {t('Xuống {0}', out.name)}
      </button>
    )
  }
  return <p className={`${shell} bg-ink/75 px-5 py-2 text-center tabular-nums`}>{t('Đang tới {0}, còn {1} giây', platforms[next].name, seconds)}</p>
}

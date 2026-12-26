import { KeyButton } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import type { Spot } from '@/shared/lib/world'
import { Dock, DockText } from '@/shared/ui/dock'
import { getOff, useRide } from '../model'

/** What a passenger needs to know: where the cabin goes, how long it takes, and when to step out. */
export function RidePanel({ platforms }: { platforms: readonly [Spot, Spot] }) {
  const { waitingAt, cabin, docked, next, seconds } = useRide()
  const out = docked === null ? null : platforms[docked]
  useShortcut('act', () => { if (out) getOff(out) }, cabin !== null && out !== null)

  if (cabin === null) return waitingAt === null ? null : <Dock><DockText status>{t('Cabin sắp tới…')}</DockText></Dock>
  if (out) return <Dock><KeyButton onPress={() => getOff(out)}>{t('Xuống {0}', out.name)}</KeyButton></Dock>
  return <Dock><DockText>{t('Đang tới {0}, còn {1} giây', platforms[next].name, seconds)}</DockText></Dock>
}

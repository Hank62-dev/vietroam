import { KeyButton } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dock, DockText } from '@/shared/ui/dock'
import { leaveBoat, useBoat } from './model'

/** On the way between the stops of the bay: how far it still is, and the way ashore. */
export function BoatPanel({ stops, rail }: { stops: readonly { name: string }[]; rail?: boolean }) {
  const { stage, stop, left } = useBoat()
  useShortcut('act', leaveBoat, stage === 'moored')
  if (stage === 'waiting') return null
  const { name } = stops[stop]!
  if (stage === 'sailing') return <Dock><DockText status>{t('Đang tới {0}, còn {1} m', name, left)}</DockText></Dock>
  return (
    <Dock>
      <DockText>{rail ? t('{0}, {1} giây nữa tàu chạy', name, left) : t('{0}, {1} giây nữa thuyền đi', name, left)}</DockText>
      <KeyButton onPress={leaveBoat}>{rail ? t('Xuống tàu') : t('Lên bờ')}</KeyButton>
    </Dock>
  )
}

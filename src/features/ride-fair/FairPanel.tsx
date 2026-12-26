import { KeyButton } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dock, DockText } from '@/shared/ui/dock'
import { leaveFair, useFair } from './model'

/** On the merry-go-round and the sky wheel: what is happening, and the way down. */
export function FairPanel() {
  const { ride, stage, height, seconds } = useFair()
  useShortcut('act', leaveFair, stage === 'riding')
  if (!ride) return null
  if (stage !== 'riding') return <Dock><DockText status>{ride === 'wheel' ? t('Cabin sắp xuống tới…') : t('Vòng quay đang dừng lại…')}</DockText></Dock>
  return (
    <Dock>
      {ride === 'wheel' && <DockText>{t('Cao {0} m, còn {1} giây', height, seconds)}</DockText>}
      <KeyButton onPress={leaveFair}>{ride === 'wheel' ? t('Xuống đu quay') : t('Xuống ngựa')}</KeyButton>
    </Dock>
  )
}

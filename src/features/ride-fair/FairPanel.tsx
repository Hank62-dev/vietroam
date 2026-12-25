import { KeyCap } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { leaveFair, useFair } from './model'

/** On the merry-go-round and the sky wheel: what is happening, and the way down. */
export function FairPanel() {
  const { ride, stage, height, seconds } = useFair()
  useShortcut('act', leaveFair, stage === 'riding')
  if (!ride) return null
  const shell = 'absolute inset-x-4 bottom-[12%] mx-auto w-fit'
  if (stage !== 'riding') return <p role="status" className={`${shell} rounded-md bg-ink/85 px-5 py-3`}>{ride === 'wheel' ? t('Cabin sắp xuống tới, đợi một chút…') : t('Vòng quay đang dừng lại…')}</p>
  return (
    <div className={`${shell} flex flex-wrap items-center justify-center gap-3`}>
      {ride === 'wheel' && <p className="rounded-md bg-ink/75 px-5 py-2.5 tabular-nums">{t('Cao {0} m, còn {1} giây nữa hết một vòng', height, seconds)}</p>}
      <button type="button" onClick={leaveFair} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white"><KeyCap action="act" className="py-0.5 text-sm" />{ride === 'wheel' ? t('Xuống đu quay') : t('Xuống ngựa')}</button>
    </div>
  )
}

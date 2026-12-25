import { useEffect, useState } from 'react'
import { changeSettings, DEFAULTS, useSettings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { ACTIONS, canBind, keyName, rebind, type Action } from '@/shared/lib/bindings'

const NAMES: Record<Action, string> = { forward: t('Đi tới'), back: t('Đi lùi'), left: t('Sang trái'), right: t('Sang phải'), run: t('Chạy'), jump: t('Nhảy, chụp ảnh, ngoi lên'), dive: t('Lặn xuống'), map: t('Bản đồ'), act: t('Nói chuyện, mở, ngồi'), bag: t('Giỏ đồ'), photo: t('Máy ảnh'), journal: t('Sổ tay') }

/** One button per action. After a press on it, the next key becomes the new one. */
export function KeyList() {
  const keys = useSettings((state) => state.keys), [waiting, setWaiting] = useState<Action | null>(null)
  useEffect(() => {
    if (!waiting) return
    const take = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.code !== 'Escape' && !canBind(event.code)) return
      if (event.code !== 'Escape') changeSettings({ keys: rebind(useSettings.getState().keys, waiting, event.code) })
      setWaiting(null)
    }
    addEventListener('keydown', take, true)
    return () => removeEventListener('keydown', take, true)
  }, [waiting])
  return (
    <>
      <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
        {ACTIONS.map((action) => (
          <li key={action} className="flex items-center justify-between gap-3">
            <span>{NAMES[action]}</span>
            <button type="button" aria-label={t('Đổi phím cho “{0}”, đang là {1}', NAMES[action], keyName(keys[action]))} onClick={() => setWaiting(action)} onBlur={() => setWaiting(null)} className={`min-h-10 min-w-24 cursor-pointer rounded border px-3 text-sm font-semibold ${waiting === action ? 'border-seal bg-seal text-paper' : 'border-ink/30 hover:bg-ink/8'}`}>
              {waiting === action ? t('Bấm phím…') : keyName(keys[action])}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm opacity-80">{t('Các phím mũi tên luôn dùng được để đi. Trùng phím thì hai việc đổi phím cho nhau.')}</p>
      <button type="button" onClick={() => changeSettings({ keys: { ...DEFAULTS.keys } })} className="mt-1 min-h-10 cursor-pointer rounded px-2 text-sm font-semibold underline underline-offset-4">{t('Trả về phím ban đầu')}</button>
    </>
  )
}

import { useState, type ChangeEvent } from 'react'
import { readBackup, updateProgress, useProgress, writeBackup } from '@/entities/progress'
import { t } from '@/shared/i18n'

/** Takes the journey to another device, or keeps it safe from a browser that cleans up. */
export function Backup({ onLoaded }: { onLoaded: () => void }) {
  const [problem, setProblem] = useState(false)
  const download = () => {
    const url = URL.createObjectURL(new Blob([writeBackup(useProgress.getState().save)], { type: 'application/json' })), link = document.createElement('a')
    link.href = url
    link.download = `vietroam-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const load = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const save = readBackup(await target.files?.[0]?.text() ?? '')
    target.value = ''
    setProblem(!save)
    if (!save) return
    updateProgress(() => save)
    onLoaded()
  }
  const button = 'flex min-h-11 cursor-pointer items-center rounded-md border border-ink/30 px-4 font-semibold hover:bg-ink/8 has-focus-visible:outline-3 has-focus-visible:outline-ink'
  return (
    <>
      <p className="text-sm text-pretty opacity-85">{t('Hành trình được lưu ngay trong trình duyệt này. Tải tệp lưu về nếu muốn chơi tiếp trên máy khác. Ảnh trong album không nằm trong tệp, hãy tải từng tấm ở mục Album.')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={download} className={button}>{t('Tải tệp lưu')}</button>
        <label className={button}>{t('Mở tệp lưu')}<input type="file" accept="application/json,.json" onChange={(event) => void load(event)} className="sr-only" /></label>
      </div>
      {problem && <p role="alert" className="mt-2 font-semibold text-seal">{t('Tệp này không phải tệp lưu của VietRoam.')}</p>}
    </>
  )
}

import { useState } from 'react'
import { changeLanguage } from '@/entities/settings'
import { language, t } from '@/shared/i18n'
import logo from '@/shared/ui/logo.webp'

interface Props {
  ready: boolean
  /** There is a journey to go on with. */
  started: boolean
  onStart: () => void
  onRestart: () => void
  onMap: () => void
  /** Watches the opening again. */
  onStory: () => void
  onSettings: () => void
}

/** Each language is offered in its own words. */
const other = language() === 'vi' ? { id: 'en', name: 'English' } as const : { id: 'vi', name: 'Tiếng Việt' } as const

export function TitleScreen({ ready, started, onStart, onRestart, onMap, onStory, onSettings }: Props) {
  const [asking, setAsking] = useState(false), quiet = 'min-h-12 cursor-pointer rounded-md px-3 sm:px-4 font-semibold text-shadow-md hover:bg-paper/15'
  return (
    <main className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-ink/75 via-ink/15 via-55% to-transparent p-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-12">
      <button type="button" lang={other.id} onClick={() => changeLanguage(other.id)} className={`${quiet} pointer-events-auto absolute top-3 right-3 sm:top-5 sm:right-6`}>{other.name}</button>
      <h1 className="max-sm:mx-auto">
        <img src={logo} alt={t('VietRoam: Dấu Chân Việt')} width={860} height={881} className="h-auto w-[min(78vw,54svh,27rem)] drop-shadow-lg" />
      </h1>
      <p className="mt-4 max-w-md text-pretty text-shadow-md">
        {asking ? t('Các trang đã tô màu, địa danh, món ăn và con dấu trong sổ sẽ trở lại như lúc đầu. Ảnh trong album vẫn còn.') : t('Ông nội để lại một cuốn sổ ký họa còn dang dở. Đi dọc đất nước và tô màu lại từng trang.')}
      </p>
      <div className="pointer-events-auto mt-5 flex w-fit flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!ready}
          onClick={asking ? onRestart : onStart}
          className="min-h-12 w-fit cursor-pointer rounded-md border-2 border-paper bg-seal px-5 py-3 sm:px-7 font-semibold outline-2 outline-offset-0 outline-seal transition-transform hover:-rotate-1 active:scale-97 disabled:cursor-progress disabled:opacity-70 motion-reduce:transition-none"
        >
          {!ready ? t('Đang dựng vịnh…') : asking ? t('Bắt đầu lại') : started ? t('Tiếp tục hành trình') : t('Bắt đầu hành trình')}
        </button>
        {ready && !asking && <button type="button" onClick={onMap} className={quiet}>{t('Bản đồ')}</button>}
        {ready && !asking && <button type="button" onClick={onSettings} className={quiet}>{t('Cài đặt')}</button>}
        {ready && started && !asking && <button type="button" onClick={onStory} className={quiet}>{t('Xem lại mở đầu')}</button>}
        {ready && started && <button type="button" onClick={() => setAsking(!asking)} className={quiet}>{asking ? t('Thôi, giữ nguyên') : t('Bắt đầu lại từ đầu')}</button>}
      </div>
    </main>
  )
}

import { useState, type KeyboardEvent } from 'react'
import { changeLanguage } from '@/entities/settings'
import { language, t } from '@/shared/i18n'
import { Icon } from '@/shared/ui/icons'
import logo from '@/shared/ui/logo.svg'

interface Props {
  ready: boolean
  /** There is a journey to go on with. */
  started: boolean
  /** Where the page is open, and what has been done so far on the whole journey. */
  place: { name: string; province: string }
  pages: number
  stamps: number
  onStart: () => void
  onRestart: () => void
  onMap: () => void
  /** Watches the opening again. */
  onStory: () => void
  onSettings: () => void
}

const LANGUAGES = [{ id: 'vi', name: 'Tiếng Việt' }, { id: 'en', name: 'English' }] as const

/** The arrow keys go from one plate to the next, as in any game. */
function walk(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  if (!step) return
  const all = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled')], next = all[(all.indexOf(document.activeElement as HTMLButtonElement) + step + all.length) % all.length]
  event.preventDefault()
  next?.focus()
}

export function TitleScreen({ ready, started, place, pages, stamps, onStart, onRestart, onMap, onStory, onSettings }: Props) {
  const [asking, setAsking] = useState(false), plate = 'plate min-h-11 px-5 sm:min-h-12 sideways:min-h-10'
  return (
    <main className="pointer-events-none absolute inset-0 flex flex-col bg-linear-to-r from-[#06212a]/75 via-[#06212a]/25 via-45% to-transparent p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-sm:bg-linear-to-t max-sm:from-[#06212a]/90 sm:p-10 lg:px-16 sideways:p-5">
      <div role="group" aria-label={t('Ngôn ngữ')} className="pointer-events-auto absolute top-4 right-4 z-1 flex gap-1 sm:top-6 sm:right-8">
        {LANGUAGES.map(({ id, name }) => <button key={id} type="button" lang={id} aria-pressed={id === language()} onClick={() => { if (id !== language()) changeLanguage(id) }} className="pick">{name}</button>)}
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-5 max-sm:pt-12 sm:justify-center sm:gap-8 sideways:flex-row sideways:items-center sideways:justify-start sideways:gap-10">
        <h1 className="shrink max-sm:mx-auto">
          <img src={logo} alt={t('VietRoam: Dấu Chân Việt')} width={1160} height={640} className="h-auto w-[min(84vw,60svh,34rem)] drop-shadow-[0_0.6rem_1.2rem_rgb(0_0_0/0.35)] sideways:w-[42vw]" />
        </h1>
        <nav aria-label={t('Màn đầu')} onKeyDown={walk} className="pointer-events-auto flex w-full max-w-sm flex-col gap-2.5 max-sm:mx-auto sm:ml-3 sm:w-80 sideways:ml-0 sideways:gap-2">
          {asking && <p className="mb-1 max-w-sm font-semibold text-pretty text-shadow-md">{t('Các trang đã tô màu, địa danh, món ăn và con dấu trong sổ sẽ trở lại như lúc đầu. Ảnh trong album vẫn còn.')}</p>}
          <button type="button" disabled={!ready} onClick={asking ? onRestart : onStart} className="plate main min-h-14 px-5 text-lg sm:min-h-16 sm:text-xl sideways:min-h-12">
            <Icon name={asking ? 'again' : 'play'} />{!ready ? t('Đang dựng vịnh…') : asking ? t('Bắt đầu lại') : started ? t('Tiếp tục hành trình') : t('Bắt đầu hành trình')}
          </button>
          {ready && asking && <button type="button" onClick={() => setAsking(false)} className={plate}><Icon name="back" />{t('Thôi, giữ nguyên')}</button>}
          {ready && !asking && (
            <>
              <button type="button" onClick={onMap} className={plate}><Icon name="map" />{t('Bản đồ')}</button>
              <button type="button" onClick={onSettings} className={plate}><Icon name="settings" />{t('Cài đặt')}</button>
              {started && <button type="button" onClick={onStory} className={plate}><Icon name="film" />{t('Xem lại mở đầu')}</button>}
              {started && <button type="button" onClick={() => setAsking(true)} className={plate}><Icon name="again" />{t('Bắt đầu lại từ đầu')}</button>}
            </>
          )}
        </nav>
      </div>
      <p className="absolute right-8 bottom-8 text-right text-shadow-lg max-sm:hidden sideways:hidden">
        <strong className="block text-3xl font-extrabold tracking-tight">{place.name}</strong>
        {place.province !== place.name && <span className="block font-semibold">{place.province}</span>}
        {started && <span className="mt-1 block text-sm font-semibold text-[#ffd95c]">{t('Đã tô {0} trang, {1} con dấu', String(pages), String(stamps))}</span>}
      </p>
    </main>
  )
}

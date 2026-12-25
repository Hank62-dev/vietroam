import { t } from '@/shared/i18n'
import logo from '@/shared/ui/logo.webp'

/** Over the flight along the shore: the name of the game in the sky, and a way to go straight on. */
export function Arrival({ titled, onSkip }: { titled: boolean; onSkip: () => void }) {
  return (
    <section aria-label={t('Mở đầu')} className="absolute inset-0">
      {titled && <img src={logo} alt={t('VietRoam: Dấu Chân Việt')} width={860} height={881} className="intro-logo pointer-events-none absolute inset-x-0 top-[7svh] mx-auto h-auto w-[min(62vw,46svh,24rem)] drop-shadow-lg" />}
      <button type="button" onClick={onSkip} className="absolute top-3 right-3 min-h-11 cursor-pointer rounded-md px-4 font-semibold text-shadow-md hover:bg-paper/15 sm:top-5 sm:right-6">{t('Bỏ qua')}</button>
    </section>
  )
}

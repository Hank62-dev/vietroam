import { t } from '@/shared/i18n'
import { Logo } from '@/shared/ui/Logo'

/** Over the flight in: a name in the sky, and a way to go straight on. The story begins with the name of the game; every later destination has its own. */
export function Arrival({ titled, place, onSkip }: { titled: boolean; place?: string; onSkip: () => void }) {
  return (
    <section aria-label={t('Mở đầu')} className="absolute inset-0">
      {titled && place && <p className="intro-logo pointer-events-none absolute inset-x-0 top-[14svh] text-center font-hand text-[clamp(3.5rem,12vw,8rem)] leading-none text-shadow-lg">{place}</p>}
      {titled && !place && <div className="intro-logo pointer-events-none absolute inset-x-0 top-[5svh]"><Logo className="mx-auto w-[min(80vw,58svh,34rem)]" /></div>}
      <button type="button" onClick={onSkip} className="absolute top-3 right-3 min-h-11 cursor-pointer rounded-md px-4 font-semibold text-shadow-md hover:bg-paper/15 sm:top-5 sm:right-6">{t('Bỏ qua')}</button>
    </section>
  )
}

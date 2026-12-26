import { t } from '@/shared/i18n'
import emblem from './emblem.webp'
import name from './logo.svg'

/** The compass with An and the country, and the name of the game in front of it. The caller sets how wide it is. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`relative block drop-shadow-[0_0.6rem_1.2rem_rgb(0_0_0/0.35)] ${className}`}>
      <img src={emblem} alt="" width={860} height={632} className="mx-auto -mb-[13%] h-auto w-[82%]" />
      <img src={name} alt={t('VietRoam: Dấu Chân Việt')} width={1160} height={640} className="relative h-auto w-full" />
    </span>
  )
}

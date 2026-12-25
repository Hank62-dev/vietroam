import type { ReactNode } from 'react'
import { t } from '@/shared/i18n'
import { playEffect } from '@/shared/lib/sound'
import { FILTERS, useLens } from '../lib/lens'

const icon = (inside: ReactNode) => <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{inside}</svg>
const ICONS = [
  icon(<><path d="M5 19c0-9 5-13.5 14-14 0 9-4.5 14-11 14-1.2 0-2.2-.3-3-1" /><path d="M5 21c1-5 4-8.5 8.5-10.5" /></>),
  icon(<><circle cx="12" cy="12" r="4" /><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" /></>),
  icon(<path d="M4 8h11M8 12h12M3 16h9M15 16h5M6 20h10M9 4h9" />),
  icon(<><rect x="3.5" y="5" width="17" height="14" rx="1.5" /><path d="M7.5 5v14M16.5 5v14M3.5 9.7h4M3.5 14.3h4M16.5 9.7h4M16.5 14.3h4" /></>),
  icon(<><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none" /></>),
]

/** Films around a dial. It turns until the chosen one is at the top. */
export function FilmDial() {
  const filter = useLens((state) => state.filter), step = 360 / FILTERS.length
  return (
    <fieldset className="flex flex-col items-center gap-2">
      <legend className="sr-only">{t('Bộ lọc')}</legend>
      <span aria-hidden className="h-2 w-0.5 bg-[#e2432f]" />
      <div className="film-dial" style={{ rotate: `${-filter * step}deg` }}>
        {FILTERS.map(({ id, name }) => (
          <button key={id} type="button" aria-label={name} title={name} aria-pressed={filter === id} onClick={() => { playEffect('dial'); useLens.setState({ filter: id }) }} style={{ transform: `rotate(${id * step}deg) translateY(-2.95rem)` }}>{ICONS[id]}</button>
        ))}
      </div>
      <p className="text-sm font-semibold text-[#ffc24d]">{FILTERS[filter]!.name}</p>
    </fieldset>
  )
}

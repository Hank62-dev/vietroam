import type { ReactNode } from 'react'
import type { Food, Ingredient } from '@/entities/food'
import { t } from '@/shared/i18n'
import { formatHour } from '@/shared/lib/hours'

/** Ink and watercolour, each in a box of 48 by 48. */
const ICONS: Record<Ingredient, ReactNode> = {
  noodles: <><path d="M6 24H42Q40 40 24 41 8 40 6 24Z" fill="#dfe8ea" /><path d="M9 24Q11 13 17 17 20 9 25 15 31 9 33 16 39 14 39 24" fill="#fffaf0" /><path d="M14 24Q15 17 20 20M20 24Q22 15 27 20M27 24Q29 16 34 20" /></>,
  fishcake: <><path d="M7 30 25 18 42 25 24 38Z" fill="#d9964a" /><path d="M7 30V34L24 43V38M24 43 42 30V25" fill="#f3dfb8" /><path d="M17 27 22 30M25 23 31 26M27 31 31 28" stroke="#8f5320" /></>,
  fish: <><path d="M5 25Q15 11 31 21L43 13Q39 25 43 36L31 28Q15 39 5 25Z" fill="#9fc0c6" /><circle cx="13" cy="23" r="1.4" fill="#12343a" /><path d="M19 17Q23 25 19 33M25 20V30M29 21V29" /></>,
  herbs: <><path d="M24 44Q23 28 25 12" /><path d="M25 14Q17 13 17 4 27 5 25 14ZM24 25Q12 25 10 15 23 14 24 25ZM25 22Q36 21 39 11 26 10 25 22ZM24 36Q14 37 10 28 22 26 24 36ZM24 33Q35 34 39 25 27 23 24 33Z" fill="#7fae5a" /></>,
  skewer: <><path d="M5 43 43 5" /><path d="M12 29 19 36 24 31 17 24ZM19 22 26 29 31 24 24 17ZM26 15 33 22 38 17 31 10Z" fill="#b8613a" /><path d="M16 29 19 32M23 22 26 25M30 15 33 18" stroke="#6b2f16" /></>,
  'rice-paper': <><circle cx="24" cy="25" r="18" fill="#f8f1df" /><path d="M13 20 20 27M20 14 30 24M29 13 37 21M12 29 19 36M24 31 31 38M31 28 36 33" stroke="#c9b88f" /></>,
  roll: <><path d="M9 33 32 10Q38 9 40 16L17 39Q9 41 9 33Z" fill="#dca04c" /><path d="M9 33Q15 32 17 39M16 27 22 34M22 20 29 27M28 14 35 21" stroke="#8f5a1c" /></>,
  sauce: <><path d="M6 22H42Q40 39 24 39 8 39 6 22Z" fill="#e8ddc4" /><ellipse cx="24" cy="22" rx="18" ry="6" fill="#b5702f" /><path d="M17 21 20 22M25 20 28 21M30 23 33 22M22 24 24 25" stroke="#f3dfb8" strokeWidth="2.4" /></>,
  mould: <><path d="M5 21H43L38 39H10Z" fill="#b5653f" /><ellipse cx="24" cy="21" rx="19" ry="7" fill="#c98263" /><ellipse cx="15.5" cy="20.5" rx="5" ry="2.4" fill="#fffaf0" /><ellipse cx="32.5" cy="20.5" rx="5" ry="2.4" fill="#fffaf0" /><ellipse cx="24" cy="24.3" rx="5" ry="2.2" fill="#fffaf0" /><path d="M17 13Q14 9 17 5M25 13Q22 9 25 5M33 13Q30 9 33 5" /></>,
  egg: <><path d="M7 27Q4 17 15 14 23 6 31 13 43 15 42 26 43 37 31 38 20 43 13 37 7 35 7 27Z" fill="#fffaf0" /><circle cx="25" cy="25" r="8" fill="#eda92f" /><path d="M20 23Q21 19 25 19" stroke="#fff3cf" /></>,
  shrimp: <><path d="M12 13Q31 6 39 20 43 35 28 41L25 35Q33 31 30 24 26 18 14 22Z" fill="#e98b62" /><path d="M28 41 20 44 23 38 17 37 25 35M22 11Q25 15 23 19M30 13Q30 18 27 20M37 18 30 23M39 27 31 27M35 36 30 31" /><circle cx="15.5" cy="17" r="1.2" fill="#12343a" /><path d="M12 13Q6 10 3 14M12 15Q5 15 4 21" /></>,
  squid: <><path d="M24 3Q35 13 32 28H16Q13 13 24 3Z" fill="#ecc3bd" /><path d="M17 12 7 19 15 21M31 12 41 19 33 21" fill="#ecc3bd" /><path d="M17 28Q13 35 16 43M21 28Q19 36 21 45M27 28Q29 36 27 45M31 28Q35 35 32 43M24 28V41" /><circle cx="20.5" cy="24" r="1.3" fill="#12343a" /><circle cx="27.5" cy="24" r="1.3" fill="#12343a" /></>,
}

export const Ingredients = ({ parts }: { parts: Food['parts'] }) => (
  <ul className="flex flex-wrap justify-center gap-x-3 gap-y-4 bg-[#fffdf6] px-4 py-5" style={{ backgroundImage: 'linear-gradient(#9fb0d855 1px, transparent 1px), linear-gradient(90deg, #9fb0d855 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
    {parts.map(({ icon, name }) => (
      <li key={name} className="flex w-24 flex-col items-center gap-1.5 text-center text-sm font-semibold">
        <svg viewBox="0 0 48 48" className="size-16 fill-none stroke-ink" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{ICONS[icon]}</svg>
        <span className="bg-[#fffdf6]/85 px-1 text-balance">{name}</span>
      </li>
    ))}
  </ul>
)

/** The day as a strip, with the hours in which the stall is open. */
export function OpenHours({ hours: [from, to] }: { hours: NonNullable<Food['hours']> }) {
  return (
    <div className="px-6 text-sm tabular-nums sm:px-7">
      <p className="font-semibold">{t('Bán từ {0} tới {1}', formatHour(from), formatHour(to))}</p>
      <div className="relative mt-2 h-3 rounded-xs bg-ink/12"><span className="absolute inset-y-0 rounded-xs bg-seal" style={{ left: `${(from / 24) * 100}%`, width: `${((to - from) / 24) * 100}%` }} /></div>
      <div className="mt-1 flex justify-between opacity-70" aria-hidden="true">{[0, 6, 12, 18, 24].map((hour) => <span key={hour}>{hour}</span>)}</div>
    </div>
  )
}

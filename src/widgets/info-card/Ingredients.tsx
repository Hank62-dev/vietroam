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
  rice: <><path d="M6 24H42Q40 40 24 41 8 40 6 24Z" fill="#dfe8ea" /><path d="M8 24Q10 11 24 10 38 11 40 24Z" fill="#fffaf0" /><path d="M16 18 18 20M23 14 25 16M30 18 32 17M22 21 25 20M33 22 35 21" /></>,
  crust: <><path d="M8 17Q14 7 27 9 41 12 41 24 41 37 27 40 12 41 7 30Z" fill="#e9b85c" /><path d="M14 18 17 20M22 14 25 17M31 18 34 16M13 27 17 28M23 25 26 23M33 27 36 26M20 34 23 33M29 34 32 35" stroke="#a96f22" /></>,
  meat: <><path d="M7 26Q8 13 23 12 41 12 41 25 40 37 25 38 9 38 7 26Z" fill="#c4634a" /><path d="M13 25Q16 18 24 18 34 18 35 25" stroke="#f3d3bd" strokeWidth="2.6" /><path d="M15 32Q24 27 34 31" stroke="#f3d3bd" strokeWidth="2.6" /></>,
  lime: <><circle cx="24" cy="25" r="17" fill="#8fb443" /><circle cx="24" cy="25" r="13" fill="#e4efb0" /><path d="M24 12V38M11 25H37M15 16 33 34M33 16 15 34" stroke="#8fb443" /></>,
  parcel: <><path d="M9 14 38 9 41 33 13 40Z" fill="#4f7f3f" /><path d="M9 14 41 33M38 9 13 40M23 11 28 37M11 26 40 21" stroke="#e8dcb4" /></>,
  bread: <><path d="M5 30Q4 21 15 17L34 9Q43 8 43 16 43 23 33 28L15 37Q7 38 5 30Z" fill="#d99a4a" /><path d="M14 20 19 28M22 16 27 24M30 13 35 20" stroke="#8f5320" /></>,
  coffee: <><path d="M10 18H34V30Q34 40 22 40 10 40 10 30Z" fill="#fffaf0" /><path d="M34 21Q42 20 41 27 40 32 34 31" /><ellipse cx="22" cy="18" rx="12" ry="4" fill="#5a3520" /><path d="M17 11Q14 8 17 4M26 11Q23 8 26 4" /></>,
  potato: <><path d="M5 31Q3 21 15 17 30 10 40 17 47 23 41 31 33 39 20 38 8 38 5 31Z" fill="#8a3f55" /><path d="M29 14Q43 13 44 23 43 31 34 34 26 30 26 22 26 16 29 14Z" fill="#f0a03a" /><path d="M31 19Q37 19 38 24M11 27 15 26M14 32 19 32M18 22 21 21" fill="none" stroke="#5f2738" /></>,
  corn: <><path d="M24 4Q33 9 33 23 32 37 24 42 16 37 15 23 15 9 24 4Z" fill="#edc24a" /><path d="M20 9V37M24 6V40M28 9V37M16 16H32M15 23H33M16 30H32" stroke="#b98a1c" /><path d="M15 23Q8 32 24 44 40 32 33 23 33 36 24 40 15 36 15 23Z" fill="#7fae5a" /></>,
  sugar: <><path d="M8 27C8 22 36 22 36 27V33C36 38 8 38 8 33Z" fill="#a8642a" /><ellipse cx="22" cy="27" rx="14" ry="4.4" fill="#cf8a3e" /><path d="M12 16C12 11.5 32 11.5 32 16V21C32 25 12 25 12 21Z" fill="#b8742f" /><ellipse cx="22" cy="16" rx="10" ry="3.4" fill="#e0a050" /></>,
  coconut: <><path d="M6 20H38C38 32 31 39 22 39S6 32 6 20Z" fill="#6f4a30" /><ellipse cx="22" cy="20" rx="16" ry="6" fill="#f6f1e6" /><ellipse cx="22" cy="21" rx="11.5" ry="3.6" fill="#e3dccb" /><path d="M12 29 15 33M21 32V36M31 29 28 33" stroke="#8f6544" strokeWidth="1.6" strokeLinecap="round" /></>,
  fruit: <><path d="M22 8Q36 10 36 24T22 40Q8 38 8 24T22 8Z" fill="#d32e68" /><path d="M22 13Q31 15 31 24T22 35Q13 33 13 24T22 13Z" fill="#fbf7f2" /><path d="M18 20h.1M24 18h.1M21 25h.1M27 24h.1M17 28h.1M24 30h.1" stroke="#2a2326" strokeWidth="2" strokeLinecap="round" /><path d="M12 13 5 10M32 13 39 9M9 32 4 36M35 32 40 37" stroke="#7fa04a" strokeWidth="2.6" strokeLinecap="round" /></>,
  chilli: <><path d="M12 11Q23 9 31 21 38 31 43 32 30 41 19 28 11 18 12 11Z" fill="#cf3f2c" /><path d="M12 13Q8 11 7 5M9 14 16 10" stroke="#3f7a36" strokeWidth="2.6" /></>,
  crab: <><ellipse cx="24" cy="27" rx="13" ry="9" fill="#e07a4c" /><path d="M12 23Q4 20 6 11 13 10 14 18M36 23Q44 20 42 11 35 10 34 18" fill="#e07a4c" /><path d="M12 30 5 34M13 34 8 41M36 30 43 34M35 34 40 41" /><circle cx="20" cy="22" r="1.3" fill="#12343a" /><circle cx="28" cy="22" r="1.3" fill="#12343a" /></>,
  milk: <><path d="M12 16H36V41H12Z" fill="#fffaf0" /><ellipse cx="24" cy="16" rx="12" ry="4" fill="#e8ddc4" /><path d="M12 24H36V33H12Z" fill="#9fc0c6" /></>,
}

export const Ingredients = ({ parts }: { parts: Food['parts'] }) => (
  <ul className="flex flex-wrap justify-center gap-x-1 gap-y-2.5 bg-[#fffdf6] px-3 py-3" style={{ backgroundImage: 'linear-gradient(#9fb0d855 1px, transparent 1px), linear-gradient(90deg, #9fb0d855 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
    {parts.map(({ icon, name }) => (
      <li key={name} className="flex w-19 flex-col items-center gap-0.5 text-center text-xs font-semibold">
        <svg viewBox="0 0 48 48" className="size-11 fill-none stroke-ink" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{ICONS[icon]}</svg>
        <span className="bg-[#fffdf6]/85 px-1 text-balance">{name}</span>
      </li>
    ))}
  </ul>
)

/** The day as a strip, with the hours in which the stall is open. */
export function OpenHours({ hours: [from, to] }: { hours: NonNullable<Food['hours']> }) {
  return (
    <div className="px-5 text-sm tabular-nums">
      <p className="font-semibold">{t('Bán từ {0} tới {1}', formatHour(from), formatHour(to))}</p>
      <div className="relative mt-2 h-3 rounded-xs bg-ink/12"><span className="absolute inset-y-0 rounded-xs bg-seal" style={{ left: `${(from / 24) * 100}%`, width: `${((to - from) / 24) * 100}%` }} /></div>
      <div className="mt-1 flex justify-between opacity-70" aria-hidden="true">{[0, 6, 12, 18, 24].map((hour) => <span key={hour}>{hour}</span>)}</div>
    </div>
  )
}

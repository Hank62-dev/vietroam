import type { Landmark } from '@/entities/landmark'
import { t } from '@/shared/i18n'

const FROM = 700, TO = 2050
const at = (year: number) => ((year - FROM) / (TO - FROM)) * 100

/** The same thirteen centuries on every board, so that one sees at a glance how old or how young a place is. */
export function Timeline({ from, to, label }: NonNullable<Landmark['years']>) {
  const long = to !== undefined, middle = at(long ? (from + to) / 2 : from), end = middle > 70
  return (
    <div className="px-6 sm:px-7">
      <div className="relative h-16 text-sm tabular-nums">
        <p className="absolute top-0 font-semibold whitespace-nowrap text-seal" style={end ? { right: `${100 - Math.min(middle + 2, 100)}%` } : { left: `${at(from)}%` }}>{label}</p>
        <div className="absolute inset-x-0 top-9 h-px bg-ink/60" />
        {Array.from({ length: 14 }, (_, i) => FROM + i * 100).map((year) => <span key={year} className={`absolute top-9 w-px bg-ink/60 ${year % 500 ? 'h-1.5' : 'h-3'}`} style={{ left: `${at(year)}%` }} />)}
        {[1000, 1500, 2000].map((year) => <span key={year} className="absolute top-12 -translate-x-1/2 opacity-70" style={{ left: `${at(year)}%` }}>{year}</span>)}
        {long
          ? <span className="absolute top-7.5 h-3 origin-left animate-grow rounded-xs bg-seal" style={{ left: `${at(from)}%`, width: `${at(to) - at(from)}%` }} />
          : <span className="absolute top-6 h-6 w-1 -translate-x-1/2 rounded-xs bg-seal" style={{ left: `${middle}%` }} />}
      </div>
      <p className="sr-only">{t('Thước thời gian từ thế kỷ 8 tới nay')}</p>
    </div>
  )
}

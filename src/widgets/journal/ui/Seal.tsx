import { t } from '@/shared/i18n'

/** The corner of the page that is kept for the seal of this place, and the seal itself once it has been given. */
export function Seal({ place, given }: { place: string; given: boolean }) {
  if (!given) return <p className="notebook-socket">{t('Chỗ này để dành cho con dấu của {0}', place)}</p>
  const words = place.split(' '), half = Math.ceil(words.length / 2), lines = words.length > 2 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [place]
  return (
    <svg viewBox="-60 -60 120 120" role="img" aria-label={t('Con dấu {0}', place)} className="notebook-seal">
      <circle r="55" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <circle r="38" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path id="seal-round" d="M0 43.5a43.5 43.5 0 1 1 .01 0" fill="none" />
      <text fontSize="9.6" fontWeight="800" letterSpacing="1.9" fill="currentColor"><textPath href="#seal-round" textLength="262">{t('DẤU CHÂN VIỆT ★ SỔ TAY DI SẢN ★')}</textPath></text>
      <text textAnchor="middle" fontWeight="900" fontSize={lines.length > 1 ? 12.5 : Math.min(15, 104 / place.length)} fill="currentColor">
        {lines.map((line, i) => <tspan key={line} x="0" y={(i - (lines.length - 1) / 2) * 15 + 4.5}>{line}</tspan>)}
      </text>
    </svg>
  )
}

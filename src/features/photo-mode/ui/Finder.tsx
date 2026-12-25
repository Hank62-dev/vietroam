import { useEffect, useState } from 'react'
import { dayClock } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { exposureOf } from '../lib/exposure'
import { FILTERS, useLens } from '../lib/lens'

/** Marks and numbers on the screen, as in a real camera. */
export function Finder() {
  const { roll, blur, filter, ev, grid, point, last, taken, match, busy } = useLens(), [hour, setHour] = useState(() => dayClock.hour)
  useEffect(() => {
    const timer = setInterval(() => setHour(dayClock.hour), 1000)
    return () => clearInterval(timer)
  }, [])
  const { aperture, speed, iso } = exposureOf(hour, blur, ev), level = Math.abs(roll) < 0.5
  return (
    <div aria-hidden className="absolute inset-0 text-[clamp(0.65rem,1.9cqh,1rem)] font-semibold text-white tabular-nums [text-shadow:0_1px_3px_#000c]">
      {grid && <div className="absolute inset-0 bg-[linear-gradient(90deg,#0000_33.2%,#fff8_33.2%_33.4%,#0000_33.4%_66.6%,#fff8_66.6%_66.8%,#0000_66.8%),linear-gradient(#0000_33.2%,#fff8_33.2%_33.5%,#0000_33.5%_66.5%,#fff8_66.5%_66.8%,#0000_66.8%)]" />}
      {/* Corners of the picture; they turn red when it matches grandfather's drawing. */}
      {['left-[3%] top-[4%] border-t-2 border-l-2', 'right-[3%] top-[4%] border-t-2 border-r-2', 'left-[3%] bottom-[4%] border-b-2 border-l-2', 'right-[3%] bottom-[4%] border-b-2 border-r-2'].map((corner) => <span key={corner} className={`absolute size-[7%] transition-colors ${corner} ${match ? 'border-[#ff4b3a]' : 'border-white/80'}`} />)}
      {/* The horizon of the camera against the real one */}
      <div className="absolute inset-x-[34%] top-1/2 flex items-center justify-between" style={{ rotate: `${-roll}deg` }}>{[0, 1].map((side) => <span key={side} className={`h-0.5 w-[26%] ${level ? 'bg-[#7dff8a]' : 'bg-[#ffc24d]'}`} />)}</div>
      <span key={`focus ${point.times}`} className="absolute h-[13%] w-[9%] -translate-1/2 animate-focus border-2 border-[#7dff8a] [mask:conic-gradient(#000_0_0)_0_0/32%_32%_no-repeat,conic-gradient(#000_0_0)_100%_0/32%_32%_no-repeat,conic-gradient(#000_0_0)_0_100%/32%_32%_no-repeat,conic-gradient(#000_0_0)_100%_100%/32%_32%_no-repeat]" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} />

      <div className="absolute inset-x-[5.5%] top-[6.5%] flex items-center gap-[2.5%]">
        <span className="rounded-xs border border-white px-1.5 leading-[1.35]">M</span><span>{FILTERS[filter]!.name}</span>
        <span className="ml-auto flex items-center gap-1.5">{busy && <span className="size-2 animate-pulse rounded-full bg-[#ff4b3a]" />}[{String(Math.max(999 - taken, 0)).padStart(3, '0')}]</span>
        <svg viewBox="0 0 28 14" className="h-[1.1em]"><rect x="1" y="1" width="23" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><rect x="24.5" y="4.5" width="2.5" height="5" fill="currentColor" />{[0, 1, 2].map((i) => <rect key={i} x={3.5 + i * 6.7} y="3.5" width="5" height="7" fill="currentColor" />)}</svg>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 to-transparent px-[5.5%] pt-[3%] pb-[2%] text-[1.15em]">
        <span>1/{speed}</span><span>f/{aperture}</span>
        {/* How far from the camera's own choice, in stops */}
        <span className="relative flex h-[1.6em] w-[26%] items-start justify-between">{Array.from({ length: 13 }, (_, i) => <span key={i} className={`w-px bg-white ${i % 3 === 0 ? 'h-[0.7em]' : 'h-[0.35em] opacity-70'}`} />)}<span className="absolute bottom-0 -translate-x-1/2 border-x-[0.32em] border-b-[0.5em] border-x-transparent border-b-[#ffc24d]" style={{ left: `${((ev + 2) / 4) * 100}%` }} /></span>
        <span>ISO {iso}</span>
      </div>

      {last && <figure key={last} className="absolute inset-0 animate-playback bg-black"><img src={last} alt="" className="size-full object-contain" /><figcaption className="absolute inset-x-[5.5%] top-[5%] flex justify-between"><span>▶ {t('Ảnh vừa chụp')}</span><span>1/{speed} f/{aperture} ISO {iso}</span></figcaption></figure>}
    </div>
  )
}

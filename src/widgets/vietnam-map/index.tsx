import { useEffect } from 'react'
import { DESTINATIONS } from '@/shared/config/destinations'
import { t } from '@/shared/i18n'
import { playEffect } from '@/shared/lib/sound'
import { HEIGHT, HOANG_SA, ISLANDS, MAINLAND_PATH, project, TRUONG_SA, WIDTH } from './outline'

const at = (point: readonly [number, number]) => { const [x, y] = project(point); return { x, y } }

/** The golden seal: a tower over two waves in a double ring. */
function Seal({ fresh }: { fresh: boolean }) {
  useEffect(() => { if (fresh) playEffect('stamp') }, [fresh])
  return (
    <g className={fresh ? 'origin-center animate-stamp [transform-box:fill-box]' : undefined} fill="none" stroke="#b3261e" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
      <circle r={27} fill="#e9b949" fillOpacity={0.9} />
      <circle r={22.5} strokeWidth={1.2} />
      <path d="M-8 6V-4l3-1v-5l3-1v-4l2-4 2 4v4l3 1v5l3 1V6zM-2 6V0a2 2 0 0 1 4 0v6" strokeWidth={1.8} />
      <path d="M-16 11q4-4 8 0t8 0 8 0 8 0M-11 16q3-3 6 0t6 0 6 0 5-1" strokeWidth={1.6} />
    </g>
  )
}

interface Props {
  /** Destinations whose story is finished. */
  stampIds: readonly string[]
  /** The stamp that is being pressed right now. */
  fresh?: string | null
  /** Lets the player set out from the map. */
  onPick?: (id: string) => void
}

/** The country as grandfather might have drawn it, with every place the journal leads to. */
export function VietnamMap({ stampIds, fresh = null, onPick }: Props) {
  const hoangSa = at([112, 17.35]), truongSa = at([113.9, 7.45])
  return (
    <div className="flex flex-col items-center gap-3 [@media(max-height:34rem)]:flex-row [@media(max-height:34rem)]:justify-center">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t('Bản đồ Việt Nam với quần đảo Hoàng Sa và quần đảo Trường Sa')} className="h-auto max-h-[calc(100dvh-17rem)] w-full max-w-[36rem] [@media(max-height:34rem)]:h-[calc(100dvh-6.5rem)] [@media(max-height:34rem)]:max-h-none [@media(max-height:34rem)]:w-auto [@media(max-height:34rem)]:shrink-0 text-ink select-none">
        <path d={MAINLAND_PATH} fill="#dfe3bd" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" />
        {ISLANDS.map(([east, north, size]) => <circle key={`${east}${north}`} cx={at([east, north]).x} cy={at([east, north]).y} r={size} fill="#dfe3bd" stroke="currentColor" strokeWidth={1.2} />)}
        {[...HOANG_SA, ...TRUONG_SA].map((point) => <circle key={point.join()} cx={at(point).x} cy={at(point).y} r={2.3} fill="#dfe3bd" stroke="currentColor" strokeWidth={1.2} />)}
        <g fill="currentColor" className="text-[13px] max-sm:text-[18px] [@media(max-height:34rem)]:text-[19px]" textAnchor="middle" fontWeight={600}>
          <text x={hoangSa.x} y={hoangSa.y - 16}>{t('Quần đảo Hoàng Sa')}<tspan x={hoangSa.x} dy="1.15em" fontWeight={400} className="text-[12px] max-sm:text-[16px] [@media(max-height:34rem)]:text-[17px]">{t('(Đà Nẵng)')}</tspan></text>
          <text x={truongSa.x} y={truongSa.y}>{t('Quần đảo Trường Sa')}<tspan x={truongSa.x} dy="1.15em" fontWeight={400} className="text-[12px] max-sm:text-[16px] [@media(max-height:34rem)]:text-[17px]">{t('(Khánh Hòa)')}</tspan></text>
          <text x={at([111, 13.6]).x + 18} y={at([111, 13.6]).y} fontWeight={400} fontSize={17} letterSpacing={3} opacity={0.65}>{t('Biển Đông')}</text>
        </g>
        {DESTINATIONS.map(({ id, name, at: point, open, side = 'right', gap = 9 }) => {
          const { x, y } = at(point), left = side === 'left', stamped = stampIds.includes(id)
          return (
            <g key={id} transform={`translate(${x} ${y})`} opacity={open ? 1 : 0.62}>
              <circle r={open ? 5.5 : 3.4} fill={open ? '#b3261e' : '#f7efdc'} stroke={open ? '#f7efdc' : 'currentColor'} strokeWidth={1.6} />
              {stamped && <g data-testid={`stamp-${id}`} transform="translate(46 -34)"><Seal fresh={fresh === id} /></g>}
              <text x={left ? -gap : gap} y={4.5} textAnchor={left ? 'end' : 'start'} className={open ? 'text-[15px] max-sm:text-[20px] [@media(max-height:34rem)]:text-[21px]' : 'text-[12px] max-sm:text-[17px] [@media(max-height:34rem)]:text-[17px]'} fontWeight={open ? 600 : 400} fill="currentColor" stroke="#f7efdc" strokeWidth={3} paintOrder="stroke">{name}</text>
            </g>
          )
        })}
      </svg>
      <div className="flex flex-col items-center gap-3">
      {onPick
        ? DESTINATIONS.filter(({ open }) => open).map(({ id, name }) => <button key={id} type="button" onClick={() => onPick(id)} className="min-h-12 cursor-pointer rounded-md bg-seal px-6 font-semibold text-paper">{t('Tới {0}', name)}</button>)
        : null}
      <p className="max-w-md text-center text-sm text-pretty">{t('Chấm đỏ là nơi đã đi được. Những nơi khác đang chờ các trang sổ tiếp theo.')}</p>
      </div>
    </div>
  )
}

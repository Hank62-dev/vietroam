import { useState, type CSSProperties } from 'react'
import { carried } from '@/entities/parcel'
import { DESTINATIONS } from '@/shared/config/destinations'
import { t } from '@/shared/i18n'
import { Dialog } from '@/shared/ui/dialog'
import { Badge } from './Badge'
import { Chart, type ChartProps } from './Chart'
import { ABOUT, NOTES } from './places'
import { percentOf, shareOf, wholeShare } from './share'

export { NOTES }

const FIRST = DESTINATIONS.find(({ open }) => open)!.id

interface Props extends Pick<ChartProps, 'stampIds' | 'colours' | 'deliveredIds' | 'fresh' | 'here'> {
  /** Lets the player set out from the map. */
  onPick?: (id: string) => void
}

/** How far the colours have come, as a line of paint. */
const Paint = ({ share, className = '' }: { share: number; className?: string }) => (
  <span aria-hidden className={`block h-2 overflow-hidden rounded-full bg-ink/12 ${className}`}><span className="block h-full rounded-full bg-[linear-gradient(90deg,#1f8f9a,#6fa84a_45%,#e3ae3a_75%,#c9452f)] [background-size:var(--full)_100%]" style={{ width: `${share * 100}%`, '--full': `${100 / Math.max(share, 0.01)}%` } as CSSProperties} /></span>
)

/** What there is to know about the place one has pointed at. */
function PlaceCard({ id, stampIds, colours, deliveredIds, here, onPick }: { id: string } & Props) {
  const { name, province, open } = DESTINATIONS.find((place) => place.id === id)!
  const parcel = carried({ stampIds, deliveredIds }).find(({ to }) => to === id), share = shareOf({ stampIds, colours }, id), state = here === id ? t('Bạn đang ở đây') : stampIds.includes(id) ? t('Đã đóng dấu vào sổ') : share ? t('Đi rồi, còn chỗ chưa ghé') : t('Còn là nét chì')
  return (
    <section aria-live="polite" className="flex items-start gap-4 rounded-md md:max-lg:flex-col md:max-lg:gap-1 border border-ink/20 bg-[#fffaf0] p-4 shadow-[0_0.3rem_0.9rem_rgb(18_52_58/0.16)]">
      <svg viewBox="-30 -30 60 60" aria-hidden className="w-20 shrink-0 sm:w-24 md:max-lg:w-16"><Badge id={id} share={share} /></svg>
      <div className="min-w-0 flex-1 md:max-lg:w-full">
        <h3 className="font-hand text-lg/[1.9]">{name}</h3>
        {province !== name && <p className="text-sm text-ink/70">{province}</p>}
        <p className="mt-1 text-pretty">{ABOUT[id]}</p>
        <p className="mt-2 border-l-2 border-seal/60 pl-3 font-hand text-sm/[2] text-pretty text-ink/85">{NOTES[id]}</p>
        {parcel && <p className="mt-2 rounded-sm bg-[#f7e07f] px-3 py-1.5 text-sm font-semibold text-pretty">{t('Có người ở đây đang đợi: {0}, từ {1}', parcel.thing, DESTINATIONS.find((place) => place.id === parcel.from)!.name)}</p>}
        <p className="mt-2 flex justify-between gap-3 text-sm font-semibold"><span className="text-seal">{state}</span><span className="shrink-0 tabular-nums">{t('Đã lên màu {0}%', percentOf(share))}</span></p>
        <Paint share={share} className="mt-1.5" />
        {open && onPick && <button type="button" onClick={() => onPick(id)} className="mt-3 min-h-12 w-full cursor-pointer rounded-md bg-seal px-4 font-semibold text-paper hover:bg-[#8f1d17]">{here === id ? t('Dạo {0}', name) : t('Tới {0}', name)}</button>}
      </div>
    </section>
  )
}

/** The chart with a card under it, as it lies in the journal. */
export function VietnamMap(props: Props) {
  const [chosen, setChosen] = useState(props.fresh ?? props.here ?? FIRST)
  return (
    <div className="notebook-spread items-start">
      <Chart {...props} chosen={chosen} onChoose={setChosen} className="mx-auto aspect-[540/628] w-full md:max-w-[30rem]" />
      <PlaceCard {...props} id={chosen} />
    </div>
  )
}

/** The map on its own, unfolded over the game or the title: the chart on one side, what one can read about it on the other. */
export function MapSheet({ onClose, ...map }: Props & { onClose: () => void }) {
  const [chosen, setChosen] = useState(map.here ?? FIRST), whole = wholeShare(map)
  return (
    <Dialog label={t('Bản đồ Việt Nam')} onClose={onClose} className="h-dvh max-h-none w-screen max-w-none overflow-y-auto md:h-[96dvh] md:w-fit md:max-w-[98vw] md:overflow-hidden md:rounded-md">
      <div className="flex flex-col gap-4 p-3 md:h-full md:flex-row md:gap-6 md:p-5">
        <Chart {...map} chosen={chosen} onChoose={setChosen} className="aspect-[540/628] w-full shrink-0 md:h-full md:w-auto md:max-w-[58vw] md:self-center" />
        <div className="flex min-h-0 flex-col gap-4 max-md:contents md:w-[clamp(17rem,26vw,24rem)] md:overflow-y-auto md:*:shrink-0">
          <header className="flex items-start justify-between gap-4 max-md:order-first">
            <h2 className="font-hand text-xl/[1.8] lg:text-2xl/[1.8]">{t('Những nẻo đường ông đã thương')}</h2>
            <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-md px-3 font-semibold hover:bg-ink/8">{t('Đóng')}</button>
          </header>
          <p className="-mt-2 text-sm"><span className="flex justify-between gap-3"><span>{t('Đất nước qua nét chì của ông')}</span><b className="tabular-nums">{t('Đã lên màu {0}%', percentOf(whole))}</b></span><Paint share={whole} className="mt-1.5" /></p>
          <PlaceCard {...map} id={chosen} />
          <ol className="grid grid-cols-2 gap-x-2 md:grid-cols-1">
            {DESTINATIONS.map(({ id, name }) => (
              <li key={id}>
                <button type="button" aria-pressed={chosen === id} onClick={() => setChosen(id)} className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-left hover:bg-ink/8 ${chosen === id ? 'bg-ink/10' : ''}`}>
                  <span className="flex-1 font-semibold">{name}</span>
                  <Paint share={shareOf(map, id)} className="w-14" />
                  <span className="w-9 text-right text-sm tabular-nums text-ink/75">{percentOf(shareOf(map, id))}%</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="text-sm text-pretty text-ink/75">{t('Đi bộ, giúp người, vẽ xong trang sổ: mỗi việc nhỏ thắp lên một góc màu trên bản đồ.')}</p>
        </div>
      </div>
    </Dialog>
  )
}

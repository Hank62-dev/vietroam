import { useState } from 'react'
import { DESTINATIONS } from '@/shared/config/destinations'
import { t } from '@/shared/i18n'
import { Dialog } from '@/shared/ui/dialog'
import { Badge } from './Badge'
import { Chart, type ChartProps } from './Chart'
import { ABOUT, NOTES } from './places'

export { NOTES }

const FIRST = DESTINATIONS.find(({ open }) => open)!.id

interface Props extends Pick<ChartProps, 'stampIds' | 'fresh' | 'here'> {
  /** Lets the player set out from the map. */
  onPick?: (id: string) => void
}

/** What there is to know about the place one has pointed at. */
function PlaceCard({ id, stampIds, here, onPick }: { id: string } & Props) {
  const { name, province, open } = DESTINATIONS.find((place) => place.id === id)!
  const state = here === id ? t('Bạn đang ở đây') : stampIds.includes(id) ? t('Đã đóng dấu vào sổ') : open ? t('Đi được rồi') : t('Đang chờ trang sổ tiếp theo')
  return (
    <section aria-live="polite" className="flex items-start gap-4 rounded-md border border-ink/20 bg-[#fffaf0] p-4 shadow-[0_0.3rem_0.9rem_rgb(18_52_58/0.16)]">
      <svg viewBox="-30 -30 60 60" aria-hidden className="w-20 shrink-0 sm:w-24"><Badge id={id} open={open} /></svg>
      <div className="min-w-0 flex-1">
        <h3 className="font-hand text-lg/[1.9]">{name}</h3>
        {province !== name && <p className="text-sm text-ink/70">{province}</p>}
        <p className="mt-1 text-pretty">{ABOUT[id]}</p>
        <p className="mt-2 border-l-2 border-seal/60 pl-3 font-hand text-sm/[2] text-pretty text-ink/85">{NOTES[id]}</p>
        <p className={`mt-2 text-sm font-semibold ${open ? 'text-seal' : 'text-ink/65'}`}>{state}</p>
        {open && onPick && <button type="button" onClick={() => onPick(id)} className="mt-3 min-h-12 w-full cursor-pointer rounded-md bg-seal px-4 font-semibold text-paper hover:bg-[#8f1d17]">{here === id ? t('Dạo {0}', name) : t('Tới {0}', name)}</button>}
      </div>
    </section>
  )
}

/** The chart with a card under it, as it lies in the journal. */
export function VietnamMap(props: Props) {
  const [chosen, setChosen] = useState(props.fresh ?? FIRST)
  return (
    <div className="mx-auto flex w-full max-w-[32rem] flex-col gap-4">
      <Chart {...props} chosen={chosen} onChoose={setChosen} className="aspect-[540/628] w-full" />
      <PlaceCard {...props} id={chosen} />
    </div>
  )
}

/** The map on its own, unfolded over the game or the title: the chart on one side, what one can read about it on the other. */
export function MapSheet({ onClose, ...map }: Props & { onClose: () => void }) {
  const [chosen, setChosen] = useState(FIRST)
  return (
    <Dialog label={t('Bản đồ Việt Nam')} onClose={onClose} className="h-dvh max-h-none w-screen max-w-none overflow-y-auto md:h-[96dvh] md:w-fit md:max-w-[98vw] md:overflow-hidden md:rounded-md">
      <div className="flex flex-col gap-4 p-3 md:h-full md:flex-row md:gap-6 md:p-5">
        <Chart {...map} chosen={chosen} onChoose={setChosen} className="aspect-[540/628] w-full shrink-0 md:h-full md:w-auto md:max-w-[58vw] md:self-center" />
        <div className="flex min-h-0 flex-col gap-4 max-md:contents md:w-[clamp(17rem,26vw,24rem)]">
          <header className="flex items-start justify-between gap-4 max-md:order-first">
            <h2 className="font-hand text-xl/[1.8] lg:text-2xl/[1.8]">{t('Ông đã đi những đâu')}</h2>
            <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-md px-3 font-semibold hover:bg-ink/8">{t('Đóng')}</button>
          </header>
          <PlaceCard {...map} id={chosen} />
          <ol className="grid min-h-0 grid-cols-2 gap-x-2 md:grid-cols-1 md:overflow-y-auto">
            {DESTINATIONS.map(({ id, name, open }) => (
              <li key={id}>
                <button type="button" aria-pressed={chosen === id} onClick={() => setChosen(id)} className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-left hover:bg-ink/8 ${chosen === id ? 'bg-ink/10' : ''}`}>
                  <span aria-hidden className={`size-2.5 shrink-0 rounded-full border ${open ? 'border-seal bg-seal' : 'border-ink/60'}`} />
                  <span className={open ? 'font-semibold' : undefined}>{name}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="text-sm text-pretty text-ink/75">{t('Chấm đỏ là nơi đã đi được. Những nơi khác đang chờ các trang sổ tiếp theo.')}</p>
        </div>
      </div>
    </Dialog>
  )
}

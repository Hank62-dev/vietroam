import { useState, type ReactNode } from 'react'
import type { OutfitId } from '@/entities/character'
import { countOf, COUNTED, ItemPicture, ITEMS, type ItemId, type Pocket } from '@/entities/item'
import { KeyCap } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dialog } from '@/shared/ui/dialog'
import { Wardrobe } from './Wardrobe'

const POCKETS: { id: Pocket; name: string }[] = [
  { id: 'food', name: t('Đồ ăn, nước uống') },
  { id: 'tools', name: t('Dụng cụ') },
  { id: 'rides', name: t('Phương tiện') },
  { id: 'found', name: t('Nhặt được') },
]

const Buckle = () => <span aria-hidden className="rucksack-strap"><span className="rucksack-buckle" /></span>

interface Props {
  /** How many there are of the things that are counted. */
  bag: Readonly<Record<string, number>>
  outfit: string
  onWear: (id: OutfitId) => Promise<void>
  onUse: (id: ItemId) => void
  onClose: () => void
}

/** The open rucksack: things lie in its pockets, and a paper label says what the chosen one is for. */
export function Bag({ onClose, outfit, onWear, ...things }: Props) {
  const [open, setOpen] = useState<'things' | 'clothes'>('things')
  useShortcut('bag', onClose)
  const tab = (id: typeof open, name: string): ReactNode => <button type="button" role="tab" id={`bag-tab-${id}`} aria-controls="bag-inside" aria-selected={open === id} onClick={() => setOpen(id)} className="rucksack-tab min-h-11 cursor-pointer px-4 font-semibold sm:px-6">{name}</button>
  return (
    <Dialog label={t('Giỏ đồ')} onClose={onClose} className="rucksack h-dvh max-h-none w-screen max-w-none overflow-visible sm:h-auto sm:max-h-[94dvh] sm:w-[min(62rem,calc(100vw-2rem))]">
      <div className="rucksack-body relative flex h-full max-h-[inherit] flex-col">
        <header className="rucksack-flap relative flex shrink-0 items-center justify-between px-4 sm:px-10">
          <h2 className="rucksack-patch font-hand text-xl/[1.8] sm:text-2xl/[1.8]">{t('Giỏ đồ')}</h2>
          <Buckle /><Buckle />
          <button type="button" onClick={onClose} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-black/35 px-4 font-semibold hover:bg-black/55">{t('Đóng')} <KeyCap action="bag" /></button>
        </header>
        <div role="tablist" aria-label={t('Ngăn')} className="flex shrink-0 gap-1 px-4 pt-5 sm:px-10 sideways:absolute sideways:top-1 sideways:left-44 sideways:pt-0">{tab('things', t('Đồ dùng'))}{tab('clothes', t('Trang phục'))}</div>
        <div role="tabpanel" id="bag-inside" aria-labelledby={`bag-tab-${open}`} className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_19rem] md:grid-rows-1">
          {open === 'things' ? <Things {...things} /> : <Wardrobe worn={outfit} onWear={onWear} />}
        </div>
      </div>
    </Dialog>
  )
}

function Things({ bag, onUse }: Pick<Props, 'bag' | 'onUse'>) {
  const [chosen, setChosen] = useState<ItemId>('banh-mi'), item = ITEMS.find(({ id }) => id === chosen)!, count = countOf(bag, chosen), counted = COUNTED.includes(chosen)
  const things = ITEMS.filter(({ id, pocket }) => (pocket !== 'found' || countOf(bag, id) > 0))
  return (
    <>
      <div className="overflow-y-auto p-3 sm:p-6">
        {POCKETS.filter(({ id }) => things.some(({ pocket }) => pocket === id)).map(({ id, name }) => (
          <section key={id} aria-label={name} className="rucksack-pocket">
            <h3 className="text-sm font-semibold">{name}</h3>
            <ul className="mt-1 flex flex-wrap gap-1 sm:gap-2">
              {things.filter(({ pocket }) => pocket === id).map((thing) => {
                const left = countOf(bag, thing.id)
                return (
                  <li key={thing.id}>
                    <button type="button" aria-pressed={thing.id === chosen} onClick={() => setChosen(thing.id)} onDoubleClick={() => { if (thing.use) onUse(thing.id) }} className="rucksack-thing relative flex w-[5.4rem] cursor-pointer flex-col items-center gap-1 rounded-lg p-1.5 sm:w-24">
                      <ItemPicture id={thing.id} className={`size-16 drop-shadow-[0_6px_5px_#0009] transition-[scale] sm:size-19 ${left ? '' : 'opacity-35 grayscale'}`} />
                      <span className="text-center text-xs/tight text-balance">{thing.name}</span>
                      {COUNTED.includes(thing.id) && <span className="absolute top-0 right-0.5 min-w-6 rounded-sm bg-paper px-1 text-center text-sm font-semibold text-ink tabular-nums shadow">{left}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      <aside className="rucksack-tag relative m-3 mt-0 flex gap-4 bg-paper p-4 text-ink sm:m-6 sm:mt-0 md:mt-10 md:mr-8 md:ml-0 md:flex-col md:self-start md:p-6 md:pt-12 sideways:mt-3 sideways:mr-4 sideways:max-h-[calc(100%-1.5rem)] sideways:gap-1 sideways:overflow-y-auto sideways:p-3 sideways:pt-10">
        <ItemPicture id={chosen} className="size-20 shrink-0 md:mx-auto md:size-40 sideways:hidden" />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="font-hand text-lg/[1.7] md:text-2xl/[1.8]">{item.name}</p>
          <p aria-live="polite" className="text-sm text-pretty md:mt-1 md:min-h-20 md:text-base sideways:min-h-0 sideways:text-sm">{count > 0 || !item.more ? item.note : item.more}</p>
          {counted && <p className="mt-1 text-sm tabular-nums opacity-75 max-md:hidden">{t('Còn {0}', count)}</p>}
          {item.use && <button type="button" disabled={count < 1} onClick={() => onUse(chosen)} className="mt-3 min-h-12 cursor-pointer rounded-md bg-seal px-6 font-semibold text-paper disabled:cursor-default disabled:bg-ink/25 md:mt-5 sideways:mt-2 sideways:min-h-11">{item.use}</button>}
        </div>
      </aside>
    </>
  )
}

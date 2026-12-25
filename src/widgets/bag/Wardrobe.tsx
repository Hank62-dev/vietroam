import { useState } from 'react'
import { OUTFITS, outfitOf, type OutfitId } from '@/entities/character'
import { t } from '@/shared/i18n'
import beach from './assets/beach.webp'
import highland from './assets/highland.webp'
import hue from './assets/hue.webp'
import mekong from './assets/mekong.webp'
import traveller from './assets/traveller.webp'

const PICTURES: Record<OutfitId, string> = { traveller, beach, highland, hue, mekong }

/** The clothes in the bag: the traveller stands there in each of them, and the label says what belongs to it. */
export function Wardrobe({ worn, onWear }: { worn: string; onWear: (id: OutfitId) => Promise<void> }) {
  const now = outfitOf(worn).id, [chosen, setChosen] = useState<OutfitId>(now), [changing, setChanging] = useState(false), [failed, setFailed] = useState(false), { name, region, pieces } = outfitOf(chosen), on = chosen === now
  const change = () => {
    setChanging(true)
    setFailed(false)
    onWear(chosen).catch(() => setFailed(true)).finally(() => setChanging(false))
  }
  return (
    <>
      <ul className="flex min-w-0 snap-x items-start gap-1 self-center overflow-x-auto p-3 sm:px-6 md:justify-between">
        {OUTFITS.map((outfit) => (
          <li key={outfit.id} className="shrink-0 snap-center md:shrink">
            <button type="button" aria-pressed={outfit.id === chosen} onClick={() => setChosen(outfit.id)} className="wardrobe-place flex w-40 cursor-pointer flex-col items-center px-0 pt-3 pb-2 md:w-full">
              <img src={PICTURES[outfit.id]} alt="" width={300} height={579} className="h-[min(46dvh,25rem)] w-auto object-contain" />
              <span className="mt-2 text-center text-sm/tight font-semibold text-balance">{outfit.name}</span>
              <span className="min-h-5 text-center text-xs/5 opacity-75">{outfit.id === now ? t('Đang mặc') : outfit.region}</span>
            </button>
          </li>
        ))}
      </ul>

      <aside className="rucksack-tag relative m-3 mt-0 flex flex-col bg-paper p-4 text-ink sm:m-6 sm:mt-0 md:mt-4 md:mr-8 md:ml-0 md:self-start md:p-6 md:pt-12">
        <p className="font-hand text-lg/[1.7] md:text-2xl/[1.8]">{name}</p>
        <p className="text-sm md:text-base">{region}</p>
        <ul className="mt-1 list-disc pl-5 text-sm md:mt-3 md:min-h-28 md:text-base">{pieces.map((piece) => <li key={piece}>{piece}</li>)}</ul>
        {failed && <p role="alert" className="mt-2 text-sm text-seal">{t('Chưa lấy được bộ này. Hãy kiểm tra mạng rồi thử lại.')}</p>}
        <button type="button" disabled={on || changing} onClick={change} className="mt-3 min-h-12 cursor-pointer rounded-md bg-seal px-6 font-semibold text-paper disabled:cursor-default disabled:bg-ink/25 md:mt-5">{changing ? t('Đang thay đồ…') : on ? t('Đang mặc bộ này') : t('Mặc bộ này')}</button>
      </aside>
    </>
  )
}

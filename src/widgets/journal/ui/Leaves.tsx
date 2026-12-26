import { useState, type ReactNode } from 'react'
import { t } from '@/shared/i18n'

interface Props<Item> {
  items: readonly Item[]
  /** How many fit on one page. */
  perPage: number
  className: string
  draw: (item: Item) => ReactNode
  onTurn: (back: boolean) => void
}

/** Things that go on for more than two pages: the open spread, and corners to turn over to the next. */
export function Leaves<Item extends { id: string }>({ items, perPage, className, draw, onTurn }: Props<Item>) {
  const [wanted, setSpread] = useState(0), spreads = Math.max(Math.ceil(items.length / (perPage * 2)), 1), spread = Math.min(wanted, spreads - 1)
  const turn = (step: number) => { setSpread(spread + step); onTurn(step < 0) }
  const corner = 'min-h-11 cursor-pointer rounded-md px-3 font-hand text-sm/[1.9] hover:bg-ink/8'
  return (
    <>
      <div className="notebook-spread items-start">
        {[0, 1].map((side) => {
          const from = (spread * 2 + side) * perPage, shown = items.slice(from, from + perPage)
          return <ul key={`${spread}-${side}`} className={className}>{shown.map((item) => <li key={item.id}>{draw(item)}</li>)}</ul>
        })}
      </div>
      {spreads > 1 && (
        <div className="mt-auto flex justify-between pt-4">
          <button type="button" onClick={() => turn(-1)} className={`${corner} ${spread === 0 ? 'invisible' : ''}`}>{t('Lật lại trang trước')}</button>
          <button type="button" onClick={() => turn(1)} className={`${corner} ${spread === spreads - 1 ? 'invisible' : ''}`}>{t('Lật sang trang sau')}</button>
        </div>
      )}
    </>
  )
}

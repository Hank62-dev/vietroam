import { useEffect, useRef, type ReactNode } from 'react'
import type { Food } from '@/entities/food'
import type { Landmark } from '@/entities/landmark'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dialog } from '@/shared/ui/dialog'
import { Drawing } from './Drawing'
import { Ingredients, OpenHours } from './Ingredients'
import { Timeline } from './Timeline'

const site = (source: string) => new URL(source).hostname.replace(/^www\./, '')

function Sources({ sources }: { sources: readonly string[] }) {
  if (sources.length === 0) return null
  return (
    <p className="text-sm opacity-80">
      {t('Nguồn:')}{' '}
      {sources.map((source, i) => {
        const before = sources.slice(0, i).filter((other) => site(other) === site(source)).length
        return <span key={source}>{i > 0 && ', '}<a href={source} target="_blank" rel="noreferrer" className="underline underline-offset-2">{site(source)}{before > 0 && ` (${before + 1})`}</a></span>
      })}
    </p>
  )
}

/** A page at the edge of the screen; what it is about stays in view beside it. The button never scrolls away. */
function Page({ title, picture, sources, action, onClose, children }: { title: string; picture?: ReactNode; sources: readonly string[]; action: string; onClose: () => void; children: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null)
  useShortcut('act', onClose)
  // The button gets the focus, but the page is read from its top.
  useEffect(() => { button.current?.focus({ preventScroll: true }); button.current?.closest('dialog')?.scrollTo(0, 0) }, [])
  return (
    <Dialog label={title} onClose={onClose} beside className="w-[min(27rem,calc(100vw-1.5rem))] rounded-md">
      <h2 className="px-6 pt-4 pb-3 font-hand text-2xl/[1.8] sm:px-7">{title}</h2>
      {picture}
      <div className="flex flex-col gap-4 py-4">
        {children}
        <div className="px-6 sm:px-7"><Sources sources={sources} /></div>
      </div>
      <div className="sticky bottom-0 border-t border-ink/15 bg-paper px-6 py-3 sm:px-7">
        <button ref={button} type="button" onClick={onClose} className="min-h-12 w-full cursor-pointer rounded-md bg-seal px-5 font-semibold text-paper hover:bg-seal/90 focus-visible:outline-ink">{action}</button>
      </div>
    </Dialog>
  )
}

/** The board next to a landmark. */
export function LandmarkCard({ landmark: { name, description, sources, figure, years }, onClose }: { landmark: Landmark; onClose: () => void }) {
  return (
    <Page title={name} picture={figure && <Drawing figure={figure} />} sources={sources} action={t('Đi tiếp')} onClose={onClose}>
      <p className="px-6 text-pretty sm:px-7">{description}</p>
      {years && <Timeline {...years} />}
    </Page>
  )
}

/** A dish that has just been served. */
export function DishCard({ dish: { name, description, sources, serving, parts, hours }, onClose }: { dish: Food; onClose: () => void }) {
  return (
    <Page title={name} picture={<Ingredients parts={parts} />} sources={sources} action={t('Ngon quá, đi tiếp')} onClose={onClose}>
      <p className="mx-6 border-l-3 border-seal pl-3 font-semibold text-pretty sm:mx-7">“{serving}”</p>
      <p className="px-6 text-pretty sm:px-7">{description}</p>
      {hours && <OpenHours hours={hours} />}
    </Page>
  )
}

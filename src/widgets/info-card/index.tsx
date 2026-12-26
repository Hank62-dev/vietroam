import { useEffect, useRef, type ReactNode } from 'react'
import type { Food } from '@/entities/food'
import type { Landmark } from '@/entities/landmark'
import { KeyCap } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dialog } from '@/shared/ui/dialog'
import { Icon } from '@/shared/ui/icons'
import { Drawing } from './Drawing'
import { Ingredients, OpenHours } from './Ingredients'
import { Timeline } from './Timeline'

const site = (source: string) => new URL(source).hostname.replace(/^www\./, '')

function Sources({ sources }: { sources: readonly string[] }) {
  if (sources.length === 0) return null
  return (
    <p className="px-5 text-xs opacity-75">
      {t('Nguồn:')}{' '}
      {sources.map((source, i) => {
        const before = sources.slice(0, i).filter((other) => site(other) === site(source)).length
        return <span key={source}>{i > 0 && ', '}<a href={source} target="_blank" rel="noreferrer" className="underline underline-offset-2">{site(source)}{before > 0 && ` (${before + 1})`}</a></span>
      })}
    </p>
  )
}

/** A page at the edge of the screen; what it is about stays in view beside it. Its title and the button never scroll away. */
function Page({ title, picture, sources, action, onClose, children }: { title: string; picture?: ReactNode; sources: readonly string[]; action: string; onClose: () => void; children: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null)
  useShortcut('act', onClose)
  // The button gets the focus, but the page is read from its top.
  useEffect(() => { button.current?.focus({ preventScroll: true }); button.current?.closest('dialog')?.scrollTo(0, 0) }, [])
  return (
    <Dialog label={title} onClose={onClose} beside className="w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl text-[0.9375rem]">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-paper py-1.5 pr-2.5 pl-5">
        <h2 className="flex-1 font-hand text-xl/[1.8]">{title}</h2>
        <button ref={button} type="button" aria-label={action} title={action} onClick={onClose} className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-ink pr-3 pl-2 text-paper hover:bg-ink/85 pointer-coarse:min-h-11 pointer-coarse:px-3 [&_svg]:size-4.5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[2.2] [&_svg]:[stroke-linecap:round]">
          <KeyCap action="act" className="grid size-6 place-items-center border-transparent bg-paper px-0! font-bold text-ink" /><Icon name="close" />
        </button>
      </header>
      {picture}
      <div className="flex flex-col gap-3 py-3.5">
        {children}
        <Sources sources={sources} />
      </div>
    </Dialog>
  )
}

/** The board next to a landmark. */
export function LandmarkCard({ landmark: { name, description, sources, figure, years }, onClose }: { landmark: Landmark; onClose: () => void }) {
  return (
    <Page title={name} picture={figure && <Drawing figure={figure} />} sources={sources} action={t('Đi tiếp')} onClose={onClose}>
      <p className="px-5 text-pretty">{description}</p>
      {years && <Timeline {...years} />}
    </Page>
  )
}

/** A dish that has just been served. */
export function DishCard({ dish: { name, description, sources, serving, parts, hours }, onClose }: { dish: Food; onClose: () => void }) {
  return (
    <Page title={name} picture={<Ingredients parts={parts} />} sources={sources} action={t('Ngon quá, đi tiếp')} onClose={onClose}>
      <p className="mx-5 border-l-3 border-seal pl-3 font-semibold text-pretty">“{serving}”</p>
      <p className="px-5 text-pretty">{description}</p>
      {hours && <OpenHours hours={hours} />}
    </Page>
  )
}

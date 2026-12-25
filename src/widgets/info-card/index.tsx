import type { ReactNode } from 'react'
import { t } from '@/shared/i18n'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dialog } from '@/shared/ui/dialog'

const site = (source: string) => new URL(source).hostname.replace(/^www\./, '')

interface Props {
  title: string
  text: string
  sources: readonly string[]
  /** Words of the person who hands something over. */
  quote?: ReactNode
  /** Label of the button that closes it. */
  action: string
  /** Leaves the game in view. */
  beside?: boolean
  onClose: () => void
}

/** A board next to a landmark, or a dish at a stall. */
export function InfoCard({ title, text, sources, quote, action, beside, onClose }: Props) {
  useShortcut('act', onClose)
  return (
    <Dialog label={title} onClose={onClose} beside={beside} className="w-[min(34rem,calc(100vw-2rem))] rounded-md p-6 sm:p-8">
      <h2 className="font-hand text-2xl/[1.8]">{title}</h2>
      {quote && <p className="mt-1 text-pretty">{quote}</p>}
      <p className="mt-2 text-pretty">{text}</p>
      {sources.length > 0 && (
        <p className="mt-4 text-sm">
          {t('Nguồn:')}{' '}
          {sources.map((source, i) => {
            const before = sources.slice(0, i).filter((other) => site(other) === site(source)).length
            return <span key={source}>{i > 0 && ', '}<a href={source} target="_blank" rel="noreferrer" className="underline underline-offset-2">{site(source)}{before > 0 && ` (${before + 1})`}</a></span>
          })}
        </p>
      )}
      <button type="button" onClick={onClose} className="mt-6 min-h-11 cursor-pointer rounded-md bg-ink px-5 font-semibold text-paper">{action}</button>
    </Dialog>
  )
}

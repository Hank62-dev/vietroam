import type { Landmark } from '@/entities/landmark'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dialog } from '@/shared/ui/dialog'

/** What a board next to a landmark says. */
export function PlaceCard({ landmark, onClose }: { landmark: Landmark; onClose: () => void }) {
  useShortcut('KeyE', onClose)
  return (
    <Dialog label={landmark.name} onClose={onClose} className="w-[min(34rem,calc(100vw-2rem))] rounded-md p-6 sm:p-8">
      <h2 className="font-hand text-2xl/[1.8]">{landmark.name}</h2>
      <p className="mt-2 text-pretty">{landmark.description}</p>
      {landmark.sources.length > 0 && (
        <p className="mt-4 text-sm">
          Nguồn:{' '}
          {landmark.sources.map((source, i) => (
            <span key={source}>{i > 0 && ', '}<a href={source} target="_blank" rel="noreferrer" className="underline underline-offset-2">{new URL(source).hostname.replace(/^www\./, '')}</a></span>
          ))}
        </p>
      )}
      <button type="button" onClick={onClose} className="mt-6 min-h-11 cursor-pointer rounded-md bg-ink px-5 font-semibold text-paper">Đi tiếp</button>
    </Dialog>
  )
}

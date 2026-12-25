import { useShortcut } from '@/shared/lib/use-shortcut'
import type { Spot } from '@/shared/lib/world'
import { getOff, useRide } from '../model'

/** What a passenger needs to know: where the cabin goes, how long it takes, and when to step out. */
export function RidePanel({ platforms }: { platforms: readonly [Spot, Spot] }) {
  const { waitingAt, cabin, docked, next, seconds } = useRide()
  const out = docked === null ? null : platforms[docked]
  useShortcut('KeyE', () => { if (out) getOff(out) }, cabin !== null && out !== null)

  const shell = 'absolute inset-x-4 bottom-[14%] mx-auto w-fit rounded-md'
  if (cabin === null) return waitingAt === null ? null : <p role="status" className={`${shell} bg-ink/85 px-5 py-3`}>Cabin sắp tới, đợi một chút…</p>
  if (out) {
    return (
      <button type="button" onClick={() => getOff(out)} className={`${shell} flex min-h-12 animate-rise cursor-pointer items-center gap-3 bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white`}>
        <kbd className="rounded border border-ink/40 px-2 py-0.5 text-sm pointer-coarse:hidden">E</kbd>
        Xuống {out.name}
      </button>
    )
  }
  return <p className={`${shell} bg-ink/75 px-5 py-2 text-center tabular-nums`}>Đang tới {platforms[next].name}, còn {seconds} giây</p>
}

import type { ReactNode } from 'react'
import type { Action } from '@/shared/lib/bindings'
import { KeyCap } from './KeyCap'

/** A button inside the bar at the bottom, with the key that does the same. */
export const KeyButton = ({ action = 'act', onPress, children }: { action?: Action; onPress: () => void; children: ReactNode }) => (
  <button type="button" onClick={onPress} className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-full py-1 pr-4.5 pl-2 text-left font-semibold hover:bg-paper/15 pointer-coarse:min-h-11 pointer-coarse:bg-paper pointer-coarse:pl-4.5 pointer-coarse:text-ink">
    <KeyCap action={action} className="grid size-7 place-items-center border-transparent bg-paper px-0! text-sm font-bold text-ink" />
    {children}
  </button>
)

import { keyName, type Action } from '@/shared/lib/bindings'
import { useSettings } from './model'

/** The key that does something, as printed on the keyboard. Not shown on touch screens. */
export function KeyCap({ action, className = '' }: { action: Action; className?: string }) {
  const code = useSettings((state) => state.keys[action])
  return <kbd className={`rounded border border-current/40 px-1.5 text-xs pointer-coarse:hidden ${className}`}>{keyName(code)}</kbd>
}

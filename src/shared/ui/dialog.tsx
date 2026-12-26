import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  label: string
  className: string
  /** Stays at the edge of the screen and leaves the game in view, for things that can be watched. */
  beside?: boolean
  /** A slim bar at the bottom, for a choice that leaves the whole picture in view. */
  low?: boolean
  onClose: () => void
  children: ReactNode
}

/** The browser's own modal window: it keeps the focus inside and closes with Esc. */
export function Dialog({ label, className, beside = false, low = false, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (document.pointerLockElement) document.exitPointerLock()
    if (!element?.open) element?.showModal()
    element?.querySelector<HTMLElement>('[data-first]')?.focus()
    return () => element?.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onPointerDown={(event) => { if (event.target === dialog.current) onClose() }}
      className={`animate-rise ${low ? 'mx-auto mt-auto mb-5 bg-ink/85 text-paper shadow-lg backdrop:bg-transparent' : 'bg-paper text-ink shadow-2xl'} ${low ? '' : beside ? 'mx-auto mt-auto mb-4 max-h-[55dvh] overflow-y-auto backdrop:bg-transparent lg:my-auto lg:mr-8 lg:max-h-[90dvh] sideways:my-auto sideways:mr-3 sideways:max-h-[94dvh] sideways:max-w-[52vw]' : 'm-auto backdrop:bg-ink/65'} ${className}`}
    >
      {children}
    </dialog>
  )
}

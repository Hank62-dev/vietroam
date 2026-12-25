import { useEffect, useRef, type ReactNode } from 'react'

/** The browser's own modal window: it keeps the focus inside and closes with Esc. */
export function Dialog({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (document.pointerLockElement) document.exitPointerLock()
    if (!element?.open) element?.showModal()
    return () => element?.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onPointerDown={(event) => { if (event.target === dialog.current) onClose() }}
      className={`m-auto animate-rise bg-paper text-ink shadow-2xl backdrop:bg-ink/65 ${className}`}
    >
      {children}
    </dialog>
  )
}

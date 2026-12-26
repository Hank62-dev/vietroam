import type { ReactNode } from 'react'

/** The one thing that matters right now, as a slim bar at the bottom of the picture. `high` leaves room for something below it. */
export function Dock({ label, high = false, urgent = false, children }: { label?: string; high?: boolean; urgent?: boolean; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className={`absolute inset-x-3 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] animate-rise items-center rounded-full p-1 text-paper shadow-lg transition-colors pointer-coarse:bottom-[15%] ${high ? 'bottom-24' : 'bottom-5'} ${urgent ? 'bg-seal' : 'bg-ink/80'}`}
    >
      {children}
    </section>
  )
}

/** A few words in it. */
export const DockText = ({ status = false, children }: { status?: boolean; children: ReactNode }) => <p role={status ? 'status' : undefined} className="px-3.5 py-1.5 text-sm font-semibold text-pretty tabular-nums">{children}</p>

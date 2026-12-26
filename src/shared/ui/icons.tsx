import type { ReactNode } from 'react'

/** Line drawings for the plates and tabs of the menus, 24 units wide. */
const SHAPES = {
  play: <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />,
  map: <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20" />,
  settings: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.6v4.8M9 14.6v4.8" />,
  film: <path d="M4 5h16v14H4zM8 5v14M16 5v14M4 9.7h4M4 14.3h4M16 9.7h4M16 14.3h4" />,
  again: <path d="M5 12a7 7 0 1 0 2.4-5.3M5 4v4.5h4.5" />,
  back: <path d="M10 5 4 11l6 6M4 11h10a6 6 0 0 1 6 6v2" />,
  sound: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />,
  picture: <path d="M3.5 5h17v14h-17zM3.5 16l5-5 4 4 3-3 5 4.5M15.5 9.2h.01" />,
  eye: <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.3a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z" />,
  keys: <path d="M3 7h18v10H3zM7 10.5h.01M11 10.5h.01M15 10.5h.01M8 14h8" />,
  save: <path d="M5 4h11l3 3v13H5zM8.5 4v5h6V4M8 20v-6h8v6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof SHAPES
export const Icon = ({ name }: { name: IconName }) => <svg viewBox="0 0 24 24" aria-hidden="true">{SHAPES[name]}</svg>

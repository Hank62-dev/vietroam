import type { CSSProperties } from 'react'
import { playEffect } from '@/shared/lib/sound'

interface Props { label: string; value: number; shown: string; min: number; max: number; step?: number; onChange: (value: number) => void }

/** A ring on the camera: dragged sideways or turned with the arrow keys, it clicks from step to step. */
export function Wheel({ label, value, shown, min, max, step = 1, onChange }: Props) {
  return (
    <label className="wheel">
      <span>{label}</span>
      <span className="text-right font-semibold text-[#ffc24d] tabular-nums">{shown}</span>
      <span className="wheel-drum" style={{ '--turn': (value - min) / (max - min) } as CSSProperties}>
        <input type="range" min={min} max={max} step={step} value={value} aria-label={label} aria-valuetext={shown} onChange={(event) => { playEffect('dial'); onChange(Number(event.target.value)) }} />
      </span>
    </label>
  )
}

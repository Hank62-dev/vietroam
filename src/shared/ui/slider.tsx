import type { CSSProperties } from 'react'

interface Props { label: string; value: number; shown: string; min: number; max: number; step?: number; onChange: (value: number) => void }

export function Slider({ label, value, shown, min, max, step = 1, onChange }: Props) {
  return (
    <label className="slider grid items-center gap-x-3" style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}>
      <span className="font-semibold">{label}</span>
      <span className="text-right font-semibold text-[#ffd95c] tabular-nums">{shown}</span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={shown} onChange={(event) => onChange(Number(event.target.value))} className="w-full" />
    </label>
  )
}

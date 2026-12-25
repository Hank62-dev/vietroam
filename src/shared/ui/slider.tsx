interface Props { label: string; value: number; shown: string; min: number; max: number; step?: number; onChange: (value: number) => void }

export function Slider({ label, value, shown, min, max, step = 1, onChange }: Props) {
  return (
    <label className="slider grid items-center gap-x-3 text-sm">
      <span>{label}</span>
      <span className="text-right tabular-nums opacity-80">{shown}</span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={shown} onChange={(event) => onChange(Number(event.target.value))} className="h-8 w-full cursor-pointer accent-seal" />
    </label>
  )
}

import { useDebugStore } from './store'

const count = new Intl.NumberFormat('vi-VN')

/** Goes over the canvas and shows what DebugProbe measured. */
export function DebugPanel() {
  const reading = useDebugStore((state) => state.reading)
  if (!reading) return null
  const rows = [
    ['FPS', reading.fps],
    ['Khung chậm nhất', `${reading.worstMs} ms`],
    ['Draw call', reading.calls],
    ['Tam giác', count.format(reading.triangles)],
    ['Độ nét', reading.dpr.toFixed(2)],
    ['Vị trí', reading.place],
  ]
  return (
    <dl data-testid="debug-panel" className="pointer-events-none absolute right-4 bottom-4 grid grid-cols-[auto_auto] gap-x-4 rounded bg-ink/80 px-3 py-2 text-xs tabular-nums">
      {rows.map(([label, value]) => (
        <div key={label} className="contents"><dt>{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
      ))}
    </dl>
  )
}

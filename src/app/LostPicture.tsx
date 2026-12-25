import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { t } from '@/shared/i18n'
import { drawAgain } from '@/shared/lib/pace'

/** Tells when the browser takes the graphics card away, for example after a phone was asleep, and when it gives it back. */
export function ContextWatch({ onChange }: { onChange: (lost: boolean) => void }) {
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    const stop = new AbortController(), on = { signal: stop.signal }
    canvas.addEventListener('webglcontextlost', () => onChange(true), on)
    canvas.addEventListener('webglcontextrestored', () => { drawAgain(); onChange(false) }, on)
    return () => stop.abort()
  }, [canvas, onChange])
  return null
}

export function LostPicture() {
  return (
    <div role="alertdialog" aria-label={t('Hình 3D vừa bị dừng')} className="absolute inset-0 z-10 grid place-items-center bg-ink/85 p-6">
      <div className="max-w-md rounded-md bg-paper p-6 text-ink">
        <h2 className="text-xl font-semibold">{t('Hình 3D vừa bị dừng')}</h2>
        <p className="mt-2 text-pretty">{t('Trình duyệt đã lấy lại card đồ họa. Hành trình của bạn vẫn còn, tải lại trang là chơi tiếp được.')}</p>
        <button type="button" onClick={() => location.reload()} className="mt-4 min-h-11 cursor-pointer rounded-md bg-seal px-5 font-semibold text-paper">{t('Tải lại trang')}</button>
      </div>
    </div>
  )
}

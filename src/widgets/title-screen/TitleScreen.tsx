import { useState } from 'react'
import logo from './logo.webp'

interface Props {
  ready: boolean
  /** There is a journey to go on with. */
  started: boolean
  onStart: () => void
  onRestart: () => void
  onMap: () => void
  onSettings: () => void
}

export function TitleScreen({ ready, started, onStart, onRestart, onMap, onSettings }: Props) {
  const [asking, setAsking] = useState(false), quiet = 'min-h-12 cursor-pointer rounded-md px-3 sm:px-4 font-semibold text-shadow-md hover:bg-paper/15'
  return (
    <main className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-ink/75 via-ink/15 via-55% to-transparent p-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-12">
      <h1 className="max-sm:mx-auto">
        <img src={logo} alt="VietRoam: Dấu Chân Việt" width={860} height={881} className="h-auto w-[min(78vw,54svh,27rem)] drop-shadow-lg" />
      </h1>
      <p className="mt-4 max-w-md text-pretty text-shadow-md">
        {asking ? 'Các trang đã tô màu, địa danh, món ăn và con dấu trong sổ sẽ trở lại như lúc đầu. Ảnh trong album vẫn còn.' : 'Ông nội để lại một cuốn sổ ký họa còn dang dở. Đi dọc đất nước và tô màu lại từng trang.'}
      </p>
      <div className="pointer-events-auto mt-5 flex w-fit flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!ready}
          onClick={asking ? onRestart : onStart}
          className="min-h-12 w-fit cursor-pointer rounded-md border-2 border-paper bg-seal px-5 py-3 sm:px-7 font-semibold outline-2 outline-offset-0 outline-seal transition-transform hover:-rotate-1 active:scale-97 disabled:cursor-progress disabled:opacity-70 motion-reduce:transition-none"
        >
          {!ready ? 'Đang dựng vịnh…' : asking ? 'Bắt đầu lại' : started ? 'Tiếp tục hành trình' : 'Bắt đầu hành trình'}
        </button>
        {ready && !asking && <button type="button" onClick={onMap} className={quiet}>Bản đồ</button>}
        {ready && !asking && <button type="button" onClick={onSettings} className={quiet}>Cài đặt</button>}
        {ready && started && <button type="button" onClick={() => setAsking(!asking)} className={quiet}>{asking ? 'Thôi, giữ nguyên' : 'Bắt đầu lại từ đầu'}</button>}
      </div>
    </main>
  )
}

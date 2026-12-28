import { useEffect, useState } from 'react'
import { playerView } from '@/entities/player'
import { useSettings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { keyName, type Action } from '@/shared/lib/bindings'
import { controls } from '@/shared/lib/controls'

// The hints are for the first visit; coming back from the journal must not repeat them.
let learnt = 0
const LESSONS = 4
/** Seconds after which a hint goes away even if nobody does what it says. */
const PATIENCE = [30, 12, 12, 9]

const Cap = ({ children }: { children: string }) => <kbd className="mx-0.5 inline-grid min-w-6 place-items-center rounded bg-paper px-1.5 font-sans text-sm/6 font-bold text-ink">{children}</kbd>

/** One hint at a time, each as soon as the one before has been followed. */
export function Hint({ fresh }: { fresh: boolean }) {
  const [lesson, setLesson] = useState(() => (fresh ? (learnt = 0) : learnt)), keys = useSettings((state) => state.keys), name = (action: Action) => keyName(keys[action])
  useEffect(() => {
    if (lesson >= LESSONS) return
    const started = performance.now(), from = playerView.position.clone(), yaw = controls.yaw, next = () => { learnt = lesson + 1; setLesson(lesson + 1) }
    const timer = setInterval(() => {
      const spent = (performance.now() - started) / 1000, done = [playerView.position.distanceTo(from) > 3, Math.abs(controls.yaw - yaw) > 0.7, controls.held.has('run') && playerView.position.distanceTo(from) > 6, false][lesson]
      if ((done && spent > 1.5) || spent > PATIENCE[lesson]!) next()
    }, 250)
    return () => clearInterval(timer)
  }, [lesson])
  if (lesson >= LESSONS) return null
  const mouse = [
    <>{(['forward', 'left', 'back', 'right'] as const).map((action) => <Cap key={action}>{name(action)}</Cap>)} {t('để đi, theo dấu chân trên đất')}</>,
    <>{t('Bấm vào cảnh rồi rê chuột để nhìn quanh.')} <Cap>Esc</Cap> {t('thả chuột ra')}</>,
    <>{t('Giữ')} <Cap>{name('run')}</Cap> {t('để chạy')}, <Cap>{name('jump')}</Cap> {t('để nhảy')}</>,
    <><Cap>{name('map')}</Cap> {t('mở bản đồ nơi này, tìm đường tới bất cứ đâu')}</>,
  ], touch = [t('Kéo bên trái để đi, theo dấu chân trên đất.'), t('Kéo bên phải để nhìn quanh.'), t('Đẩy cần hết cỡ để chạy.'), t('Chạm vào bản đồ tròn để tìm đường tới bất cứ đâu.')]
  return (
    <p key={lesson} className="absolute inset-x-4 bottom-5 mx-auto w-fit max-w-[calc(100vw-2rem)] animate-rise rounded-full bg-ink/80 px-5 py-2 text-center text-[0.9375rem] font-semibold text-pretty pointer-coarse:portrait:bottom-32">
      <span className="pointer-coarse:hidden">{mouse[lesson]}</span><span className="hidden pointer-coarse:inline">{touch[lesson]}</span>
    </p>
  )
}

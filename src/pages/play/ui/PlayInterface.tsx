import { useEffect } from 'react'
import { useProgress } from '@/entities/progress'
import { openJournal, openPhotoMode, resumeWalk, useSession } from '@/entities/session'
import { InteractPrompt } from '@/features/interact'
import { TouchControls } from '@/features/move-player'
import { PhotoPanel } from '@/features/photo-mode'
import { useShortcut } from '@/shared/lib/use-shortcut'
import type { Spot } from '@/shared/lib/world'
import { Journal } from '@/widgets/journal'
import { PlaceCard } from '@/widgets/place-card'
import { PlayHud } from '@/widgets/play-hud'
import { nhaTrang } from '@/widgets/region-nha-trang'
import { act, endVisit, keepPlace, usePhotoNews } from '../model'

function PhotoNews() {
  const news = usePhotoNews((state) => state.news)
  if (!news) return null
  const { id, match, found } = news
  return (
    <p key={id} role="status" className={`absolute inset-x-4 bottom-4 mx-auto w-fit max-w-full animate-news rounded px-4 py-2 text-center font-semibold text-pretty ${match ? 'bg-seal' : 'bg-ink/85'}`}>
      {match ? 'Trùng khớp với góc vẽ của ông!' : found.length > 0 ? `Ghi vào sổ: ${found.join(', ')}` : 'Đã cất vào album'}
    </p>
  )
}

/** The part of the game that is ordinary web page, laid over the canvas. */
export default function PlayInterface({ debug, onLeave }: { debug: boolean; onLeave: () => void }) {
  const { mode, reading } = useSession(), hasJournal = useProgress((state) => state.save.hasJournal), done = useProgress((state) => state.save.completedSketchIds.length)
  const board = nhaTrang.landmarks.find(({ id }) => id === reading), walking = mode === 'walk'

  useEffect(keepPlace, [])
  useEffect(() => endVisit, [])
  useEffect(() => { if (mode === 'photo') usePhotoNews.setState({ news: null }) }, [mode])
  useShortcut('KeyP', () => (mode === 'photo' ? resumeWalk() : openPhotoMode()), walking || mode === 'photo')
  useShortcut('KeyJ', () => openJournal(), walking && hasJournal)

  const { position: [x, y, z] } = nhaTrang.journal
  const extra: Spot[] = debug ? [{ id: 'journal', name: 'Cuốn sổ', position: [x, y + 0.3, z + 2], yaw: 0 }, ...nhaTrang.sketches.map(({ id, title, stand, shot }) => ({ id, name: `Góc vẽ: ${title}`, position: stand, yaw: shot.yaw }))] : []
  return (
    <>
      {(walking || mode === 'photo') && <TouchControls jump={walking} />}
      {walking && (
        <>
          <PlayHud spots={nhaTrang.spots} extraSpots={extra} hasJournal={hasJournal} done={done} total={nhaTrang.sketches.length} onJournal={() => openJournal()} onPhoto={openPhotoMode} onLeave={onLeave} />
          <InteractPrompt onAct={act} />
        </>
      )}
      {mode === 'photo' && <PhotoPanel sketches={nhaTrang.sketches} message={<PhotoNews />} onClose={resumeWalk} />}
      {mode === 'journal' && <Journal place={nhaTrang.name} sketches={nhaTrang.sketches} landmarks={nhaTrang.landmarks} onClose={resumeWalk} />}
      {mode === 'reading' && board && <PlaceCard landmark={board} onClose={resumeWalk} />}
    </>
  )
}

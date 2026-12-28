import { useEffect, useState, type ReactNode } from 'react'
import type { Food } from '@/entities/food'
import type { Landmark } from '@/entities/landmark'
import { usePhotos } from '@/entities/photo'
import { useProgress } from '@/entities/progress'
import { useSession, type JournalTab } from '@/entities/session'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { playEffect } from '@/shared/lib/sound'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dialog } from '@/shared/ui/dialog'
import { AlbumPages } from './AlbumPages'
import { FoodPages } from './FoodPages'
import { LetterPages } from './LetterPages'
import { PlacePages } from './PlacePages'
import { SketchPages } from './SketchPages'

const TABS: { id: JournalTab; name: string }[] = [{ id: 'sketches', name: t('Ký họa') }, { id: 'places', name: t('Địa danh') }, { id: 'food', name: t('Món ngon') }, { id: 'album', name: t('Album') }, { id: 'letter', name: t('Thư ông') }, { id: 'map', name: t('Bản đồ') }]

interface Props { place: string; stamped: boolean; sketches: readonly Sketch[]; landmarks: readonly Landmark[]; foods: readonly Food[]; map: ReactNode; onClose: () => void }

export function Journal({ place, stamped, sketches, landmarks, foods, map, onClose }: Props) {
  const tab = useSession((state) => state.tab), revealing = useSession((state) => state.revealing)
  const saved = useProgress((state) => state.storable), kept = usePhotos((state) => state.storable)
  const [leaf, setLeaf] = useState({ turns: 0, back: false })
  const turn = (back: boolean) => { setLeaf(({ turns }) => ({ turns: turns + 1, back })); playEffect('page') }
  const open = (id: JournalTab) => {
    if (id !== tab) turn(TABS.findIndex((one) => one.id === id) < TABS.findIndex((one) => one.id === tab))
    useSession.setState({ tab: id, revealing: null })
  }
  useShortcut('journal', onClose)
  useEffect(() => playEffect('page'), [])
  return (
    <Dialog label={t('Sổ Tay Di Sản')} onClose={onClose} className="notebook h-dvh max-h-none w-screen max-w-none md:h-[min(48rem,98dvh)] md:w-[min(80rem,98vw)]">
      <div className="notebook-cover flex h-full flex-col md:flex-row-reverse">
        <nav className="notebook-tabs" aria-label={t('Các phần của sổ')}>
          {TABS.map(({ id, name }) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => open(id)} className="notebook-tab">{name}</button>)}
        </nav>
        <div className="notebook-paper flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-4 px-5 pt-3 md:px-[4.5%] md:pt-5">
            <h2 className="font-hand text-lg/[1.9] text-seal md:text-xl/[1.9]">{place}</h2>
            <button type="button" onClick={onClose} className="min-h-11 shrink-0 cursor-pointer rounded-md px-3 font-semibold hover:bg-ink/8">{t('Gấp sổ')}</button>
          </header>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 pt-3 pb-6 md:px-[4.5%]">
            {tab === 'sketches' && <SketchPages key={revealing} place={place} stamped={stamped} sketches={sketches} revealing={revealing} />}
            {tab === 'places' && <PlacePages landmarks={landmarks} onTurn={turn} />}
            {tab === 'food' && <FoodPages foods={foods} onTurn={turn} />}
            {tab === 'map' && map}
            {tab === 'letter' && <LetterPages fresh={revealing !== null} />}
            {tab === 'album' && <AlbumPages landmarks={landmarks} onTurn={turn} />}
          </div>
          {!(saved && kept) && <p role="alert" className="bg-seal px-5 py-2 text-paper sm:px-8">{t('Trình duyệt không cho lưu dữ liệu, nên ảnh và tiến trình sẽ mất khi bạn đóng trang. Hãy tải những tấm ảnh muốn giữ về máy.')}</p>}
          {leaf.turns > 0 && <div key={leaf.turns} aria-hidden data-back={leaf.back || undefined} className="notebook-leaf" />}
        </div>
      </div>
    </Dialog>
  )
}

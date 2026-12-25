import { useEffect, type ReactNode } from 'react'
import type { Food } from '@/entities/food'
import type { Landmark } from '@/entities/landmark'
import { usePhotos } from '@/entities/photo'
import { useProgress } from '@/entities/progress'
import { useSession, type JournalTab } from '@/entities/session'
import type { Sketch } from '@/entities/sketch'
import { playEffect } from '@/shared/lib/sound'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dialog } from '@/shared/ui/dialog'
import { AlbumPages } from './AlbumPages'
import { FoodPages } from './FoodPages'
import { PlacePages } from './PlacePages'
import { SketchPages } from './SketchPages'

const TABS: { id: JournalTab; name: string }[] = [{ id: 'sketches', name: 'Ký họa' }, { id: 'places', name: 'Địa danh' }, { id: 'food', name: 'Món ngon' }, { id: 'album', name: 'Album' }, { id: 'map', name: 'Bản đồ' }]

interface Props { place: string; sketches: readonly Sketch[]; landmarks: readonly Landmark[]; foods: readonly Food[]; map: ReactNode; onClose: () => void }

export function Journal({ place, sketches, landmarks, foods, map, onClose }: Props) {
  const tab = useSession((state) => state.tab), revealing = useSession((state) => state.revealing)
  const saved = useProgress((state) => state.storable), kept = usePhotos((state) => state.storable)
  useShortcut('journal', onClose)
  useEffect(() => playEffect('page'), [tab])
  return (
    <Dialog label="Sổ Tay Di Sản" onClose={onClose} className="h-dvh max-h-none sm:h-[min(46rem,100dvh)] w-[min(70rem,100vw)] max-w-none sm:rounded-md">
      <div className="flex h-full flex-col">
        <header className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-ink/20 px-5 pt-3 sm:px-8">
          <h2 className="pb-1 font-hand text-xl/[1.9]">{place}</h2>
          <nav className="order-last flex w-full justify-between overflow-x-auto sm:order-none sm:w-auto" aria-label="Các phần của sổ">
            {TABS.map(({ id, name }) => (
              <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => useSession.setState({ tab: id, revealing: null })} className="min-h-11 shrink-0 cursor-pointer border-b-3 border-transparent px-1.5 text-[0.88rem] font-semibold opacity-70 sm:px-3 sm:text-base aria-[current]:border-seal aria-[current]:opacity-100">
                {name}
              </button>
            ))}
          </nav>
          <button type="button" onClick={onClose} className="ml-auto min-h-11 cursor-pointer rounded-md px-3 font-semibold hover:bg-ink/8">Gấp sổ</button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
          {tab === 'sketches' && <SketchPages key={revealing} sketches={sketches} revealing={revealing} />}
          {tab === 'places' && <PlacePages landmarks={landmarks} />}
          {tab === 'food' && <FoodPages foods={foods} />}
          {tab === 'map' && map}
          {tab === 'album' && <AlbumPages landmarks={landmarks} />}
        </div>
        {!(saved && kept) && <p role="alert" className="bg-seal px-5 py-2 text-paper sm:px-8">Trình duyệt không cho lưu dữ liệu, nên ảnh và tiến trình sẽ mất khi bạn đóng trang. Hãy tải những tấm ảnh muốn giữ về máy.</p>}
      </div>
    </Dialog>
  )
}

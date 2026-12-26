import type { Landmark } from '@/entities/landmark'
import { usePhotos, type Photo } from '@/entities/photo'
import { useProgress } from '@/entities/progress'
import { t } from '@/shared/i18n'
import { useObjectUrl } from '@/shared/lib/use-object-url'
import { Leaves } from './Leaves'

function Place({ landmark, photo }: { landmark: Landmark; photo: Photo | undefined }) {
  const url = useObjectUrl(photo?.thumbnail)
  return (
    <article className="flow-root">
      {url && <div className="notebook-print float-left mt-1 mr-5 mb-2 w-36 sm:w-40"><img src={url} alt="" className="aspect-3/2 w-full object-cover" /></div>}
      <h3 className="font-hand text-lg/[1.9]">{landmark.name}</h3>
      <p className="text-pretty">{landmark.description}</p>
    </article>
  )
}

export function PlacePages({ landmarks, onTurn }: { landmarks: readonly Landmark[]; onTurn: (back: boolean) => void }) {
  const discovered = useProgress((state) => state.save.discoveredLandmarkIds), photos = usePhotos((state) => state.photos)
  const found = landmarks.filter(({ id }) => discovered.includes(id)), missing = landmarks.length - found.length
  return (
    <>
      {missing > 0 && <p className="notebook-line mb-5">{found.length === 0 ? t('Trang này đợi một dấu chân. Chụp ảnh một địa danh, nó sẽ tự kể chuyện mình vào sổ.') : t('Còn {0} nơi chưa kể chuyện mình vào sổ.', missing)}</p>}
      <Leaves items={found} perPage={2} className="flex flex-col gap-7" onTurn={onTurn} draw={(landmark) => <Place landmark={landmark} photo={photos.find(({ landmarkIds }) => landmarkIds.includes(landmark.id))} />} />
    </>
  )
}

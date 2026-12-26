import type { Landmark } from '@/entities/landmark'
import { usePhotos, type Photo } from '@/entities/photo'
import { useProgress } from '@/entities/progress'
import { t } from '@/shared/i18n'
import { useObjectUrl } from '@/shared/lib/use-object-url'

function Place({ landmark, photo }: { landmark: Landmark; photo: Photo | undefined }) {
  const url = useObjectUrl(photo?.thumbnail)
  return (
    <li className="grid gap-x-5 gap-y-2 border-b border-ink/15 pb-5 sm:grid-cols-[11rem_1fr]">
      <div className="aspect-3/2 w-full max-w-44 bg-ink/8">{url && <img src={url} alt="" className="size-full object-cover" />}</div>
      <div>
        <h3 className="text-lg font-semibold">{landmark.name}</h3>
        <p className="max-w-prose text-pretty">{landmark.description}</p>
      </div>
    </li>
  )
}

export function PlacePages({ landmarks }: { landmarks: readonly Landmark[] }) {
  const discovered = useProgress((state) => state.save.discoveredLandmarkIds), photos = usePhotos((state) => state.photos)
  const found = landmarks.filter(({ id }) => discovered.includes(id)), missing = landmarks.length - found.length
  return (
    <div className="flex flex-col gap-5">
      {missing > 0 && <p>{found.length === 0 ? t('Trang này đợi một dấu chân. Chụp ảnh một địa danh, nó sẽ tự kể chuyện mình vào sổ.') : t('Còn {0} nơi chưa kể chuyện mình vào sổ.', missing)}</p>}
      <ul className="flex flex-col gap-5">
        {found.map((landmark) => <Place key={landmark.id} landmark={landmark} photo={photos.find(({ landmarkIds }) => landmarkIds.includes(landmark.id))} />)}
      </ul>
    </div>
  )
}

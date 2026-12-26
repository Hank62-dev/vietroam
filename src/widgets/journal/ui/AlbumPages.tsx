import { useState } from 'react'
import { removePhoto, usePhotos, type Photo } from '@/entities/photo'
import type { Landmark } from '@/entities/landmark'
import { language, t } from '@/shared/i18n'
import { useObjectUrl } from '@/shared/lib/use-object-url'

function Thumbnail({ photo, onOpen }: { photo: Photo; onOpen: () => void }) {
  const url = useObjectUrl(photo.thumbnail)
  return (
    <button type="button" onClick={onOpen} aria-label={t('Xem ảnh chụp lúc {0}', new Date(photo.takenAt).toLocaleString(language()))} className="aspect-3/2 cursor-pointer bg-white p-1.5 shadow-md transition-transform hover:-rotate-1 motion-reduce:transition-none">
      {url && <img src={url} alt="" className="size-full object-cover" />}
    </button>
  )
}

function Single({ photo, landmarks, onBack }: { photo: Photo; landmarks: readonly Landmark[]; onBack: () => void }) {
  const url = useObjectUrl(photo.image), [asking, setAsking] = useState(false)
  const names = landmarks.filter(({ id }) => photo.landmarkIds.includes(id)).map(({ name }) => name), stamp = new Date(photo.takenAt)
  const button = 'min-h-11 cursor-pointer rounded-md px-4 font-semibold'
  return (
    <div className="flex flex-col gap-4">
      <div className="aspect-3/2 max-h-[60vh] w-fit max-w-full bg-white p-2 shadow-md">{url && <img src={url} alt={names.join(', ') || t('Ảnh đã chụp')} className="size-full object-contain" />}</div>
      <p>{names.length > 0 && <b>{names.join(', ')}. </b>}{stamp.toLocaleString(language())}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onBack} className={`${button} border border-ink/30`}>{t('Về album')}</button>
        <a href={url} download={`vietroam-${stamp.toISOString().slice(0, 19).replace(/\D/g, '')}.jpg`} className={`${button} grid place-items-center bg-ink text-paper`}>{t('Tải ảnh về')}</a>
        {asking
          ? <button type="button" onClick={() => { void removePhoto(photo.id); onBack() }} className={`${button} bg-seal text-paper`}>{t('Xóa hẳn ảnh này?')}</button>
          : <button type="button" onClick={() => setAsking(true)} className={button}>{t('Xóa ảnh')}</button>}
      </div>
    </div>
  )
}

export function AlbumPages({ landmarks }: { landmarks: readonly Landmark[] }) {
  const photos = usePhotos((state) => state.photos), [openId, setOpenId] = useState<string | null>(null)
  const open = photos.find(({ id }) => id === openId)
  if (open) return <Single photo={open} landmarks={landmarks} onBack={() => setOpenId(null)} />
  if (photos.length === 0) return <p>{t('Album còn trống như bờ cát sớm. Giơ máy ảnh lên, giữ lại khoảnh khắc đầu tiên đi.')}</p>
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo) => <Thumbnail key={photo.id} photo={photo} onOpen={() => setOpenId(photo.id)} />)}
    </div>
  )
}

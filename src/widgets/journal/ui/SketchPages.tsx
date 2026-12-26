import { useState } from 'react'
import { usePhotos, type Photo } from '@/entities/photo'
import { useProgress } from '@/entities/progress'
import { useSketchArt, type Sketch } from '@/entities/sketch'
import { language, t } from '@/shared/i18n'
import { useObjectUrl } from '@/shared/lib/use-object-url'
import { ColourReveal } from './ColourReveal'

function OwnPhoto({ photo }: { photo: Photo }) {
  const url = useObjectUrl(photo.thumbnail)
  if (!url) return null
  return (
    <figure className="w-44 rotate-2 bg-white p-2 pb-1 shadow-md">
      <img src={url} alt={t('Ảnh bạn chụp ở góc này')} className="aspect-3/2 w-full object-cover" />
      <figcaption className="pt-1 text-center text-xs">{new Date(photo.takenAt).toLocaleDateString(language())}</figcaption>
    </figure>
  )
}

export function SketchPages({ sketches, revealing }: { sketches: readonly Sketch[]; revealing: string | null }) {
  const completed = useProgress((state) => state.save.completedSketchIds), art = useSketchArt(), photos = usePhotos((state) => state.photos)
  const [openId, setOpenId] = useState(revealing ?? sketches.find(({ id }) => !completed.includes(id))?.id ?? sketches[0]?.id)
  const [painting, setPainting] = useState(revealing)
  const sketch = sketches.find(({ id }) => id === openId)
  if (!sketch) return null

  const pictures = art[sketch.id], done = completed.includes(sketch.id), wet = painting === sketch.id, photo = photos.find(({ sketchId }) => sketchId === sketch.id)
  return (
    <div className="grid gap-6 md:grid-cols-[3fr_2fr] md:gap-10">
      <div className="flex flex-col gap-4">
        <div className="aspect-3/2 w-full bg-ink/8 shadow-md">
          {pictures?.pencil && pictures.colour && (wet
            ? <ColourReveal pencil={pictures.pencil} colour={pictures.colour} alt={sketch.title} onDone={() => setPainting(null)} />
            : <img data-testid={done ? 'coloured' : 'pencil'} src={done ? pictures.colour : pictures.pencil} alt={sketch.title} className="size-full object-cover" />)}
        </div>
        <div className="flex gap-2" role="group" aria-label={t('Các trang ký họa')}>
          {sketches.map(({ id, title }) => {
            const page = art[id], src = completed.includes(id) && painting !== id ? page?.colour : page?.pencil
            return (
              <button key={id} type="button" aria-label={title} aria-pressed={id === openId} onClick={() => setOpenId(id)} className="aspect-3/2 w-24 cursor-pointer overflow-hidden border-2 border-transparent bg-ink/8 aria-pressed:border-seal">
                {src && <img src={src} alt="" className="size-full object-cover" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="font-hand text-2xl/[1.8] sm:text-3xl/[1.7]">{sketch.title}</h3>
        <p className="font-hand text-lg/[2] text-pretty">{sketch.note}</p>
        {!done && <p className="border-l-3 border-seal pl-3 text-pretty"><b>{t('Tìm góc này:')}</b> {sketch.place}. {t('Đứng đúng chỗ ông từng ngồi, giơ máy ảnh lên, chụp cho khớp với nét chì.')}</p>}
        {done && !wet && (
          <div className="flex animate-rise flex-col gap-4">
            <div>
              <p className="text-sm font-semibold text-seal">{t('Mặt sau trang giấy')}</p>
              <p className="font-hand text-lg/[2] text-pretty">{sketch.back}</p>
            </div>
            {photo && <OwnPhoto photo={photo} />}
          </div>
        )}
      </div>
    </div>
  )
}

import { create } from 'zustand'
import { db } from '@/shared/lib/db'

export interface Photo {
  id: string
  takenAt: number
  destinationId: string
  landmarkIds: string[]
  /** The sketch this picture completed. */
  sketchId: string | null
  image: Blob
  thumbnail: Blob
}

/** Newest first. */
export const usePhotos = create<{ photos: Photo[]; storable: boolean }>(() => ({ photos: [], storable: true }))

export async function loadPhotos() {
  try {
    const photos = (await db.photos.toArray()) as Photo[]
    usePhotos.setState({ photos: photos.sort((a, b) => b.takenAt - a.takenAt) })
  } catch {
    usePhotos.setState({ storable: false })
  }
}

export async function addPhoto(photo: Photo) {
  usePhotos.setState(({ photos }) => ({ photos: [photo, ...photos] }))
  try {
    await db.photos.put(photo)
    usePhotos.setState({ storable: true })
    // Without this the browser may throw the pictures away when the disk fills up.
    await navigator.storage?.persist?.()
  } catch {
    usePhotos.setState({ storable: false })
  }
}

export async function removePhoto(id: string) {
  usePhotos.setState(({ photos }) => ({ photos: photos.filter((photo) => photo.id !== id) }))
  await db.photos.delete(id).catch(() => {})
}

// Journal photos: picked with the system file chooser (camera or gallery, so the app
// needs no camera/storage permission), downscaled to JPEG, and stored as Blobs in IndexedDB.
import { useEffect, useState } from 'react'
import { getPhoto } from '../database/db'
import { nowISO, uid } from '../lib/util'
import type { PhotoRecord } from '../types/models'

const MAX_SIDE = 1280
const cache = new Map<string, string>()

export async function makePhoto(file: File): Promise<PhotoRecord> {
  if (!file.type.startsWith('image/')) throw new Error('Pilih berkas gambar.')
  const bmp = await createImageBitmap(file).catch(() => null)
  if (!bmp) throw new Error('Gambar tidak dapat dibuka.')
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close?.()
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.82))
  if (!blob) throw new Error('Gambar gagal diproses.')
  const rec = { id: uid(), blob, type: 'image/jpeg', createdAt: nowISO() }
  cache.set(rec.id, URL.createObjectURL(blob))
  return rec
}

export function forgetPhoto(id: string) {
  const u = cache.get(id)
  if (u) URL.revokeObjectURL(u)
  cache.delete(id)
}

export function usePhotoURL(id: string): string {
  const [url, setUrl] = useState(() => cache.get(id) ?? '')
  useEffect(() => {
    let live = true
    if (cache.has(id)) {
      setUrl(cache.get(id)!)
      return
    }
    getPhoto(id).then((rec) => {
      if (!rec || !live) return
      const u = URL.createObjectURL(rec.blob)
      cache.set(id, u)
      setUrl(u)
    })
    return () => {
      live = false
    }
  }, [id])
  return url
}

import { ImageOff } from 'lucide-react'
import { usePhotoURL } from '../../services/photos'
import { cx } from '../../lib/util'

export function Photo({ id, className, onClick }: { id: string; className?: string; onClick?: () => void }) {
  const url = usePhotoURL(id)
  const cls = cx('overflow-hidden rounded-2xl bg-surface-2', className)
  const inner = url ? <img src={url} alt="Foto jurnal" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center text-muted"><ImageOff size={20} /></span>
  return onClick ? <button type="button" className={cls} onClick={onClick} aria-label="Lihat foto">{inner}</button> : <div className={cls}>{inner}</div>
}

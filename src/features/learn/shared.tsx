import { Bookmark, BookmarkCheck } from 'lucide-react'
import { IconButton } from '../../components/ui'
import { toast } from '../../services/toast'
import { toggleFavorite, useData } from '../../services/store'

export function useProgress(key: string) {
  return useData((d) => d.progress.find((p) => p.id === key))
}

export function FavButton({ k, title }: { k: string; title: string }) {
  const p = useProgress(k)
  const fav = !!p?.favorite
  return (
    <IconButton
      label={fav ? `Hapus ${title} dari favorit` : `Simpan ${title} ke favorit`}
      aria-pressed={fav}
      onClick={async () => {
        await toggleFavorite(k)
        toast(fav ? 'Dihapus dari favorit' : 'Disimpan ke favorit')
      }}
    >
      {fav ? <BookmarkCheck size={22} className="text-accent" /> : <Bookmark size={22} />}
    </IconButton>
  )
}

import { Bookmark, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Card, Empty, Page } from '../../components/ui'
import { articleById } from '../../data/articles'
import { lessonById } from '../../data/guide'
import { problemById } from '../../data/problems'
import { speciesById } from '../../data/species'
import { useData } from '../../services/store'

export function resolveContent(key: string): { title: string; sub: string; to: string } | null {
  const [kind, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
  if (kind === 'materi') {
    const l = lessonById(id)
    return l ? { title: l.title, sub: `Panduan · Tahap ${l.stage}`, to: `/belajar/materi/${id}` } : null
  }
  if (kind === 'jamur') {
    const s = speciesById(id)
    return s ? { title: s.name, sub: 'Ensiklopedia', to: `/belajar/jamur/${id}` } : null
  }
  if (kind === 'masalah') {
    const p = problemById(id)
    return p ? { title: p.title, sub: 'Masalah & kontaminasi', to: `/belajar/masalah/${id}` } : null
  }
  if (kind === 'artikel') {
    const a = articleById(id)
    return a ? { title: a.title, sub: a.kind === 'bisnis' ? 'Edukasi bisnis' : 'Tips & pengetahuan', to: `/belajar/artikel/${id}` } : null
  }
  return null
}

export default function FavoritesScreen() {
  const nav = useNavigate()
  const progress = useData((d) => d.progress)
  const items = progress.filter((p) => p.favorite).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((p) => ({ key: p.id, c: resolveContent(p.id) })).filter((x) => x.c)
  return (
    <Page title="Favorit Saya" back>
      {items.length ? (
        <Card className="p-0">
          <div className="divide-y divide-line/70">
            {items.map(({ key, c }) => (
              <button key={key} type="button" onClick={() => nav(c!.to)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left">
                <Bookmark size={18} className="shrink-0 text-accent" />
                <span className="min-w-0 flex-1"><span className="block font-medium">{c!.title}</span><span className="block text-xs text-muted">{c!.sub}</span></span>
                <ChevronRight size={18} className="text-muted" />
              </button>
            ))}
          </div>
        </Card>
      ) : (
        <Empty icon={<Bookmark size={32} />} title="Belum ada favorit" text="Ketuk ikon penanda di materi, jamur, masalah, atau artikel untuk menyimpannya di sini." />
      )}
    </Page>
  )
}

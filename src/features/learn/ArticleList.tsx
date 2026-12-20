import { CheckCircle2, Calculator, ChevronRight, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Illustration } from '../../components/art'
import { SearchBox } from '../../components/common'
import { Card, Chip, Empty, Page } from '../../components/ui'
import { BUSINESS, TIPS } from '../../data/articles'
import { readMinutes } from '../../data/guide'
import { useData } from '../../services/store'

export default function ArticleList() {
  const nav = useNavigate()
  const bisnis = useLocation().pathname.endsWith('/bisnis')
  const all = bisnis ? BUSINESS : TIPS
  const progress = useData((d) => d.progress)
  const state = new Map(progress.map((p) => [p.id, p]))
  const cats = [...new Set(all.map((a) => a.category))]
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [filter, setFilter] = useState<'' | 'fav' | 'unread'>('')
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return all.filter((a) => {
      const p = state.get(`artikel:${a.id}`)
      return (!s || [a.title, a.summary, a.body].some((t) => t.toLowerCase().includes(s))) && (!cat || a.category === cat) && (filter !== 'fav' || p?.favorite) && (filter !== 'unread' || !p?.read)
    })
  }, [all, q, cat, filter, state])
  return (
    <Page title={bisnis ? 'Pusat Edukasi Bisnis' : 'Tips & Pengetahuan'} subtitle={bisnis ? 'Dari usaha rumahan sampai pengembangan' : 'Bacaan singkat untuk sehari-hari'} back>
      {bisnis && (
        <Card className="mb-4 flex items-center gap-3" onClick={() => nav('/belajar/simulasi')}>
          <div className="w-20 shrink-0 overflow-hidden rounded-2xl"><Illustration kind="uang" label="" /></div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Simulasi usaha sederhana</p>
            <p className="text-xs text-muted">Contoh angka 1.000 baglog yang bisa Anda ubah sendiri. Simulasi, bukan jaminan.</p>
          </div>
          <Calculator className="text-accent" size={20} />
        </Card>
      )}
      <SearchBox value={q} onChange={setQ} placeholder="Cari bacaan" />
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        <Chip active={filter === 'fav'} onClick={() => setFilter(filter === 'fav' ? '' : 'fav')}><Star size={14} /> Favorit</Chip>
        <Chip active={filter === 'unread'} onClick={() => setFilter(filter === 'unread' ? '' : 'unread')}>Belum dibaca</Chip>
        <Chip active={!cat} onClick={() => setCat('')}>Semua</Chip>
        {cats.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
      </div>
      <Card className="mt-4 p-0">
        <div className="divide-y divide-line/70">
          {list.map((a) => {
            const p = state.get(`artikel:${a.id}`)
            return (
              <button key={a.id} type="button" onClick={() => nav(`/belajar/artikel/${a.id}`)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium leading-snug">{a.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted">{a.category} · {readMinutes([a.body])} menit · {a.summary}</span>
                </span>
                {p?.favorite && <Star size={14} className="shrink-0 fill-current text-brown" />}
                {p?.read ? <CheckCircle2 size={18} className="shrink-0 text-good" aria-label="Sudah dibaca" /> : <ChevronRight size={18} className="shrink-0 text-muted" />}
              </button>
            )
          })}
        </div>
      </Card>
      {!list.length && <Empty title="Tidak ada bacaan" text="Ubah pencarian atau filter." />}
    </Page>
  )
}

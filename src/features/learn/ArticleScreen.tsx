import { ChevronRight, Clock } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Illustration } from '../../components/art'
import { RichText } from '../../components/common'
import { Card, Page, Section } from '../../components/ui'
import { articleById, BUSINESS, TIPS } from '../../data/articles'
import { readMinutes } from '../../data/guide'
import { markRead } from '../../services/store'
import { FavButton } from './shared'

export default function ArticleScreen() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const a = articleById(id)
  useEffect(() => {
    if (!a) return
    const t = setTimeout(() => markRead(`artikel:${a.id}`), 1500)
    return () => clearTimeout(t)
  }, [a])
  if (!a) return <Navigate to="/belajar" replace />
  const list = a.kind === 'bisnis' ? BUSINESS : TIPS
  const next = list[list.indexOf(a) + 1]
  return (
    <Page title={a.title} subtitle={a.kind === 'bisnis' ? 'Edukasi bisnis' : 'Tips & pengetahuan'} back actions={<FavButton k={`artikel:${a.id}`} title={a.title} />}>
      {a.kind === 'bisnis' && <div className="mb-4 overflow-hidden rounded-3xl"><Illustration kind={a.category === 'Pemasaran' ? 'pasar' : a.category === 'Produk' ? 'kemasan' : a.category === 'Keuangan' ? 'uang' : 'kumbung'} label="" /></div>}
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">{a.category}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold leading-tight">{a.title}</h2>
      <p className="mt-1 flex items-center gap-1 text-xs text-muted"><Clock size={12} /> {readMinutes([a.body])} menit baca</p>
      <p className="mt-3 text-muted">{a.summary}</p>
      <div className="mt-2"><RichText body={a.body} /></div>
      {next && (
        <Section title="Baca berikutnya" className="mt-8">
          <Card className="flex items-center gap-3" onClick={() => nav(`/belajar/artikel/${next.id}`, { replace: true })}>
            <span className="min-w-0 flex-1"><span className="block font-medium">{next.title}</span><span className="block truncate text-xs text-muted">{next.summary}</span></span>
            <ChevronRight className="text-muted" />
          </Card>
        </Section>
      )}
    </Page>
  )
}

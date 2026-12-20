import { Eye, HelpCircle, Scissors, Search, ShieldAlert, ShieldCheck, Wrench } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { ProblemIllustration } from '../../components/art'
import { BulletList } from '../../components/common'
import { Button, Card, Notice, Page, Section } from '../../components/ui'
import { problemById, SAFETY_NOTE } from '../../data/problems'
import { markRead } from '../../services/store'
import { FavButton } from './shared'

function Block({ icon, title, items, tone, numbered }: { icon: React.ReactNode; title: string; items: string[]; tone?: 'accent' | 'danger' | 'brown'; numbered?: boolean }) {
  return (
    <Section title={title}>
      <Card>
        <div className="mb-2 text-accent">{icon}</div>
        <BulletList items={items} tone={tone} numbered={numbered} />
      </Card>
    </Section>
  )
}

export default function ProblemDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const p = problemById(id)
  useEffect(() => {
    if (p) markRead(`masalah:${p.id}`)
  }, [p])
  if (!p) return <Navigate to="/belajar/masalah" replace />
  return (
    <Page title={p.title} subtitle={p.phase} back actions={<FavButton k={`masalah:${p.id}`} title={p.title} />}>
      <div className="mb-4 overflow-hidden rounded-3xl"><ProblemIllustration kind={p.art} /></div>
      <h2 className="font-display text-2xl font-semibold leading-tight">{p.title}</h2>
      <p className="mt-2 text-muted">{p.summary}</p>
      <div className="mt-6">
        <Block icon={<Eye size={20} />} title="Gejala yang terlihat" items={p.symptoms} />
        <Block icon={<HelpCircle size={20} />} title="Kemungkinan penyebab" items={p.causes} tone="brown" />
        <Block icon={<Search size={20} />} title="Cara pemeriksaan" items={p.check} numbered />
        <Block icon={<Wrench size={20} />} title="Langkah penanganan" items={p.handling} numbered />
        <Block icon={<ShieldCheck size={20} />} title="Pencegahan" items={p.prevention} />
        <Section title="Kapan baglog dipisahkan atau tidak dipakai lagi">
          <Notice tone="danger" icon={<Scissors size={18} />}>{p.separate}</Notice>
        </Section>
      </div>
      <Notice tone="warn" icon={<ShieldAlert size={18} />} className="mb-4">{SAFETY_NOTE}</Notice>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => nav('/budidaya/batch')}>Catat kondisi di batch</Button>
        <Button onClick={() => nav('/budidaya/jurnal/baru')}>Tulis di jurnal</Button>
      </div>
    </Page>
  )
}

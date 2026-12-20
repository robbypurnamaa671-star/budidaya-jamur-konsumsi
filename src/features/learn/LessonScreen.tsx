import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Clock, Lightbulb, ListChecks, Wrench } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Illustration } from '../../components/art'
import { BulletList, Inline } from '../../components/common'
import { Button, Card, Page, Section } from '../../components/ui'
import { LESSONS, lessonById, lessonMinutes, STAGES } from '../../data/guide'
import { markRead } from '../../services/store'
import { toast } from '../../services/toast'
import { FavButton, useProgress } from './shared'

export default function LessonScreen() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const l = lessonById(id)
  const p = useProgress(`materi:${id}`)
  if (!l) return <Navigate to="/belajar/panduan" replace />
  const idx = LESSONS.indexOf(l)
  const prev = LESSONS[idx - 1]
  const next = LESSONS[idx + 1]
  const stage = STAGES.find((s) => s.n === l.stage)!
  const finish = async () => {
    await markRead(`materi:${l.id}`)
    if (next) nav(`/belajar/materi/${next.id}`, { replace: true })
    else {
      toast('Selamat! Semua materi panduan selesai.')
      nav('/belajar/panduan', { replace: true })
    }
  }
  return (
    <Page title={l.title} subtitle={`Tahap ${l.stage} · ${stage.title}`} back actions={<FavButton k={`materi:${l.id}`} title={l.title} />}>
      <div className="mb-4 overflow-hidden rounded-3xl">
        <Illustration kind={l.illus} label={`Ilustrasi ${l.title}`} />
      </div>
      <div className="mb-3 flex items-center gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><Clock size={14} /> {lessonMinutes(l)} menit baca</span>
        {p?.read && <span className="inline-flex items-center gap-1 text-good"><CheckCircle2 size={14} /> Sudah dibaca</span>}
      </div>
      <h2 className="mb-2 font-display text-2xl font-semibold leading-tight">{l.title}</h2>
      <p className="prose-text mb-6"><Inline text={l.intro} /></p>

      <Section title="Langkah-langkah">
        <Card><BulletList items={l.steps} numbered /></Card>
      </Section>
      <Section title="Peralatan yang diperlukan">
        <Card>
          <div className="flex flex-wrap gap-2">
            {l.tools.map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-sm"><Wrench size={13} className="text-brown" />{t}</span>
            ))}
          </div>
        </Card>
      </Section>
      <Section title="Kesalahan umum">
        <Card className="border-danger/20"><div className="mb-2 flex items-center gap-2 text-danger"><AlertTriangle size={18} /><span className="text-sm font-semibold">Hindari</span></div><BulletList items={l.mistakes} tone="danger" /></Card>
      </Section>
      <Section title="Tips praktis">
        <Card className="hero-soft"><div className="mb-2 flex items-center gap-2 text-brown-ink"><Lightbulb size={18} /><span className="text-sm font-semibold">Tips</span></div><BulletList items={l.tips} tone="brown" /></Card>
      </Section>
      <Section title="Ringkasan pembelajaran">
        <Card className="border-accent/30 bg-accent-soft/50"><div className="flex gap-3"><ListChecks className="mt-0.5 shrink-0 text-accent" size={20} /><p className="leading-relaxed">{l.summary}</p></div></Card>
      </Section>

      <Button variant="primary" size="lg" className="w-full" onClick={finish} icon={<CheckCircle2 size={20} />}>
        {next ? 'Selesai & lanjut ke materi berikutnya' : 'Selesai'}
      </Button>
      <div className="mt-3 flex gap-2">
        {prev && <Button className="flex-1" onClick={() => nav(`/belajar/materi/${prev.id}`, { replace: true })} icon={<ChevronLeft size={18} />}>Sebelumnya</Button>}
        {next && <Button className="flex-1" onClick={() => nav(`/belajar/materi/${next.id}`, { replace: true })}>Lewati <ChevronRight size={18} /></Button>}
      </div>
    </Page>
  )
}

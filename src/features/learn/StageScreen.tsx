import { CheckCircle2, Circle, Clock } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Illustration } from '../../components/art'
import { Card, Page } from '../../components/ui'
import { lessonMinutes, lessonsOf, STAGES } from '../../data/guide'
import { useData } from '../../services/store'

export default function StageScreen() {
  const { stage } = useParams()
  const nav = useNavigate()
  const progress = useData((d) => d.progress)
  const s = STAGES.find((x) => String(x.n) === stage)
  if (!s) return <Navigate to="/belajar/panduan" replace />
  const read = new Set(progress.filter((p) => p.read).map((p) => p.id))
  const ls = lessonsOf(s.n)
  return (
    <Page title={`Tahap ${s.n}: ${s.title}`} back>
      <div className="mb-4 overflow-hidden rounded-3xl">
        <Illustration kind={s.illus} label={`Ilustrasi ${s.title}`} />
      </div>
      <p className="mb-4 text-muted">{s.desc}</p>
      <Card className="p-0">
        <div className="divide-y divide-line/70">
          {ls.map((l, i) => {
            const done = read.has(`materi:${l.id}`)
            return (
              <button key={l.id} type="button" onClick={() => nav(`/belajar/materi/${l.id}`)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                {done ? <CheckCircle2 className="shrink-0 text-good" size={22} /> : <Circle className="shrink-0 text-line" size={22} />}
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{i + 1}. {l.title}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-muted"><Clock size={12} /> {lessonMinutes(l)} menit baca</span>
                </span>
              </button>
            )
          })}
        </div>
      </Card>
    </Page>
  )
}

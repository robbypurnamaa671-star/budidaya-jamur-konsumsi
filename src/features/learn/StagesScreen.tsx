import { CheckCircle2, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Illustration } from '../../components/art'
import { Card, Page, ProgressBar } from '../../components/ui'
import { LESSONS, STAGES } from '../../data/guide'
import { useData } from '../../services/store'

export default function StagesScreen() {
  const nav = useNavigate()
  const progress = useData((d) => d.progress)
  const read = new Set(progress.filter((p) => p.read).map((p) => p.id))
  return (
    <Page title="Panduan Budidaya" subtitle="Belajar bertahap dari nol" back>
      <p className="mb-4 text-sm leading-relaxed text-muted">Ikuti tahap 1 sampai 6. Materi berfokus pada jamur tiram sebagai titik awal yang paling umum, dan menyebutkan bila jenis lain berbeda.</p>
      <div className="space-y-3">
        {STAGES.map((s) => {
          const ls = LESSONS.filter((l) => l.stage === s.n)
          const d = ls.filter((l) => read.has(`materi:${l.id}`)).length
          const complete = d === ls.length
          return (
            <Card key={s.n} className="flex items-center gap-4" onClick={() => nav(`/belajar/panduan/${s.n}`)}>
              <div className="w-20 shrink-0 overflow-hidden rounded-2xl">
                <Illustration kind={s.illus} label="" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[0.7rem] font-semibold text-accent">TAHAP {s.n}</p>
                <p className="font-semibold leading-tight">{s.title}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{s.desc}</p>
                <div className="mt-2 flex items-center gap-2">
                  <ProgressBar pct={(d / ls.length) * 100} tone={complete ? 'good' : 'accent'} />
                  <span className="shrink-0 text-xs text-muted">{d}/{ls.length}</span>
                </div>
              </div>
              {complete ? <CheckCircle2 className="shrink-0 text-good" /> : <ChevronRight className="shrink-0 text-muted" />}
            </Card>
          )
        })}
      </div>
    </Page>
  )
}

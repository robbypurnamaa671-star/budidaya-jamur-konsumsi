import { ShieldAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ProblemIllustration } from '../../components/art'
import { SearchBox } from '../../components/common'
import { Badge, Chip, Empty, Notice, Page } from '../../components/ui'
import { PROBLEMS, SAFETY_NOTE } from '../../data/problems'

const SEV = { ringan: { label: 'Ringan', tone: 'good' as const }, sedang: { label: 'Perlu perhatian', tone: 'warn' as const }, serius: { label: 'Serius', tone: 'danger' as const } }

export default function ProblemList() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [phase, setPhase] = useState('')
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return PROBLEMS.filter((p) => (!s || [p.title, p.summary, ...p.symptoms, ...p.causes].some((t) => t.toLowerCase().includes(s))) && (!phase || p.phase === phase || p.phase === 'Semua tahap'))
  }, [q, phase])
  return (
    <Page title="Masalah & Kontaminasi" subtitle="Kenali gejala, cari penyebab, tangani dengan aman" back>
      <Notice tone="warn" icon={<ShieldAlert size={18} />} className="mb-4">{SAFETY_NOTE}</Notice>
      <SearchBox value={q} onChange={setQ} placeholder="Cari gejala, mis. hijau, bau, kering" />
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {['', 'Inkubasi', 'Produksi'].map((p) => <Chip key={p || 'all'} active={phase === p} onClick={() => setPhase(p)}>{p || 'Semua tahap'}</Chip>)}
      </div>
      <div className="mt-4 space-y-3">
        {list.map((p) => (
          <button key={p.id} type="button" onClick={() => nav(`/belajar/masalah/${p.id}`)} className="card-shadow flex w-full items-center gap-3 rounded-3xl border border-line/70 bg-surface p-3 text-left active:scale-[0.99]">
            <div className="w-20 shrink-0 overflow-hidden rounded-2xl"><ProblemIllustration kind={p.art} /></div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">{p.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted">{p.summary}</p>
              <div className="mt-1.5 flex gap-1"><Badge tone={SEV[p.severity].tone}>{SEV[p.severity].label}</Badge><Badge>{p.phase}</Badge></div>
            </div>
          </button>
        ))}
      </div>
      {!list.length && <Empty title="Tidak ditemukan" text="Coba kata lain atau hapus filter." />}
    </Page>
  )
}

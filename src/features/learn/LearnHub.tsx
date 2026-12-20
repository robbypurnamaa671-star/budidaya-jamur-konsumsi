import { BookMarked, BookOpen, Briefcase, ChevronRight, FlaskConical, Languages, Lightbulb, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Illustration, MushroomArt } from '../../components/art'
import { SearchBox } from '../../components/common'
import { Card, Page, ProgressBar, Section } from '../../components/ui'
import { ALL_ARTICLES } from '../../data/articles'
import { GLOSSARY } from '../../data/glossary'
import { LESSONS, STAGES } from '../../data/guide'
import { PROBLEMS } from '../../data/problems'
import { SPECIES } from '../../data/species'
import { useData } from '../../services/store'

interface Hit {
  key: string
  title: string
  sub: string
  to: string
}

export function useLearnSearch(q: string): Hit[] {
  return useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const has = (...t: string[]) => t.some((x) => x.toLowerCase().includes(s))
    const out: Hit[] = []
    for (const l of LESSONS) if (has(l.title, l.intro, ...l.steps)) out.push({ key: 'm' + l.id, title: l.title, sub: `Panduan · Tahap ${l.stage}`, to: `/belajar/materi/${l.id}` })
    for (const sp of SPECIES) if (has(sp.name, sp.scientific, sp.aka, sp.summary)) out.push({ key: 's' + sp.id, title: sp.name, sub: `Ensiklopedia · ${sp.scientific}`, to: `/belajar/jamur/${sp.id}` })
    for (const p of PROBLEMS) if (has(p.title, p.summary, ...p.symptoms)) out.push({ key: 'p' + p.id, title: p.title, sub: 'Masalah & kontaminasi', to: `/belajar/masalah/${p.id}` })
    for (const a of ALL_ARTICLES) if (has(a.title, a.summary, a.body)) out.push({ key: 'a' + a.id, title: a.title, sub: a.kind === 'bisnis' ? 'Edukasi bisnis' : 'Tips & pengetahuan', to: `/belajar/artikel/${a.id}` })
    for (const g of GLOSSARY) if (has(g.term, g.short)) out.push({ key: 'g' + g.id, title: g.term, sub: 'Glosarium', to: `/belajar/glosarium#${g.id}` })
    return out.slice(0, 40)
  }, [q])
}

export default function LearnHub() {
  const nav = useNavigate()
  const progress = useData((d) => d.progress)
  const [q, setQ] = useState('')
  const hits = useLearnSearch(q)
  const read = new Set(progress.filter((p) => p.read).map((p) => p.id))
  const done = LESSONS.filter((l) => read.has(`materi:${l.id}`)).length
  const pct = Math.round((done / LESSONS.length) * 100)
  const nextLesson = LESSONS.find((l) => !read.has(`materi:${l.id}`))
  const favCount = progress.filter((p) => p.favorite).length

  const sections = [
    { to: '/belajar/jamur', icon: <BookOpen size={20} />, title: 'Ensiklopedia Jamur', sub: `${SPECIES.length} jenis jamur, parameter tumbuh, dan tips` },
    { to: '/belajar/masalah', icon: <FlaskConical size={20} />, title: 'Masalah & Kontaminasi', sub: `${PROBLEMS.length} masalah umum, gejala, dan penanganan` },
    { to: '/belajar/bisnis', icon: <Briefcase size={20} />, title: 'Pusat Edukasi Bisnis', sub: 'Modal, harga jual, pemasaran, dan simulasi usaha' },
    { to: '/belajar/tips', icon: <Lightbulb size={20} />, title: 'Tips & Pengetahuan', sub: 'Bacaan singkat yang mudah dipahami' },
    { to: '/belajar/glosarium', icon: <Languages size={20} />, title: 'Glosarium Istilah', sub: 'Miselium, inokulasi, sterilisasi, dan lainnya' },
    { to: '/belajar/favorit', icon: <BookMarked size={20} />, title: 'Favorit Saya', sub: favCount ? `${favCount} bacaan tersimpan` : 'Simpan bacaan untuk dibuka lagi' },
  ]

  return (
    <Page title="Belajar" subtitle="Semua materi tersedia tanpa internet">
      <div className="mb-5">
        <SearchBox value={q} onChange={setQ} placeholder="Cari materi, jamur, atau masalah" />
      </div>
      {q.trim().length >= 2 ? (
        <Section title={`${hits.length} hasil`}>
          {hits.length ? (
            <Card className="p-0">
              <div className="divide-y divide-line/70">
                {hits.map((h) => (
                  <button key={h.key} type="button" onClick={() => nav(h.to)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                    <Search size={16} className="shrink-0 text-muted" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{h.title}</span>
                      <span className="block truncate text-xs text-muted">{h.sub}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          ) : (
            <p className="py-6 text-center text-sm text-muted">Tidak ditemukan. Coba kata lain, misalnya “kelembapan” atau “hijau”.</p>
          )}
        </Section>
      ) : (
        <>
          <Card className="mb-6 overflow-hidden p-0" onClick={() => nav('/belajar/panduan')}>
            <div className="flex gap-4 p-4">
              <div className="w-28 shrink-0 overflow-hidden rounded-2xl">
                <Illustration kind="produksi" label="" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">Panduan Budidaya Lengkap</p>
                <p className="mt-1 font-display text-lg font-semibold leading-snug">6 tahap dari persiapan sampai panen</p>
                <ProgressBar pct={pct} className="mt-3" />
                <p className="mt-1.5 text-xs text-muted">{done} dari {LESSONS.length} materi selesai</p>
              </div>
            </div>
            {nextLesson && (
              <div className="flex items-center gap-2 border-t border-line/70 bg-accent-soft/50 px-4 py-3 text-sm">
                <span className="min-w-0 flex-1 truncate">
                  <span className="text-muted">Lanjutkan: </span>
                  <b className="font-semibold">{nextLesson.title}</b>
                </span>
                <ChevronRight size={18} className="text-accent" />
              </div>
            )}
          </Card>

          <Section title="Tahapan">
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
              {STAGES.map((s) => {
                const ls = LESSONS.filter((l) => l.stage === s.n)
                const d = ls.filter((l) => read.has(`materi:${l.id}`)).length
                return (
                  <button key={s.n} type="button" onClick={() => nav(`/belajar/panduan/${s.n}`)} className="card-shadow w-36 shrink-0 overflow-hidden rounded-3xl border border-line/70 bg-surface text-left">
                    <Illustration kind={s.illus} label="" />
                    <div className="p-3">
                      <p className="text-[0.7rem] font-semibold text-accent">TAHAP {s.n}</p>
                      <p className="line-clamp-2 text-sm font-semibold leading-tight">{s.title}</p>
                      <p className="mt-1 text-xs text-muted">{d}/{ls.length} selesai</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </Section>

          <Section title="Pustaka">
            <Card className="p-0">
              <div className="divide-y divide-line/70">
                {sections.map((s) => (
                  <button key={s.to} type="button" onClick={() => nav(s.to)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">{s.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{s.title}</span>
                      <span className="block truncate text-xs text-muted">{s.sub}</span>
                    </span>
                    <ChevronRight size={18} className="text-muted" />
                  </button>
                ))}
              </div>
            </Card>
          </Section>

          <Section title="Jamur pilihan untuk pemula">
            <Card className="flex items-center gap-4" onClick={() => nav('/belajar/jamur/tiram-putih')}>
              <div className="w-24 shrink-0 overflow-hidden rounded-2xl">
                <MushroomArt kind="tiram" colors={['#F4EFE6', '#C9BCA4']} label="" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold">Jamur Tiram Putih</p>
                <p className="mt-0.5 text-sm text-muted">Pilihan paling umum untuk memulai usaha jamur di Indonesia.</p>
              </div>
            </Card>
          </Section>
        </>
      )}
    </Page>
  )
}

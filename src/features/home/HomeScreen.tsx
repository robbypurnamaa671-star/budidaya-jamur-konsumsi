import { BookOpen, Calculator, CalendarPlus, ChevronRight, ClipboardList, FlaskConical, Lightbulb, NotebookPen, Scale, Sprout, Thermometer, Wallet, Warehouse, Wheat } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { Illustration } from '../../components/art'
import { IconTile, Ring, StatusBar } from '../../components/common'
import { Button, Card, Section } from '../../components/ui'
import { dailyTip } from '../../data/articles'
import { speciesName } from '../../data/species'
import { sumMetrics } from '../../lib/batch'
import { fmtDate, greeting, monthKey, relDay, today } from '../../lib/date'
import { harvestTotals, summarize } from '../../lib/finance'
import { fmtNum, fmtPct, fmtRp, fmtRpShort, fmtWeight } from '../../lib/format'
import { activityFeed, ESTIMATE_LABEL, harvestEstimates } from '../../lib/insights'
import { sumCountsOf } from '../../lib/batch'
import { cx } from '../../lib/util'
import { useData, usePrefs } from '../../services/store'
import { ActivityRow } from '../schedule/ActivityRow'

export default function HomeScreen() {
  const d = useData()
  const { name } = usePrefs()
  const nav = useNavigate()
  const ref = today()
  const activeHouses = d.houses.filter((h) => !h.archived && h.condition !== 'tidak-aktif')
  const batches = d.batches.filter((b) => !b.archived)
  const metrics = useMemo(() => sumMetrics(batches), [batches])
  const counts = useMemo(() => sumCountsOf(batches), [batches])
  const harvest = useMemo(() => harvestTotals(d.harvests, ref), [d.harvests, ref])
  const month = monthKey(ref)
  const fin = useMemo(() => summarize(d.transactions, d.harvests, { from: `${month}-01`, to: `${month}-31` }), [d.transactions, d.harvests, month])
  const upcoming = useMemo(() => d.activities.filter((a) => !a.done).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 4), [d.activities])
  const estimates = useMemo(() => harvestEstimates(d, ref).slice(0, 3), [d, ref])
  const feed = useMemo(() => activityFeed(d, 5), [d])
  const empty = !d.houses.length && !d.batches.length

  const quick = [
    { icon: <Wheat size={20} />, label: 'Catat panen', to: '/panen/baru' },
    { icon: <Thermometer size={20} />, label: 'Catat kondisi', to: '/budidaya/kondisi/catat' },
    { icon: <CalendarPlus size={20} />, label: 'Tambah jadwal', to: '/budidaya/jadwal/baru' },
    { icon: <Wallet size={20} />, label: 'Keuangan', to: '/keuangan' },
    { icon: <Calculator size={20} />, label: 'Kalkulator', to: '/kalkulator' },
    { icon: <NotebookPen size={20} />, label: 'Jurnal', to: '/budidaya/jurnal' },
    { icon: <BookOpen size={20} />, label: 'Ensiklopedia', to: '/belajar/jamur' },
    { icon: <FlaskConical size={20} />, label: 'Masalah', to: '/belajar/masalah' },
  ]

  return (
    <div className="pt-safe mx-auto max-w-3xl px-4 pb-32">
      <header className="flex items-center justify-between pb-4 pt-5">
        <div className="min-w-0">
          <p className="text-sm text-muted">{fmtDate(ref, { weekday: true })}</p>
          <h1 className="truncate font-display text-[1.6rem] font-semibold leading-tight">
            {greeting()}
            {name ? `, ${name}` : ''}
          </h1>
        </div>
      </header>

      {empty ? (
        <Card className="hero mb-6 overflow-hidden border-0 p-0">
          <div className="p-5">
            <p className="text-sm font-medium text-white/80">Ringkasan Budidaya Saya</p>
            <h2 className="mt-1 font-display text-2xl font-semibold leading-snug">Mulai proyek budidaya pertama Anda</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/85">Tambahkan kumbung, lalu catat batch baglog. Beranda ini akan menampilkan perkembangan, jadwal, dan hasil panen Anda.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" className="border-0 bg-white text-accent-strong" icon={<Warehouse size={18} />} onClick={() => nav('/budidaya/kumbung/baru')}>
                Tambah kumbung
              </Button>
              <Button variant="ghost" className="text-white active:bg-white/10" icon={<BookOpen size={18} />} onClick={() => nav('/belajar/panduan')}>
                Pelajari dasar
              </Button>
            </div>
          </div>
          <div className="px-5 pb-5">
            <div className="overflow-hidden rounded-2xl opacity-95">
              <Illustration kind="kumbung" label="Ilustrasi kumbung jamur" />
            </div>
          </div>
        </Card>
      ) : (
        <Card className="hero mb-6 border-0 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-white/80">Ringkasan Budidaya Saya</p>
              <p className="mt-1 font-display text-3xl font-semibold">{fmtNum(metrics.active, 0)} <span className="text-base font-medium text-white/80">baglog aktif</span></p>
            </div>
            <Ring pct={metrics.successPct} size={68} color="#E8DCC8" track="rgba(255,255,255,.18)">
              <span className="text-xs font-bold leading-tight text-white">
                {metrics.total ? fmtPct(metrics.successPct, 0) : '—'}
                <span className="block text-[0.6rem] font-medium text-white/75">berhasil</span>
              </span>
            </Ring>
          </div>
          <div className="mt-4 rounded-2xl bg-white/10 p-3">
            <StatusBar counts={counts} total={metrics.total} legend={false} />
            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              {[
                { v: activeHouses.length, l: 'Kumbung aktif' },
                { v: fmtNum(metrics.productive, 0), l: 'Produktif' },
                { v: fmtNum(metrics.contaminated, 0), l: 'Kontaminasi' },
                { v: fmtNum(harvest.total / 1000, harvest.total >= 100_000 ? 0 : 1), l: 'Total panen (kg)' },
              ].map((s) => (
                <div key={s.l} className="min-w-0">
                  <div className="truncate text-base font-bold">{s.v}</div>
                  <div className="text-[0.65rem] leading-tight text-white/75">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => nav('/budidaya')} className="mt-3 flex items-center gap-1 text-sm font-semibold text-white/90">
            Kelola budidaya <ChevronRight size={16} />
          </button>
        </Card>
      )}

      <Section title="Akses cepat">
        <div className="grid grid-cols-4 gap-2">
          {quick.map((q) => (
            <button key={q.to} type="button" onClick={() => nav(q.to)} className="flex flex-col items-center gap-1.5 rounded-2xl py-2 text-center active:bg-surface-2">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">{q.icon}</span>
              <span className="text-[0.7rem] font-medium leading-tight">{q.label}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Jadwal terdekat" action={<button type="button" className="text-sm font-semibold text-accent" onClick={() => nav('/budidaya/jadwal')}>Semua</button>}>
        <Card className="p-0">
          {upcoming.length ? (
            <div className="divide-y divide-line/70">
              {upcoming.map((a) => <ActivityRow key={a.id} a={a} />)}
            </div>
          ) : (
            <button type="button" onClick={() => nav('/budidaya/jadwal/baru')} className="flex w-full items-center gap-3 p-4 text-left">
              <ClipboardList className="text-muted" />
              <span className="flex-1 text-sm text-muted">Belum ada jadwal perawatan. Ketuk untuk membuat jadwal.</span>
            </button>
          )}
        </Card>
      </Section>

      {estimates.length > 0 && (
        <Section title="Perkiraan panen & produksi">
          <Card className="border-dashed p-0">
            <div className="divide-y divide-line/70">
              {estimates.map((e) => (
                <button key={e.batch.id + e.kind} type="button" onClick={() => nav(`/budidaya/batch/${e.batch.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                  <Sprout size={20} className="shrink-0 text-brown" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{e.batch.code} · {speciesName(e.batch.speciesId)}</span>
                    <span className="block text-xs text-muted">{ESTIMATE_LABEL[e.kind]}: {fmtDate(e.from, { short: true, year: false })} – {fmtDate(e.to, { short: true, year: false })}</span>
                  </span>
                  <span className="text-xs font-medium text-brown-ink">{relDay(e.from)}</span>
                </button>
              ))}
            </div>
            <p className="border-t border-line/70 px-4 py-2 text-[0.7rem] text-muted">Perkiraan dari waktu tumbuh umum jenis jamur, bukan hasil panen nyata. Kondisi kumbung Anda bisa membuatnya lebih cepat atau lambat.</p>
          </Card>
        </Section>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3">
        <Card onClick={() => nav('/panen')}>
          <div className="flex items-center gap-1.5 text-xs text-muted"><Scale size={14} /> Panen bulan ini</div>
          <div className="mt-1 text-xl font-bold">{fmtWeight(harvest.month)}</div>
          <div className="text-xs text-muted">Minggu ini {fmtWeight(harvest.week)}</div>
        </Card>
        <Card onClick={() => nav('/keuangan')}>
          <div className="flex items-center gap-1.5 text-xs text-muted"><Wallet size={14} /> Keuangan bulan ini</div>
          <div className={cx('mt-1 truncate text-xl font-bold', fin.net < 0 && 'text-danger')}>{Math.abs(fin.net) >= 1e6 ? fmtRpShort(fin.net) : fmtRp(fin.net)}</div>
          <div className="text-xs text-muted">Masuk {fmtRpShort(fin.income)} · Keluar {fmtRpShort(fin.expense)}</div>
        </Card>
      </div>

      <Section title="Tips hari ini">
        <Card className="hero-soft flex gap-3">
          <Lightbulb className="mt-0.5 shrink-0 text-brown" size={22} />
          <div>
            <p className="leading-relaxed">{dailyTip(ref)}</p>
            <button type="button" onClick={() => nav('/belajar/tips')} className="mt-2 text-sm font-semibold text-accent">Baca tips lainnya</button>
          </div>
        </Card>
      </Section>

      <Section title="Aktivitas terbaru" action={feed.length ? <button type="button" className="text-sm font-semibold text-accent" onClick={() => nav('/profil/riwayat')}>Riwayat</button> : undefined}>
        {feed.length ? (
          <Card className="p-0">
            <div className="divide-y divide-line/70">
              {feed.map((f) => (
                <button key={f.kind + f.id} type="button" onClick={() => nav(f.to)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{f.title}</span>
                    {f.sub && <span className="block truncate text-xs text-muted">{f.sub}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-muted">{relDay(f.date)}</span>
                </button>
              ))}
            </div>
          </Card>
        ) : (
          <IconTile icon={<BookOpen size={20} />} label="Belum ada aktivitas" sub="Mulai dari panduan Tahap 1: Persiapan Awal." onClick={() => nav('/belajar/panduan/1')} />
        )}
      </Section>
    </div>
  )
}

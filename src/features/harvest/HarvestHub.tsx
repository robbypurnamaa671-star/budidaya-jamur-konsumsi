import { BarChart3, ChevronRight, Wallet, Wheat } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { BarChart } from '../../components/charts'
import { Fab } from '../../components/common'
import { Badge, Button, Card, Empty, Page, Section, Segmented, Stat } from '../../components/ui'
import { speciesName } from '../../data/species'
import { fmtDate, fmtMonth, monthKey, monthShort, relDay, today } from '../../lib/date'
import { harvestBuckets, harvestTotals, harvestValue, summarize } from '../../lib/finance'
import { fmtNum, fmtRp, fmtWeight } from '../../lib/format'
import { QUALITY } from '../../lib/labels'
import { cx } from '../../lib/util'
import { useData } from '../../services/store'

export default function HarvestHub() {
  const nav = useNavigate()
  const harvests = useData((d) => d.harvests)
  const txs = useData((d) => d.transactions)
  const [by, setBy] = useState<'day' | 'week' | 'month'>('week')
  const ref = today()
  const tot = useMemo(() => harvestTotals(harvests, ref), [harvests, ref])
  const buckets = useMemo(() => harvestBuckets(harvests, by, ref, by === 'day' ? 14 : by === 'week' ? 8 : 6), [harvests, by, ref])
  const m = monthKey(ref)
  const fin = useMemo(() => summarize(txs, harvests, { from: `${m}-01`, to: `${m}-31` }), [txs, harvests, m])
  const list = useMemo(() => [...harvests].sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt)), [harvests])
  const [limit, setLimit] = useState(20)
  const label = (k: string) => (by === 'month' ? monthShort(Number(k.slice(5, 7)) - 1) : `${Number(k.slice(8))}/${Number(k.slice(5, 7))}`)

  return (
    <Page title="Panen" subtitle="Hasil panen nyata, statistik, dan keuangan">
      <div className="mb-4 grid grid-cols-2 gap-2">
        <Stat label="Total panen" value={fmtWeight(tot.total)} sub={`${tot.count} kali panen`} icon={<Wheat size={14} />} />
        <Stat label="Bulan ini" value={fmtWeight(tot.month)} sub={`Minggu ini ${fmtWeight(tot.week)}`} />
        <Stat label="Hari ini" value={fmtWeight(tot.today)} />
        <Stat label="Rata-rata per panen" value={fmtWeight(tot.perHarvest)} sub={`± ${fmtWeight(tot.perDay)} per hari panen`} />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-2">
        <Card onClick={() => nav('/keuangan')} className="p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-muted"><Wallet size={14} /> Keuangan {fmtMonth(m).split(' ')[0]}</div>
          <div className={cx('mt-1 text-lg font-bold', fin.net < 0 && 'text-danger')}>{fmtRp(fin.net)}</div>
          <div className="flex items-center text-xs font-semibold text-accent">Buka keuangan <ChevronRight size={14} /></div>
        </Card>
        <Card onClick={() => nav('/panen/statistik')} className="p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-muted"><BarChart3 size={14} /> Produktivitas</div>
          <div className="mt-1 text-lg font-bold">Per batch & kumbung</div>
          <div className="flex items-center text-xs font-semibold text-accent">Lihat statistik <ChevronRight size={14} /></div>
        </Card>
      </div>

      <Section title="Grafik produksi">
        <Card className="px-2 py-3">
          <Segmented className="mx-2 mb-3" value={by} onChange={setBy} options={[{ value: 'day', label: 'Harian' }, { value: 'week', label: 'Mingguan' }, { value: 'month', label: 'Bulanan' }]} />
          <BarChart bars={buckets.map((b) => ({ label: label(b.key), values: [b.grams / 1000], tip: by === 'week' ? `Minggu ${fmtDate(b.key, { short: true, year: false })}` : by === 'month' ? fmtMonth(b.key) : fmtDate(b.key, { short: true }) }))} format={(v) => `${fmtNum(v, v < 10 ? 1 : 0)} kg`} label="Grafik hasil panen" emptyText="Belum ada panen pada periode ini" />
        </Card>
      </Section>

      <Section title="Riwayat panen">
        {list.length ? (
          <Card className="p-0">
            <div className="divide-y divide-line/70">
              {list.slice(0, limit).map((h) => (
                <button key={h.id} type="button" onClick={() => nav(`/panen/${h.id}/edit`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong"><Wheat size={18} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2"><span className="font-semibold">{fmtWeight(h.grams)}</span><Badge tone="sage">{QUALITY[h.quality].label}</Badge></span>
                    <span className="block truncate text-xs text-muted">{[speciesName(h.speciesId), h.houseName, h.batchCode, h.bags ? `${h.bags} baglog` : ''].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-xs text-muted">{relDay(h.date)}</span>
                    {h.pricePerKg > 0 && <span className="block text-sm font-medium">{fmtRp(harvestValue(h))}</span>}
                  </span>
                </button>
              ))}
            </div>
            {list.length > limit && <Button variant="ghost" className="w-full" onClick={() => setLimit(limit + 30)}>Tampilkan lebih banyak</Button>}
          </Card>
        ) : (
          <Empty icon={<Wheat size={36} />} title="Belum ada catatan panen" text="Setiap kali memanen, timbang dan catat di sini agar produktivitas dan keuntungan terpantau." action={<Button variant="primary" onClick={() => nav('/panen/baru')}>Catat panen pertama</Button>} />
        )}
      </Section>
      <Fab label="Panen" onClick={() => nav('/panen/baru')} />
    </Page>
  )
}

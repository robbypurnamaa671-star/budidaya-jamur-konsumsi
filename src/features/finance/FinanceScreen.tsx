import { ArrowDownCircle, ArrowUpCircle, Download, Info, Landmark } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { BarChart, ChartTable } from '../../components/charts'
import { KeyVal } from '../../components/common'
import { ActionSheet, Button, Card, Chip, Empty, Input, Page, ProgressBar, Section, Select } from '../../components/ui'
import { fileStamp, txCSV } from '../../database/backup'
import { addMonths, fmtMonth, monthKey, monthShort, relDay, today } from '../../lib/date'
import { summarize, type Filter } from '../../lib/finance'
import { fmtPct, fmtRp, fmtRpShort } from '../../lib/format'
import { categoryLabel, TX_TYPE } from '../../lib/labels'
import { cx } from '../../lib/util'
import { exportFile } from '../../services/share'
import { useData } from '../../services/store'
import { toast } from '../../services/toast'
import type { TxType } from '../../types/models'

type PeriodKey = 'month' | 'last' | '3m' | 'year' | 'all' | 'custom'

function periodRange(p: PeriodKey, custom: { from: string; to: string }): { from: string; to: string } {
  const t = today()
  const m = monthKey(t)
  if (p === 'month') return { from: `${m}-01`, to: `${m}-31` }
  if (p === 'last') {
    const l = addMonths(m, -1)
    return { from: `${l}-01`, to: `${l}-31` }
  }
  if (p === '3m') return { from: `${addMonths(m, -2)}-01`, to: t }
  if (p === 'year') return { from: `${t.slice(0, 4)}-01-01`, to: `${t.slice(0, 4)}-12-31` }
  if (p === 'custom') return custom
  return { from: '', to: '' }
}

export default function FinanceScreen() {
  const nav = useNavigate()
  const txs = useData((d) => d.transactions)
  const harvests = useData((d) => d.harvests)
  const houses = useData((d) => d.houses)
  const batches = useData((d) => d.batches)
  const [period, setPeriod] = useState<PeriodKey>('all')
  const [custom, setCustom] = useState({ from: `${monthKey(today())}-01`, to: today() })
  const [houseId, setHouseId] = useState('')
  const [batchId, setBatchId] = useState('')
  const [type, setType] = useState<TxType | ''>('')
  const [add, setAdd] = useState(false)
  const [csv, setCsv] = useState(false)
  const filter: Filter = { ...periodRange(period, custom), houseId, batchId }
  const s = useMemo(() => summarize(txs, harvests, filter), [txs, harvests, filter.from, filter.to, houseId, batchId]) // eslint-disable-line
  const list = useMemo(
    () => txs.filter((t) => (!filter.from || t.date >= filter.from) && (!filter.to || t.date <= filter.to) && (!houseId || t.houseId === houseId) && (!batchId || t.batchId === batchId) && (!type || t.type === type)).sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt)),
    [txs, filter.from, filter.to, houseId, batchId, type],
  )
  const months = useMemo(() => {
    const m = monthKey(today())
    return Array.from({ length: 6 }, (_, i) => addMonths(m, i - 5)).map((k) => {
      const r = summarize(txs, harvests, { from: `${k}-01`, to: `${k}-31`, houseId, batchId })
      return { k, income: r.income, expense: r.expense }
    })
  }, [txs, harvests, houseId, batchId])
  const [limit, setLimit] = useState(30)
  const doCsv = async (t: TxType | '') => {
    const rows = list.filter((x) => !t || x.type === t)
    if (!rows.length) return toast('Tidak ada transaksi untuk diekspor.', 'error')
    toast(await exportFile(`keuangan-${t || 'semua'}-${fileStamp()}.csv`, txCSV(rows), 'text/csv'))
  }

  return (
    <Page title="Keuangan Budidaya" subtitle="Modal, pengeluaran, pemasukan, dan keuntungan" back actions={<Button variant="ghost" size="sm" icon={<Download size={18} />} onClick={() => setCsv(true)}>CSV</Button>}>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {([['all', 'Semua'], ['month', 'Bulan ini'], ['last', 'Bulan lalu'], ['3m', '3 bulan'], ['year', 'Tahun ini'], ['custom', 'Pilih tanggal']] as const).map(([k, l]) => <Chip key={k} active={period === k} onClick={() => setPeriod(k)}>{l}</Chip>)}
      </div>
      {period === 'custom' && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Input type="date" aria-label="Dari tanggal" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
          <Input type="date" aria-label="Sampai tanggal" value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
        </div>
      )}
      {(houses.length > 0 || batches.length > 0) && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Select value={houseId} onChange={(v) => { setHouseId(v); setBatchId('') }} options={[{ value: '', label: 'Semua kumbung' }, ...houses.map((h) => ({ value: h.id, label: h.name }))]} />
          <Select value={batchId} onChange={setBatchId} options={[{ value: '', label: 'Semua batch' }, ...batches.filter((b) => !houseId || b.houseId === houseId).map((b) => ({ value: b.id, label: b.code }))]} />
        </div>
      )}

      <Card className={cx('hero mt-4 border-0')}>
        <p className="text-sm text-white/80">{s.net >= 0 ? 'Keuntungan bersih' : 'Kerugian'}</p>
        <p className="font-display text-3xl font-semibold">{fmtRp(Math.abs(s.net))}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div><p className="text-white/75">Pemasukan</p><p className="font-bold">{fmtRp(s.income)}</p></div>
          <div><p className="text-white/75">Pengeluaran</p><p className="font-bold">{fmtRp(s.expense)}</p></div>
        </div>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Card className="p-3.5"><p className="text-xs text-muted">Margin keuntungan</p><p className="mt-1 text-lg font-bold">{s.income ? fmtPct(s.marginPct) : '—'}</p></Card>
        <Card className="p-3.5"><p className="text-xs text-muted">Biaya per kg panen</p><p className="mt-1 text-lg font-bold">{s.harvestGrams ? fmtRp(s.costPerKg) : '—'}</p></Card>
        <Card className="col-span-2 p-3.5">
          <div className="flex items-center justify-between"><p className="text-xs text-muted">Total modal awal</p><p className="font-bold">{fmtRp(s.modal)}</p></div>
          {s.modal > 0 && (
            <>
              <ProgressBar pct={s.paybackPct} tone="good" className="mt-2" />
              <p className="mt-1 text-xs text-muted">{fmtPct(Math.min(100, s.paybackPct), 0)} modal awal sudah kembali dari keuntungan bersih periode ini.</p>
            </>
          )}
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Button size="sm" icon={<ArrowDownCircle size={16} />} onClick={() => nav('/keuangan/baru?jenis=pengeluaran')}>Keluar</Button>
        <Button size="sm" icon={<ArrowUpCircle size={16} />} onClick={() => nav('/keuangan/baru?jenis=pemasukan')}>Masuk</Button>
        <Button size="sm" icon={<Landmark size={16} />} onClick={() => nav('/keuangan/baru?jenis=modal')}>Modal</Button>
      </div>

      <Section title="Pemasukan & pengeluaran 6 bulan" className="mt-6">
        <Card className="px-2 py-3">
          <BarChart bars={months.map((m) => ({ label: monthShort(Number(m.k.slice(5)) - 1), tip: fmtMonth(m.k), values: [m.income, m.expense] }))} colors={['var(--series-in)', 'var(--series-out)']} names={['Pemasukan', 'Pengeluaran']} format={fmtRpShort} label="Grafik pemasukan dan pengeluaran per bulan" />
          <details className="px-2 pt-2">
            <summary className="cursor-pointer text-xs font-semibold text-accent">Lihat sebagai tabel</summary>
            <ChartTable className="mt-2" head={['Bulan', 'Masuk', 'Keluar', 'Bersih']} rows={months.map((m) => [fmtMonth(m.k), fmtRp(m.income), fmtRp(m.expense), fmtRp(m.income - m.expense)])} />
          </details>
        </Card>
      </Section>

      {s.byCategory.length > 0 && (
        <Section title="Per kategori">
          <Card className="py-1">
            <div className="divide-y divide-line/70">
              {s.byCategory.map((c) => <KeyVal key={c.type + c.category} k={<span><span className={cx('mr-2 inline-block h-2 w-2 rounded-full', c.type === 'pemasukan' ? 'bg-good' : c.type === 'modal' ? 'bg-brown' : 'bg-danger')} />{categoryLabel(c.type, c.category)}</span>} v={fmtRp(c.amount)} />)}
            </div>
          </Card>
        </Section>
      )}

      <Section title="Cara menghitung">
        <Card>
          <div className="flex gap-2 text-sm text-muted">
            <Info size={16} className="mt-0.5 shrink-0" />
            <ul className="space-y-1">
              <li>Keuntungan bersih = pemasukan − pengeluaran (produksi {fmtRp(s.productionCost)} + operasional {fmtRp(s.operationalCost)}).</li>
              <li>Modal awal dicatat terpisah dan tidak dikurangkan; persentase balik modal = keuntungan bersih ÷ modal awal.</li>
              <li>Biaya per kg = pengeluaran ÷ berat panen nyata ({(s.harvestGrams / 1000).toLocaleString('id-ID')} kg) pada filter yang sama.</li>
              <li>Margin = keuntungan bersih ÷ pemasukan.</li>
            </ul>
          </div>
        </Card>
      </Section>

      <Section title="Riwayat transaksi">
        <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4">
          <Chip active={!type} onClick={() => setType('')}>Semua</Chip>
          {(['pengeluaran', 'pemasukan', 'modal'] as TxType[]).map((t) => <Chip key={t} active={type === t} onClick={() => setType(t)}>{TX_TYPE[t].label}</Chip>)}
        </div>
        {list.length ? (
          <Card className="p-0">
            <div className="divide-y divide-line/70">
              {list.slice(0, limit).map((t) => (
                <button key={t.id} type="button" onClick={() => nav(`/keuangan/${t.id}/edit`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl', t.type === 'pemasukan' ? 'bg-good/12 text-good' : t.type === 'modal' ? 'bg-brown-soft text-brown-ink' : 'bg-danger/10 text-danger')}>
                    {t.type === 'pemasukan' ? <ArrowUpCircle size={18} /> : t.type === 'modal' ? <Landmark size={18} /> : <ArrowDownCircle size={18} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{categoryLabel(t.type, t.category)}</span>
                    <span className="block truncate text-xs text-muted">{[relDay(t.date), t.houseName, t.batchCode, t.harvestId ? 'dari panen' : '', t.note].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className={cx('shrink-0 font-semibold', t.type === 'pemasukan' ? 'text-good' : 'text-ink')}>{t.type === 'pemasukan' ? '+' : '−'}{fmtRp(t.amount)}</span>
                </button>
              ))}
            </div>
            {list.length > limit && <Button variant="ghost" className="w-full" onClick={() => setLimit(limit + 50)}>Tampilkan lebih banyak</Button>}
          </Card>
        ) : (
          <Empty title="Belum ada transaksi" text="Catat modal awal, pengeluaran, dan pemasukan untuk melihat keuntungan usaha Anda." action={<Button variant="primary" onClick={() => setAdd(true)}>Tambah transaksi</Button>} />
        )}
      </Section>

      <ActionSheet open={add} onClose={() => setAdd(false)} title="Tambah transaksi" actions={(['pengeluaran', 'pemasukan', 'modal'] as TxType[]).map((t) => ({ label: TX_TYPE[t].label, onClick: () => nav(`/keuangan/baru?jenis=${t}`) }))} />
      <ActionSheet open={csv} onClose={() => setCsv(false)} title="Ekspor CSV (sesuai filter)" actions={[
        { label: 'Semua transaksi', onClick: () => doCsv('') },
        { label: 'Pengeluaran saja', onClick: () => doCsv('pengeluaran') },
        { label: 'Pemasukan saja', onClick: () => doCsv('pemasukan') },
      ]} />
    </Page>
  )
}

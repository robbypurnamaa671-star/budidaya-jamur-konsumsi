import { Archive, ArrowRightLeft, CalendarPlus, MoreVertical, Pencil, RefreshCw, Trash2, Wheat } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { KeyVal, StatusBar } from '../../components/common'
import { ActionSheet, Badge, Button, Card, confirmDialog, FieldError, IconButton, Input, Label, Notice, NumberInput, Page, Section, Select, Sheet, Stat, TextArea } from '../../components/ui'
import { speciesName } from '../../data/species'
import { batchMetrics, isPreProduction, nextStatus } from '../../lib/batch'
import { fmtDate, today } from '../../lib/date'
import { fmtNum, fmtPct, fmtRp, fmtWeight, parseNum, safeDiv } from '../../lib/format'
import { BAG_STATUS } from '../../lib/labels'
import { cx } from '../../lib/util'
import { deleteBatch, moveBatchBags, setBatchArchived, setBatchStatus, useData } from '../../services/store'
import { toast } from '../../services/toast'
import { BAG_STATUSES, type BagStatus, type BaglogBatch } from '../../types/models'

const statusOpts = (list: readonly BagStatus[]) => list.map((s) => ({ value: s, label: BAG_STATUS[s].label }))

function StatusSheet({ b, open, onClose }: { b: BaglogBatch; open: boolean; onClose: () => void }) {
  const [to, setTo] = useState<BagStatus>(nextStatus(b.status))
  const [qty, setQty] = useState(String(b.counts[b.status]))
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const avail = b.counts[b.status]
  const save = async () => {
    const n = qty.trim() ? parseNum(qty) : 0
    if (to === b.status) return setErr('Pilih status yang berbeda.')
    if (!Number.isInteger(n) || n < 0 || n > avail) return setErr(`Isi 0 sampai ${avail}.`)
    if (await setBatchStatus(b.id, to, n, date, note.trim())) {
      toast(`Status batch: ${BAG_STATUS[to].label}`)
      onClose()
    }
  }
  return (
    <Sheet open={open} onClose={onClose} title="Ubah status batch" footer={<Button variant="primary" className="flex-1" onClick={save}>Simpan perubahan</Button>}>
      <p className="mb-3 text-sm text-muted">Status sekarang: <b className="text-ink">{BAG_STATUS[b.status].label}</b> ({fmtNum(avail, 0)} baglog).</p>
      <Label label="Status baru"><Select value={to} onChange={(v) => { setTo(v); setErr('') }} options={statusOpts(BAG_STATUSES.filter((s) => s !== b.status))} /></Label>
      <Label label="Jumlah baglog yang ikut berpindah" hint={`Baglog lain tetap pada statusnya. Kosongkan/0 jika hanya mengganti label status batch.`}>
        <NumberInput value={qty} onChange={setQty} unit={`dari ${avail}`} decimal={false} invalid={!!err} />
        <FieldError msg={err} />
      </Label>
      {to === 'tidak-produktif' && isPreProduction(b.status) && <Notice tone="warn" className="mb-3">Baglog yang tidak produktif sebelum sempat berproduksi dihitung sebagai baglog gagal.</Notice>}
      <Label label="Tanggal"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Label>
      <Label label="Catatan (opsional)"><TextArea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} /></Label>
    </Sheet>
  )
}

function MoveSheet({ b, open, onClose, preset }: { b: BaglogBatch; open: boolean; onClose: () => void; preset: BagStatus }) {
  const sources = BAG_STATUSES.filter((s) => b.counts[s] > 0)
  const [from, setFrom] = useState<BagStatus>(sources.includes(b.status) ? b.status : sources[0])
  const [to, setTo] = useState<BagStatus>(preset)
  const [qty, setQty] = useState('')
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const save = async () => {
    const n = parseNum(qty)
    if (from === to) return setErr('Status asal dan tujuan harus berbeda.')
    if (!Number.isInteger(n) || n < 1 || n > b.counts[from]) return setErr(`Isi 1 sampai ${b.counts[from]}.`)
    if (await moveBatchBags(b.id, from, to, n, date, note.trim())) {
      toast(`${n} baglog dicatat sebagai ${BAG_STATUS[to].short.toLowerCase()}`)
      onClose()
    }
  }
  return (
    <Sheet open={open} onClose={onClose} title="Catat kondisi baglog" footer={<Button variant="primary" className="flex-1" onClick={save}>Simpan</Button>}>
      <p className="mb-3 text-sm text-muted">Gunakan ini bila sebagian baglog berbeda kondisinya, misalnya 12 baglog terkontaminasi atau 40 baglog sudah siap produksi.</p>
      <div className="grid grid-cols-2 gap-x-3">
        <Label label="Dari status"><Select value={from} onChange={(v) => { setFrom(v); setErr('') }} options={sources.map((s) => ({ value: s, label: `${BAG_STATUS[s].short} (${b.counts[s]})` }))} /></Label>
        <Label label="Menjadi"><Select value={to} onChange={(v) => { setTo(v); setErr('') }} options={statusOpts(BAG_STATUSES)} /></Label>
      </div>
      <Label label="Jumlah baglog">
        <NumberInput value={qty} onChange={setQty} unit={`maks ${b.counts[from] ?? 0}`} decimal={false} invalid={!!err} placeholder="0" />
        <FieldError msg={err} />
      </Label>
      <Label label="Tanggal"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Label>
      <Label label="Catatan (opsional)"><TextArea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} placeholder="Contoh: bercak hijau di bagian bawah" /></Label>
    </Sheet>
  )
}

export default function BatchDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const b = useData((d) => d.batches.find((x) => x.id === id))
  const allRecords = useData((d) => d.statusRecords)
  const allHarvests = useData((d) => d.harvests)
  const [sheet, setSheet] = useState<'' | 'status' | 'move'>('')
  const [preset, setPreset] = useState<BagStatus>('kontaminasi')
  const [menu, setMenu] = useState(false)
  if (!b) return <Navigate to="/budidaya/batch" replace />
  const records = allRecords.filter((r) => r.batchId === b.id).sort((x, y) => (y.date + y.createdAt).localeCompare(x.date + x.createdAt))
  const harvests = allHarvests.filter((h) => h.batchId === b.id)
  const m = batchMetrics(b)
  const grams = harvests.reduce((a, h) => a + h.grams, 0)

  const remove = async () => {
    const ok = await confirmDialog({ title: `Hapus batch ${b.code}?`, text: `Riwayat status batch ini akan dihapus. ${harvests.length} catatan panen dan transaksi keuangan tetap tersimpan dengan label “${b.code}”.`, confirm: 'Hapus', danger: true })
    if (!ok) return
    await deleteBatch(b.id)
    toast('Batch dihapus')
    nav('/budidaya/batch', { replace: true })
  }
  const openMove = (s: BagStatus) => {
    setPreset(s)
    setSheet('move')
  }

  return (
    <Page title={b.code} subtitle={`${speciesName(b.speciesId)} · ${b.houseName || 'Tanpa kumbung'}`} back actions={<IconButton label="Menu batch" onClick={() => setMenu(true)}><MoreVertical size={22} /></IconButton>}>
      {b.archived && <Notice className="mb-3" icon={<Archive size={18} />}>Batch ini diarsipkan dan tidak dihitung di ringkasan.</Notice>}
      <Card className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-muted">Status batch</p>
            <Badge tone={BAG_STATUS[b.status].tone} className="mt-1 text-sm">{BAG_STATUS[b.status].label}</Badge>
          </div>
          <Button size="sm" variant="primary" icon={<RefreshCw size={16} />} onClick={() => setSheet('status')}>Ubah status</Button>
        </div>
        <p className="mt-2 text-xs text-muted">{BAG_STATUS[b.status].hint}</p>
        <StatusBar counts={b.counts} total={b.total} className="mt-4" />
      </Card>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat label="Total" value={fmtNum(m.total, 0)} />
        <Stat label="Aktif" value={fmtNum(m.active, 0)} />
        <Stat label="Produktif" value={fmtNum(m.productive, 0)} />
        <Stat label="Kontaminasi" value={fmtNum(m.contaminated, 0)} sub={fmtPct(m.contaminationPct)} />
        <Stat label="Gagal" value={fmtNum(m.failed, 0)} sub="kontaminasi + afkir dini" />
        <Stat label="Keberhasilan" value={fmtPct(m.successPct, 0)} />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-2">
        <Button icon={<ArrowRightLeft size={18} />} onClick={() => openMove('kontaminasi')}>Catat kondisi</Button>
        <Button icon={<Wheat size={18} />} onClick={() => nav(`/panen/baru?batch=${b.id}`)}>Catat panen</Button>
        <Button variant="danger" onClick={() => openMove('kontaminasi')}>+ Kontaminasi</Button>
        <Button onClick={() => openMove('tidak-produktif')}>+ Tidak produktif</Button>
      </div>

      <Section title="Hasil panen batch ini" action={harvests.length ? <button type="button" className="text-sm font-semibold text-accent" onClick={() => nav('/panen')}>Riwayat</button> : undefined}>
        <Card>
          {harvests.length ? (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div><div className="text-lg font-bold">{fmtWeight(grams)}</div><div className="text-xs text-muted">Total ({harvests.length}× panen)</div></div>
              <div><div className="text-lg font-bold">{fmtNum(safeDiv(grams, b.total), 0)} g</div><div className="text-xs text-muted">Per baglog</div></div>
              <div><div className="text-lg font-bold">{fmtNum(safeDiv(grams, b.total - m.failed), 0)} g</div><div className="text-xs text-muted">Per baglog berhasil</div></div>
            </div>
          ) : (
            <p className="text-sm text-muted">Belum ada panen tercatat dari batch ini.</p>
          )}
        </Card>
      </Section>

      <Section title="Informasi batch">
        <Card className="py-1">
          <div className="divide-y divide-line/70">
            <KeyVal k="Asal" v={b.origin === 'beli' ? 'Dibeli jadi' : 'Dibuat sendiri'} />
            <KeyVal k={b.origin === 'beli' ? 'Tanggal pembelian' : 'Tanggal pembuatan'} v={fmtDate(b.madeDate)} />
            <KeyVal k="Tanggal inokulasi" v={fmtDate(b.inoculationDate)} />
            <KeyVal k="Mulai inkubasi" v={fmtDate(b.incubationDate)} />
            <KeyVal k="Asal bibit" v={b.spawnSource || '—'} />
            <KeyVal k="Biaya" v={b.cost ? `${fmtRp(b.cost)} (${fmtRp(safeDiv(b.cost, b.total))}/baglog)` : '—'} />
          </div>
          {b.notes && <p className="border-t border-line/70 py-3 text-sm">{b.notes}</p>}
        </Card>
      </Section>

      <Section title="Timeline perkembangan">
        <Card>
          <ol className="relative ml-2 border-l-2 border-line">
            {records.map((r) => (
              <li key={r.id} className="mb-4 ml-4 last:mb-0">
                <span className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-surface" style={{ background: r.to ? BAG_STATUS[r.to].color : 'var(--c-muted)' }} />
                <p className="text-xs text-muted">{fmtDate(r.date, { weekday: true })}</p>
                <p className="text-sm font-medium">
                  {r.kind === 'buat' && `${r.note || 'Batch dibuat'}: ${fmtNum(r.qty, 0)} baglog (${BAG_STATUS[r.to as BagStatus]?.short ?? ''})`}
                  {r.kind === 'status' && `Status: ${BAG_STATUS[r.from as BagStatus]?.short} → ${BAG_STATUS[r.to as BagStatus]?.short}${r.qty ? ` (${fmtNum(r.qty, 0)} baglog)` : ''}`}
                  {r.kind === 'pindah' && `${fmtNum(r.qty, 0)} baglog: ${BAG_STATUS[r.from as BagStatus]?.short} → ${BAG_STATUS[r.to as BagStatus]?.short}`}
                  {r.kind === 'ubah' && r.note}
                </p>
                {r.note && r.kind !== 'ubah' && r.kind !== 'buat' && <p className="text-xs text-muted">{r.note}</p>}
              </li>
            ))}
          </ol>
        </Card>
      </Section>

      <Button className="w-full" icon={<CalendarPlus size={18} />} onClick={() => nav(`/budidaya/jadwal/baru?batch=${b.id}`)}>Buat jadwal untuk batch ini</Button>

      {sheet === 'status' && <StatusSheet b={b} open onClose={() => setSheet('')} />}
      {sheet === 'move' && <MoveSheet key={preset} b={b} open preset={preset} onClose={() => setSheet('')} />}
      <ActionSheet open={menu} onClose={() => setMenu(false)} title={b.code} actions={[
        { label: 'Ubah data batch', icon: <Pencil size={18} />, onClick: () => nav(`/budidaya/batch/${b.id}/edit`) },
        { label: b.archived ? 'Keluarkan dari arsip' : 'Arsipkan batch', icon: <Archive size={18} />, onClick: async () => { await setBatchArchived(b.id, !b.archived); toast(b.archived ? 'Batch aktif kembali' : 'Batch diarsipkan') } },
        { label: 'Hapus batch', icon: <Trash2 size={18} />, danger: true, onClick: remove },
      ]} />
      <div className={cx('h-4')} />
    </Page>
  )
}

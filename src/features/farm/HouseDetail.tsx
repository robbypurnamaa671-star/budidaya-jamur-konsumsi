import { Archive, CalendarPlus, MoreVertical, Pencil, Plus, Thermometer, Trash2, Wheat } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { KeyVal, StatusBar } from '../../components/common'
import { ActionSheet, Badge, Button, Card, confirmDialog, IconButton, Notice, Page, Section, Stat } from '../../components/ui'
import { speciesName } from '../../data/species'
import { sumCountsOf, sumMetrics } from '../../lib/batch'
import { fmtDate, relDay } from '../../lib/date'
import { fmtNum, fmtWeight } from '../../lib/format'
import { activityFeed } from '../../lib/insights'
import { HOUSE_CONDITION } from '../../lib/labels'
import { deleteHouse, saveHouse, useData } from '../../services/store'
import { toast } from '../../services/toast'
import { ActivityRow } from '../schedule/ActivityRow'
import { BatchRow } from './BatchList'
import { EnvCharts, EnvRow, housePhase } from './env'

export default function HouseDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const d = useData()
  const [menu, setMenu] = useState(false)
  const h = d.houses.find((x) => x.id === id)
  if (!h) return <Navigate to="/budidaya/kumbung" replace />
  const batches = d.batches.filter((b) => b.houseId === h.id)
  const active = batches.filter((b) => !b.archived)
  const m = sumMetrics(active)
  const counts = sumCountsOf(active)
  const grams = d.harvests.filter((x) => x.houseId === h.id).reduce((a, x) => a + x.grams, 0)
  const env = d.envRecords.filter((r) => r.houseId === h.id).sort((a, b) => b.at.localeCompare(a.at))
  const acts = d.activities.filter((a) => a.houseId === h.id && !a.done).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5)
  const batchIds = new Set(batches.map((b) => b.id))
  const history = activityFeed(d, 200).filter((f) => (f.kind === 'batch' && batchIds.has(f.to.split('/').pop()!)) || (f.kind === 'kondisi' && f.to.endsWith(h.id)) || (f.kind === 'panen' && d.harvests.find((x) => x.id === f.id)?.houseId === h.id) || (f.kind === 'jadwal' && d.activities.find((x) => x.id === f.id)?.houseId === h.id)).slice(0, 8)
  const phase = housePhase(h.id)

  const remove = async () => {
    const ok = await confirmDialog({ title: `Hapus ${h.name}?`, text: `Catatan kondisi kumbung ini akan dihapus. Batch, panen, keuangan, dan jurnal tetap tersimpan dengan nama “${h.name}”. Untuk sementara tidak dipakai, pilih Arsipkan.`, confirm: 'Hapus', danger: true })
    if (!ok) return
    await deleteHouse(h.id)
    toast('Kumbung dihapus')
    nav('/budidaya/kumbung', { replace: true })
  }

  return (
    <Page title={h.name} subtitle={speciesName(h.speciesId)} back actions={<IconButton label="Menu kumbung" onClick={() => setMenu(true)}><MoreVertical size={22} /></IconButton>}>
      {h.archived && <Notice className="mb-3" icon={<Archive size={18} />}>Kumbung ini diarsipkan.</Notice>}
      <Card className="mb-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted">Total baglog</p>
          <Badge tone={HOUSE_CONDITION[h.condition].tone}>{HOUSE_CONDITION[h.condition].label}</Badge>
        </div>
        <p className="font-display text-3xl font-semibold">{fmtNum(m.total, 0)}{h.capacity ? <span className="text-base font-medium text-muted"> / {fmtNum(h.capacity, 0)} kapasitas</span> : null}</p>
        {m.total > 0 && <StatusBar counts={counts} total={m.total} className="mt-3" />}
      </Card>
      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat label="Inkubasi" value={fmtNum(counts.inkubasi + counts.inokulasi, 0)} />
        <Stat label="Produksi" value={fmtNum(counts.produksi + counts.siap, 0)} />
        <Stat label="Kontaminasi" value={fmtNum(counts.kontaminasi, 0)} />
        <Stat label="Tdk produktif" value={fmtNum(counts['tidak-produktif'], 0)} />
        <Stat label="Total panen" value={fmtWeight(grams)} />
        <Stat label="Batch" value={active.length} />
      </div>
      <div className="mb-6 grid grid-cols-3 gap-2">
        <Button size="sm" icon={<Thermometer size={16} />} onClick={() => nav(`/budidaya/kondisi/catat?kumbung=${h.id}`)}>Kondisi</Button>
        <Button size="sm" icon={<Wheat size={16} />} onClick={() => nav(`/panen/baru?kumbung=${h.id}`)}>Panen</Button>
        <Button size="sm" icon={<CalendarPlus size={16} />} onClick={() => nav(`/budidaya/jadwal/baru?kumbung=${h.id}`)}>Jadwal</Button>
      </div>

      <Section title="Baglog di kumbung ini" action={<button type="button" className="text-sm font-semibold text-accent" onClick={() => nav(`/budidaya/batch/baru?kumbung=${h.id}`)}>+ Batch</button>}>
        {active.length ? (
          <Card className="p-0"><div className="divide-y divide-line/70">{active.map((b) => <BatchRow key={b.id} b={b} />)}</div></Card>
        ) : (
          <Card><p className="text-sm text-muted">Belum ada batch.</p><Button size="sm" variant="primary" className="mt-3" icon={<Plus size={16} />} onClick={() => nav(`/budidaya/batch/baru?kumbung=${h.id}`)}>Tambah batch baglog</Button></Card>
        )}
      </Section>

      <Section title="Jadwal perawatan">
        <Card className="p-0">
          {acts.length ? <div className="divide-y divide-line/70">{acts.map((a) => <ActivityRow key={a.id} a={a} />)}</div> : <p className="p-4 text-sm text-muted">Tidak ada jadwal yang belum selesai.</p>}
        </Card>
      </Section>

      {env.length > 0 ? (
        <>
          <EnvCharts records={env} speciesId={h.speciesId} phase={phase} />
          <Section title="Catatan kondisi terakhir" action={<button type="button" className="text-sm font-semibold text-accent" onClick={() => nav('/budidaya/kondisi')}>Semua</button>}>
            <Card className="p-0"><div className="divide-y divide-line/70">{env.slice(0, 3).map((r) => <EnvRow key={r.id} r={r} speciesId={h.speciesId} phase={phase} onClick={() => nav(`/budidaya/kondisi/catat/${r.id}`)} />)}</div></Card>
          </Section>
        </>
      ) : (
        <Section title="Kondisi kumbung"><Card><p className="text-sm text-muted">Belum ada catatan suhu dan kelembapan.</p></Card></Section>
      )}

      <Section title="Riwayat aktivitas">
        <Card className="p-0">
          {history.length ? (
            <div className="divide-y divide-line/70">
              {history.map((f) => (
                <button key={f.kind + f.id} type="button" onClick={() => nav(f.to)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left">
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm">{f.title}</span>{f.sub && <span className="block truncate text-xs text-muted">{f.sub}</span>}</span>
                  <span className="text-xs text-muted">{relDay(f.date)}</span>
                </button>
              ))}
            </div>
          ) : <p className="p-4 text-sm text-muted">Belum ada aktivitas.</p>}
        </Card>
      </Section>

      <Section title="Informasi kumbung">
        <Card className="py-1">
          <div className="divide-y divide-line/70">
            <KeyVal k="Ukuran" v={h.lengthM && h.widthM ? `${fmtNum(h.lengthM)} × ${fmtNum(h.widthM)} m (${fmtNum(h.lengthM * h.widthM)} m²)` : '—'} />
            <KeyVal k="Kapasitas" v={h.capacity ? `${fmtNum(h.capacity, 0)} baglog` : '—'} />
            <KeyVal k="Mulai digunakan" v={fmtDate(h.startDate)} />
          </div>
          {h.description && <p className="border-t border-line/70 py-3 text-sm">{h.description}</p>}
        </Card>
      </Section>

      <ActionSheet open={menu} onClose={() => setMenu(false)} title={h.name} actions={[
        { label: 'Ubah kumbung', icon: <Pencil size={18} />, onClick: () => nav(`/budidaya/kumbung/${h.id}/edit`) },
        { label: h.archived ? 'Keluarkan dari arsip' : 'Arsipkan kumbung', icon: <Archive size={18} />, onClick: async () => { await saveHouse({ ...h, archived: !h.archived }); toast(h.archived ? 'Kumbung aktif kembali' : 'Kumbung diarsipkan') } },
        { label: 'Hapus kumbung', icon: <Trash2 size={18} />, danger: true, onClick: remove },
      ]} />
    </Page>
  )
}

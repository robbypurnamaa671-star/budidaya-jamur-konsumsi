import { Boxes, Calculator, CalendarDays, ChevronRight, NotebookPen, Plus, Thermometer, Warehouse } from 'lucide-react'
import { useNavigate } from 'react-router'
import { IconTile, StatusBar } from '../../components/common'
import { Button, Card, Empty, Page, Section } from '../../components/ui'
import { sumCountsOf, sumMetrics } from '../../lib/batch'
import { today } from '../../lib/date'
import { fmtNum, fmtPct } from '../../lib/format'
import { useData } from '../../services/store'
import { HouseCard } from './HouseCard'
import { BatchRow } from './BatchList'

export default function FarmHub() {
  const nav = useNavigate()
  const d = useData()
  const houses = d.houses.filter((h) => !h.archived)
  const batches = d.batches.filter((b) => !b.archived)
  const m = sumMetrics(batches)
  const counts = sumCountsOf(batches)
  const t = today()
  const todayCount = d.activities.filter((a) => !a.done && a.date === t).length
  const overdue = d.activities.filter((a) => !a.done && a.date < t).length
  const recent = [...batches].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3)

  return (
    <Page title="Budidaya" subtitle="Kumbung, baglog, kondisi, dan jadwal">
      {m.total > 0 && (
        <Card className="mb-5">
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-muted">Total baglog dikelola</p>
            <p className="text-sm text-muted">Keberhasilan <b className="text-ink">{fmtPct(m.successPct, 0)}</b></p>
          </div>
          <p className="font-display text-3xl font-semibold">{fmtNum(m.total, 0)}</p>
          <StatusBar counts={counts} total={m.total} className="mt-3" />
        </Card>
      )}
      <div className="mb-6 grid grid-cols-3 gap-2">
        <IconTile icon={<Warehouse size={20} />} label="Kumbung" sub={`${houses.length} aktif`} onClick={() => nav('/budidaya/kumbung')} />
        <IconTile icon={<Boxes size={20} />} label="Batch baglog" sub={`${batches.length} batch`} onClick={() => nav('/budidaya/batch')} />
        <IconTile icon={<Thermometer size={20} />} label="Kondisi" sub="Suhu & kelembapan" onClick={() => nav('/budidaya/kondisi')} />
        <IconTile icon={<CalendarDays size={20} />} label="Jadwal" sub={overdue ? `${overdue} terlewat` : `${todayCount} hari ini`} tone={overdue ? 'brown' : 'accent'} onClick={() => nav('/budidaya/jadwal')} />
        <IconTile icon={<NotebookPen size={20} />} label="Jurnal" sub={`${d.journals.length} catatan`} tone="sage" onClick={() => nav('/budidaya/jurnal')} />
        <IconTile icon={<Calculator size={20} />} label="Kalkulator" sub="9 alat hitung" tone="sage" onClick={() => nav('/kalkulator')} />
      </div>

      <Section title="Kumbung saya" action={houses.length ? <button type="button" className="text-sm font-semibold text-accent" onClick={() => nav('/budidaya/kumbung/baru')}>+ Tambah</button> : undefined}>
        {houses.length ? (
          <div className="space-y-3">{houses.slice(0, 4).map((h) => <HouseCard key={h.id} h={h} />)}</div>
        ) : (
          <Empty icon={<Warehouse size={36} />} title="Belum ada kumbung" text="Mulailah dengan menambahkan kumbung, misalnya “Kumbung Utama”." action={<Button variant="primary" icon={<Plus size={18} />} onClick={() => nav('/budidaya/kumbung/baru')}>Tambah kumbung</Button>} />
        )}
        {houses.length > 4 && <Button variant="ghost" className="mt-2 w-full" onClick={() => nav('/budidaya/kumbung')}>Lihat semua kumbung <ChevronRight size={16} /></Button>}
      </Section>

      <Section title="Batch terbaru" action={<button type="button" className="text-sm font-semibold text-accent" onClick={() => nav('/budidaya/batch/baru')}>+ Batch</button>}>
        {recent.length ? (
          <Card className="p-0"><div className="divide-y divide-line/70">{recent.map((b) => <BatchRow key={b.id} b={b} />)}</div></Card>
        ) : (
          <Empty icon={<Boxes size={36} />} title="Belum ada batch baglog" text="Catat baglog yang Anda buat atau beli sebagai satu batch." action={<Button variant="primary" onClick={() => nav('/budidaya/batch/baru')}>Buat batch</Button>} />
        )}
      </Section>
    </Page>
  )
}

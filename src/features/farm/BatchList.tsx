import { Boxes, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Fab, SearchBox, StatusBar } from '../../components/common'
import { Badge, Button, Chip, Empty, Page, Select } from '../../components/ui'
import { speciesName } from '../../data/species'
import { batchMetrics } from '../../lib/batch'
import { fmtNum, fmtPct } from '../../lib/format'
import { BAG_STATUS } from '../../lib/labels'
import { useData } from '../../services/store'
import { BAG_STATUSES, type BagStatus, type BaglogBatch } from '../../types/models'

export function BatchRow({ b }: { b: BaglogBatch }) {
  const nav = useNavigate()
  const m = batchMetrics(b)
  return (
    <button type="button" onClick={() => nav(`/budidaya/batch/${b.id}`)} className="block w-full px-4 py-3 text-left active:bg-surface-2">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{b.code}</span>
          <span className="block truncate text-xs text-muted">{speciesName(b.speciesId)} · {b.houseName || 'Tanpa kumbung'} · {fmtNum(b.total, 0)} baglog</span>
        </span>
        <Badge tone={BAG_STATUS[b.status].tone}>{BAG_STATUS[b.status].short}</Badge>
        <ChevronRight size={18} className="shrink-0 text-muted" />
      </div>
      <StatusBar counts={b.counts} total={b.total} legend={false} className="mt-2" />
      <p className="mt-1 text-[0.7rem] text-muted">Produktif {fmtNum(m.productive, 0)} · Kontaminasi {fmtNum(m.contaminated, 0)} · Keberhasilan {fmtPct(m.successPct, 0)}</p>
    </button>
  )
}

export default function BatchList() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const batches = useData((d) => d.batches)
  const houses = useData((d) => d.houses)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<BagStatus | ''>('')
  const [house, setHouse] = useState(params.get('kumbung') ?? '')
  const [archived, setArchived] = useState(false)
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return batches
      .filter((b) => b.archived === archived && (!s || b.code.toLowerCase().includes(s) || b.notes.toLowerCase().includes(s) || b.spawnSource.toLowerCase().includes(s)) && (!status || b.status === status) && (!house || b.houseId === house))
      .sort((a, b) => (b.madeDate || b.createdAt).localeCompare(a.madeDate || a.createdAt))
  }, [batches, q, status, house, archived])
  return (
    <Page title="Batch Baglog" subtitle={`${batches.filter((b) => !b.archived).length} batch aktif`} back>
      <SearchBox value={q} onChange={setQ} placeholder="Cari kode batch, asal bibit, catatan" />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Select value={status} onChange={setStatus} options={[{ value: '' as const, label: 'Semua status' }, ...BAG_STATUSES.map((s) => ({ value: s, label: BAG_STATUS[s].label }))]} />
        <Select value={house} onChange={setHouse} options={[{ value: '', label: 'Semua kumbung' }, ...houses.map((h) => ({ value: h.id, label: h.name }))]} />
      </div>
      {batches.some((b) => b.archived) && (
        <div className="mt-3 flex gap-2">
          <Chip active={!archived} onClick={() => setArchived(false)}>Aktif</Chip>
          <Chip active={archived} onClick={() => setArchived(true)}>Diarsipkan</Chip>
        </div>
      )}
      {list.length ? (
        <div className="card-shadow mt-4 divide-y divide-line/70 overflow-hidden rounded-3xl border border-line/70 bg-surface">{list.map((b) => <BatchRow key={b.id} b={b} />)}</div>
      ) : (
        <div className="mt-4">
          <Empty icon={<Boxes size={36} />} title={batches.length ? 'Tidak ada batch yang cocok' : 'Belum ada batch baglog'} text={batches.length ? 'Ubah pencarian atau filter.' : 'Batch adalah kelompok baglog yang dibuat atau dibeli bersamaan.'} action={!batches.length && <Button variant="primary" onClick={() => nav('/budidaya/batch/baru')}>Buat batch</Button>} />
        </div>
      )}
      {batches.length > 0 && <Fab label="Batch" onClick={() => nav(`/budidaya/batch/baru${house ? `?kumbung=${house}` : ''}`)} />}
    </Page>
  )
}

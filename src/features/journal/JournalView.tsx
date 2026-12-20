import { Pencil, Share2, Trash2, Warehouse, Layers, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Badge, Button, Card, confirmDialog, Empty, IconButton, Page } from '../../components/ui'
import { fmtDate } from '../../lib/date'
import { useBackHandler } from '../../services/back'
import { shareText } from '../../services/share'
import { batchById, deleteJournal, houseById, useData } from '../../services/store'
import { toast } from '../../services/toast'
import { Photo } from './shared'

export default function JournalView() {
  const { id } = useParams()
  const nav = useNavigate()
  const j = useData((d) => d.journals.find((x) => x.id === id))
  useData((d) => d.houses)
  const [zoom, setZoom] = useState('')
  useBackHandler(!!zoom, () => setZoom(''))
  if (!j) return <Page title="Catatan" back><Empty title="Catatan tidak ditemukan" text="Mungkin sudah dihapus." /></Page>
  const house = houseById(j.houseId)
  const batch = batchById(j.batchId)

  const share = async () => {
    const r = await shareText(j.title || 'Catatan jurnal', `${j.title}\n${fmtDate(j.date, { weekday: true })}\n\n${j.body}`)
    if (r === 'copied') toast('Teks disalin')
  }
  const remove = async () => {
    if (!(await confirmDialog({ title: 'Hapus catatan ini?', text: 'Foto di dalamnya ikut terhapus.', confirm: 'Hapus', danger: true }))) return
    await deleteJournal(j.id)
    toast('Catatan dihapus')
    nav(-1)
  }

  return (
    <Page title="Catatan jurnal" back actions={<>
      <IconButton label="Bagikan" onClick={share}><Share2 size={20} /></IconButton>
      <IconButton label="Ubah" onClick={() => nav(`/budidaya/jurnal/${j.id}/edit`)}><Pencil size={20} /></IconButton>
    </>}>
      <p className="text-sm text-muted">{fmtDate(j.date, { weekday: true, year: true })}</p>
      <h2 className="font-display mt-1 text-2xl font-semibold leading-tight">{j.title || 'Tanpa judul'}</h2>
      {j.tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{j.tags.map((t) => <Badge key={t} tone="sage">{t}</Badge>)}</div>}
      {(house || batch || j.houseId || j.batchId) && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {j.houseId && <button type="button" disabled={!house} onClick={() => nav(`/budidaya/kumbung/${j.houseId}`)} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5"><Warehouse size={15} />{house?.name ?? 'Kumbung terhapus'}</button>}
          {j.batchId && <button type="button" disabled={!batch} onClick={() => nav(`/budidaya/batch/${j.batchId}`)} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5"><Layers size={15} />{batch?.code ?? 'Batch terhapus'}</button>}
        </div>
      )}
      {j.photoIds.length > 0 && (
        <div className={j.photoIds.length === 1 ? 'mt-4' : 'mt-4 grid grid-cols-2 gap-2'}>
          {j.photoIds.map((p) => <Photo key={p} id={p} className={j.photoIds.length === 1 ? 'aspect-[4/3] w-full' : 'aspect-square w-full'} onClick={() => setZoom(p)} />)}
        </div>
      )}
      {j.body ? <Card className="mt-4"><p className="whitespace-pre-wrap leading-relaxed">{j.body}</p></Card> : <p className="mt-4 text-sm text-muted">Tidak ada isi catatan.</p>}
      <Button variant="danger" className="mt-6 w-full" onClick={remove} icon={<Trash2 size={18} />}>Hapus catatan</Button>
      {zoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90" role="dialog" aria-modal="true" onClick={() => setZoom('')}>
          <Photo id={zoom} className="max-h-[85dvh] w-full rounded-none bg-transparent [&_img]:object-contain" />
          <button type="button" aria-label="Tutup" className="pt-safe absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"><X size={22} /></button>
        </div>
      )}
    </Page>
  )
}

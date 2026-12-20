import { ImagePlus, Save, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { BatchSelect, HouseSelect, SaveBar } from '../../components/common'
import { Button, Chip, confirmDialog, FieldError, Input, Label, Page, TextArea } from '../../components/ui'
import { today } from '../../lib/date'
import { JOURNAL_TAGS } from '../../lib/labels'
import { forgetPhoto, makePhoto } from '../../services/photos'
import { batchById, deleteJournal, saveJournal, useData } from '../../services/store'
import { toast } from '../../services/toast'
import type { PhotoRecord } from '../../types/models'
import { Photo } from './shared'

const MAX_PHOTOS = 4

export default function JournalForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const prev = useData((d) => d.journals.find((j) => j.id === id))
  const qsBatch = batchById(params.get('batch') ?? '')
  const [f, setF] = useState({
    title: prev?.title ?? '',
    date: prev?.date ?? today(),
    body: prev?.body ?? '',
    houseId: prev?.houseId ?? params.get('kumbung') ?? qsBatch?.houseId ?? '',
    batchId: prev?.batchId ?? qsBatch?.id ?? '',
    tags: prev?.tags ?? [],
  })
  const [photoIds, setPhotoIds] = useState<string[]>(prev?.photoIds ?? [])
  const [added, setAdded] = useState<PhotoRecord[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<Record<string, string>>({})
  const fileRef = useRef<HTMLInputElement>(null)
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))

  const pick = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    const room = MAX_PHOTOS - photoIds.length
    const next: PhotoRecord[] = []
    for (const file of [...files].slice(0, room)) {
      try {
        next.push(await makePhoto(file))
      } catch (e) {
        toast((e as Error).message, 'error')
      }
    }
    if (files.length > room) toast(`Maksimal ${MAX_PHOTOS} foto per catatan.`)
    setAdded((a) => [...a, ...next])
    setPhotoIds((p) => [...p, ...next.map((r) => r.id)])
    setBusy(false)
    if (fileRef.current) fileRef.current.value = ''
  }
  const removePhoto = (pid: string) => {
    setPhotoIds((p) => p.filter((x) => x !== pid))
    if (added.some((a) => a.id === pid)) {
      setAdded((a) => a.filter((x) => x.id !== pid))
      forgetPhoto(pid)
    }
  }

  const submit = async () => {
    const e: Record<string, string> = {}
    if (!f.title.trim() && !f.body.trim()) e.title = 'Isi judul atau catatan.'
    if (!f.date) e.date = 'Pilih tanggal.'
    setErr(e)
    if (Object.keys(e).length) return
    const removed = (prev?.photoIds ?? []).filter((p) => !photoIds.includes(p))
    const rec = await saveJournal(
      { id: prev?.id, title: f.title.trim(), date: f.date, body: f.body.trim(), houseId: f.houseId, batchId: f.batchId, tags: f.tags, photoIds },
      { add: added.filter((a) => photoIds.includes(a.id)), remove: removed },
    )
    if (!rec) return toast('Catatan gagal disimpan.', 'error')
    removed.forEach(forgetPhoto)
    toast(prev ? 'Catatan diperbarui' : 'Catatan disimpan')
    if (prev) nav(-1)
    else nav(`/budidaya/jurnal/${rec.id}`, { replace: true })
  }
  const remove = async () => {
    if (!prev || !(await confirmDialog({ title: 'Hapus catatan ini?', text: 'Foto di dalamnya ikut terhapus.', confirm: 'Hapus', danger: true }))) return
    await deleteJournal(prev.id)
    toast('Catatan dihapus')
    nav('/budidaya/jurnal', { replace: true })
  }
  const cancel = () => {
    added.forEach((a) => forgetPhoto(a.id))
    nav(-1)
  }

  return (
    <Page title={prev ? 'Ubah catatan' : 'Catatan baru'} back actions={prev && <Button variant="ghost" size="sm" onClick={remove} icon={<Trash2 size={18} />}>Hapus</Button>}>
      <Label label="Judul"><Input value={f.title} onChange={(e) => set('title')(e.target.value)} maxLength={120} placeholder="Contoh: Miselium batch A mulai penuh" /><FieldError msg={err.title} /></Label>
      <Label label="Tanggal"><Input type="date" value={f.date} onChange={(e) => set('date')(e.target.value)} /><FieldError msg={err.date} /></Label>
      <Label label="Catatan"><TextArea value={f.body} onChange={(e) => set('body')(e.target.value)} rows={7} maxLength={5000} placeholder="Apa yang diamati hari ini? Kondisi, tindakan, masalah, atau pelajaran." /></Label>
      <Label label="Kumbung (opsional)"><HouseSelect value={f.houseId} onChange={(v) => setF((x) => ({ ...x, houseId: v, batchId: batchById(x.batchId)?.houseId === v ? x.batchId : '' }))} /></Label>
      <Label label="Batch (opsional)"><BatchSelect value={f.batchId} onChange={(v) => setF((x) => ({ ...x, batchId: v, houseId: x.houseId || batchById(v)?.houseId || '' }))} houseId={f.houseId || undefined} /></Label>
      <Label label="Tag" group>
        <div className="flex flex-wrap gap-2">
          {JOURNAL_TAGS.map((t) => <Chip key={t} active={f.tags.includes(t)} onClick={() => set('tags')(f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t])}>{t}</Chip>)}
        </div>
      </Label>
      <Label label={`Foto (opsional, maks. ${MAX_PHOTOS})`} group hint="Foto disimpan di perangkat ini saja, diperkecil agar hemat ruang.">
        <div className="grid grid-cols-4 gap-2">
          {photoIds.map((pid) => (
            <div key={pid} className="relative aspect-square">
              <Photo id={pid} className="h-full w-full" />
              <button type="button" onClick={() => removePhoto(pid)} aria-label="Hapus foto" className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white"><X size={16} /></button>
            </div>
          ))}
          {photoIds.length < MAX_PHOTOS && (
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-line text-xs text-muted active:bg-surface-2">
              <ImagePlus size={22} />{busy ? 'Memproses…' : 'Tambah'}
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
      </Label>
      <SaveBar>
        <Button size="lg" onClick={cancel}>Batal</Button>
        <Button variant="primary" size="lg" className="flex-1" onClick={submit} disabled={busy} icon={<Save size={18} />}>Simpan</Button>
      </SaveBar>
    </Page>
  )
}

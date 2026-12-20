import { Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { BatchSelect, FieldGrid, HouseSelect, SaveBar } from '../../components/common'
import { Button, Chip, confirmDialog, FieldError, Input, Label, NumberInput, Page, Select, TextArea, Toggle } from '../../components/ui'
import { today } from '../../lib/date'
import { parseNum } from '../../lib/format'
import { ACTIVITY, PRIORITY } from '../../lib/labels'
import { ensurePermission, notificationsSupported } from '../../services/notifications'
import { batchById, deleteActivity, getPrefs, saveActivity, setPrefs, useData } from '../../services/store'
import { toast } from '../../services/toast'
import { ACTIVITY_TYPES, type ActivityType, type FarmingActivity, type Priority } from '../../types/models'

export default function ActivityForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const prev = useData((d) => d.activities.find((a) => a.id === id))
  const preBatch = batchById(params.get('batch') ?? '')
  const [f, setF] = useState({
    title: prev?.title ?? '',
    type: (prev?.type ?? 'kelembapan') as ActivityType,
    date: prev?.date ?? params.get('tanggal') ?? today(),
    time: prev?.time ?? '07:00',
    houseId: prev?.houseId ?? params.get('kumbung') ?? preBatch?.houseId ?? '',
    batchId: prev?.batchId ?? preBatch?.id ?? '',
    note: prev?.note ?? '',
    priority: (prev?.priority ?? 'sedang') as Priority,
    remind: prev?.remind ?? false,
    remindBefore: String(prev?.remindBefore ?? 0),
    repeat: (prev?.repeat ?? 'none') as FarmingActivity['repeat'],
    repeatEvery: String(prev?.repeatEvery ?? 3),
  })
  const [err, setErr] = useState<Record<string, string>>({})
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF({ ...f, [k]: v })
  const title = f.title.trim() || ACTIVITY[f.type].defaultTitle

  const submit = async () => {
    const e: Record<string, string> = {}
    if (!title) e.title = 'Isi nama aktivitas.'
    if (!f.date) e.date = 'Pilih tanggal.'
    if (f.remind && !f.time) e.time = 'Pengingat butuh jam.'
    const every = parseNum(f.repeatEvery)
    if (f.repeat === 'n' && !(Number.isInteger(every) && every >= 1 && every <= 365)) e.repeat = 'Isi 1–365 hari.'
    setErr(e)
    if (Object.keys(e).length) return
    if (f.remind && !getPrefs().remindersOn && notificationsSupported()) {
      const ok = await confirmDialog({ title: 'Aktifkan pengingat?', text: 'Pengingat jadwal masih nonaktif. Aktifkan agar Android menampilkan notifikasi untuk aktivitas yang Anda pilih saja.', confirm: 'Aktifkan' })
      if (ok && (await ensurePermission())) setPrefs({ remindersOn: true })
      else if (ok) toast('Izin notifikasi ditolak. Anda bisa mengizinkannya di pengaturan Android.', 'error')
    }
    const rec = await saveActivity({ id: prev?.id, title, type: f.type, date: f.date, time: f.time, houseId: f.houseId, batchId: f.batchId, note: f.note.trim(), priority: f.priority, remind: f.remind && !!f.time, remindBefore: Number(f.remindBefore) || 0, repeat: f.repeat, repeatEvery: f.repeat === 'n' ? every : 1 })
    if (!rec) return toast('Jadwal gagal disimpan.', 'error')
    toast(prev ? 'Jadwal diperbarui' : 'Jadwal dibuat')
    nav(-1)
  }
  const remove = async () => {
    if (!prev || !(await confirmDialog({ title: 'Hapus jadwal ini?', text: prev.title, confirm: 'Hapus', danger: true }))) return
    await deleteActivity(prev.id)
    toast('Jadwal dihapus')
    nav(-1)
  }

  return (
    <Page title={prev ? 'Ubah jadwal' : 'Jadwal baru'} back actions={prev && <Button variant="ghost" size="sm" onClick={remove} icon={<Trash2 size={18} />}>Hapus</Button>}>
      <Label label="Jenis aktivitas">
        <Select value={f.type} onChange={set('type')} options={ACTIVITY_TYPES.map((t) => ({ value: t, label: ACTIVITY[t].label }))} />
      </Label>
      <Label label="Nama aktivitas" hint={!f.title.trim() && ACTIVITY[f.type].defaultTitle ? `Kosongkan untuk memakai “${ACTIVITY[f.type].defaultTitle}”.` : undefined}>
        <Input value={f.title} onChange={(e) => set('title')(e.target.value)} maxLength={120} placeholder={ACTIVITY[f.type].defaultTitle || 'Nama aktivitas'} />
        <FieldError msg={err.title} />
      </Label>
      <FieldGrid>
        <Label label="Tanggal"><Input type="date" value={f.date} onChange={(e) => set('date')(e.target.value)} /><FieldError msg={err.date} /></Label>
        <Label label="Waktu"><Input type="time" value={f.time} onChange={(e) => set('time')(e.target.value)} /><FieldError msg={err.time} /></Label>
      </FieldGrid>
      <Label label="Kumbung terkait"><HouseSelect value={f.houseId} onChange={(v) => setF({ ...f, houseId: v, batchId: batchById(f.batchId)?.houseId === v ? f.batchId : '' })} /></Label>
      <Label label="Batch baglog terkait"><BatchSelect value={f.batchId} onChange={set('batchId')} houseId={f.houseId || undefined} /></Label>
      <Label label="Prioritas" group>
        <div className="flex gap-2">{(Object.keys(PRIORITY) as Priority[]).map((p) => <Chip key={p} active={f.priority === p} onClick={() => set('priority')(p)}>{PRIORITY[p].label}</Chip>)}</div>
      </Label>
      <Label label="Ulangi" group>
        <div className="flex flex-wrap gap-2">
          {([['none', 'Tidak'], ['daily', 'Setiap hari'], ['weekly', 'Setiap minggu'], ['n', 'Setiap … hari']] as const).map(([v, l]) => <Chip key={v} active={f.repeat === v} onClick={() => set('repeat')(v)}>{l}</Chip>)}
        </div>
        {f.repeat === 'n' && <div className="mt-2 w-40"><NumberInput value={f.repeatEvery} onChange={set('repeatEvery')} unit="hari" decimal={false} invalid={!!err.repeat} /></div>}
        <FieldError msg={err.repeat} />
      </Label>
      <div className="mb-4 rounded-2xl border border-line bg-surface px-3">
        <Toggle checked={f.remind} onChange={set('remind')} label="Ingatkan saya" hint={notificationsSupported() ? 'Notifikasi lokal Android, hanya untuk jadwal ini.' : 'Notifikasi hanya berfungsi di aplikasi Android.'} />
        {f.remind && (
          <div className="pb-3">
            <Select value={f.remindBefore} onChange={set('remindBefore')} options={[{ value: '0', label: 'Tepat waktu' }, { value: '15', label: '15 menit sebelum' }, { value: '30', label: '30 menit sebelum' }, { value: '60', label: '1 jam sebelum' }, { value: '120', label: '2 jam sebelum' }]} />
          </div>
        )}
      </div>
      <Label label="Catatan (opsional)"><TextArea value={f.note} onChange={(e) => set('note')(e.target.value)} rows={3} maxLength={1000} /></Label>
      <SaveBar><Button variant="primary" size="lg" className="flex-1" onClick={submit} icon={<Save size={18} />}>Simpan</Button></SaveBar>
    </Page>
  )
}

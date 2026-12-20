import { Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { FieldGrid, HouseSelect, SaveBar } from '../../components/common'
import { Button, Chip, confirmDialog, Empty, FieldError, Input, Label, NumberInput, Page, TextArea } from '../../components/ui'
import { nowLocal } from '../../lib/date'
import { numText, parseNum } from '../../lib/format'
import { AIRFLOW, LIGHT, MEDIA } from '../../lib/labels'
import { deleteEnv, houseById, saveEnv, useData } from '../../services/store'
import { toast } from '../../services/toast'
import type { AirFlow, LightLevel, MediaCondition } from '../../types/models'
import { EnvAdvice, housePhase } from './env'

export default function EnvForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const houses = useData((d) => d.houses)
  const prev = useData((d) => d.envRecords.find((e) => e.id === id))
  const [f, setF] = useState({
    houseId: prev?.houseId ?? params.get('kumbung') ?? houses.find((h) => !h.archived)?.id ?? '',
    at: prev?.at ?? nowLocal(),
    temp: numText(prev?.tempC),
    rh: numText(prev?.humidity),
    airflow: (prev?.airflow ?? '') as AirFlow | '',
    light: (prev?.light ?? '') as LightLevel | '',
    media: (prev?.media ?? '') as MediaCondition | '',
    note: prev?.note ?? '',
  })
  const [err, setErr] = useState<Record<string, string>>({})
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF({ ...f, [k]: v })
  if (!houses.length) {
    return (
      <Page title="Catat kondisi" back>
        <Empty title="Belum ada kumbung" text="Tambahkan kumbung terlebih dahulu untuk mencatat kondisinya." action={<Button variant="primary" onClick={() => nav('/budidaya/kumbung/baru', { replace: true })}>Tambah kumbung</Button>} />
      </Page>
    )
  }
  const house = houseById(f.houseId)
  const temp = f.temp.trim() ? parseNum(f.temp) : null
  const rh = f.rh.trim() ? parseNum(f.rh) : null
  const tempOk = temp === null || (temp >= -10 && temp <= 60)
  const rhOk = rh === null || (rh >= 0 && rh <= 100)

  const submit = async () => {
    const e: Record<string, string> = {}
    if (!f.houseId) e.houseId = 'Pilih kumbung.'
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(f.at)) e.at = 'Isi tanggal dan jam.'
    if (!tempOk || Number.isNaN(temp)) e.temp = 'Suhu antara -10 dan 60 °C.'
    if (!rhOk || Number.isNaN(rh)) e.rh = 'Kelembapan antara 0 dan 100%.'
    if (temp === null && rh === null && !f.airflow && !f.light && !f.media && !f.note.trim()) e.temp = 'Isi setidaknya satu pengamatan.'
    setErr(e)
    if (Object.keys(e).length) return
    const rec = await saveEnv({ id: prev?.id, houseId: f.houseId, at: f.at, tempC: temp, humidity: rh, airflow: f.airflow, light: f.light, media: f.media, note: f.note.trim() })
    if (!rec) return toast('Catatan gagal disimpan.', 'error')
    toast('Kondisi kumbung dicatat')
    nav(-1)
  }
  const remove = async () => {
    if (!prev || !(await confirmDialog({ title: 'Hapus catatan kondisi ini?', confirm: 'Hapus', danger: true }))) return
    await deleteEnv(prev.id)
    toast('Catatan dihapus')
    nav(-1)
  }
  const chips = <T extends string>(map: Record<T, string>, value: T | '', onChange: (v: T | '') => void) => (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(map) as T[]).map((k) => <Chip key={k} active={value === k} onClick={() => onChange(value === k ? '' : k)}>{map[k]}</Chip>)}
    </div>
  )

  return (
    <Page title={prev ? 'Ubah catatan kondisi' : 'Catat kondisi kumbung'} back actions={prev && <Button variant="ghost" size="sm" onClick={remove} icon={<Trash2 size={18} />}>Hapus</Button>}>
      <Label label="Kumbung"><HouseSelect value={f.houseId} onChange={set('houseId')} allowNone={false} /><FieldError msg={err.houseId} /></Label>
      <Label label="Waktu pengamatan"><Input type="datetime-local" value={f.at} onChange={(e) => set('at')(e.target.value)} /><FieldError msg={err.at} /></Label>
      <FieldGrid>
        <Label label="Suhu"><NumberInput value={f.temp} onChange={set('temp')} unit="°C" placeholder="26" negative invalid={!!err.temp} /><FieldError msg={err.temp} /></Label>
        <Label label="Kelembapan"><NumberInput value={f.rh} onChange={set('rh')} unit="%" placeholder="85" invalid={!!err.rh} /><FieldError msg={err.rh} /></Label>
      </FieldGrid>
      {house && tempOk && rhOk && <EnvAdvice speciesId={house.speciesId} phase={housePhase(house.id)} tempC={temp} humidity={rh} />}
      <Label label="Sirkulasi udara" group>{chips(AIRFLOW, f.airflow, set('airflow'))}</Label>
      <Label label="Pencahayaan" group>{chips(LIGHT, f.light, set('light'))}</Label>
      <Label label="Kondisi media" group>{chips(MEDIA, f.media, set('media'))}</Label>
      <Label label="Catatan pengamatan (opsional)"><TextArea value={f.note} onChange={(e) => set('note')(e.target.value)} rows={3} maxLength={1000} placeholder="Contoh: embun di dinding pagi hari, beberapa pinhead mengering" /></Label>
      <SaveBar><Button variant="primary" size="lg" className="flex-1" onClick={submit} icon={<Save size={18} />}>Simpan</Button></SaveBar>
    </Page>
  )
}

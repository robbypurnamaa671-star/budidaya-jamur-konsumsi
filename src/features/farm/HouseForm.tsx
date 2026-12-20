import { Save } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { FieldGrid, SaveBar, SpeciesSelect } from '../../components/common'
import { Button, Chip, FieldError, Input, Label, NumberInput, Page, TextArea } from '../../components/ui'
import { today } from '../../lib/date'
import { numText, parseNum } from '../../lib/format'
import { HOUSE_CONDITION } from '../../lib/labels'
import { houseById, saveHouse } from '../../services/store'
import { toast } from '../../services/toast'
import type { HouseCondition } from '../../types/models'

const EXAMPLES = ['Kumbung Utama', 'Kumbung Jamur Tiram A', 'Kumbung Produksi 02', 'Kumbung Percobaan']

export default function HouseForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const prev = houseById(id)
  const [f, setF] = useState({
    name: prev?.name ?? '',
    speciesId: prev?.speciesId ?? 'tiram-putih',
    length: numText(prev?.lengthM),
    width: numText(prev?.widthM),
    capacity: numText(prev?.capacity),
    startDate: prev?.startDate ?? today(),
    description: prev?.description ?? '',
    condition: (prev?.condition ?? 'baik') as HouseCondition,
  })
  const [err, setErr] = useState<Record<string, string>>({})
  if (id && !prev) return <Navigate to="/budidaya/kumbung" replace />
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF({ ...f, [k]: v })
  const optNum = (s: string) => (s.trim() ? parseNum(s) : null)

  const submit = async () => {
    const e: Record<string, string> = {}
    const length = optNum(f.length)
    const width = optNum(f.width)
    const capacity = optNum(f.capacity)
    if (!f.name.trim()) e.name = 'Beri nama kumbung.'
    if (length !== null && !(length > 0 && length < 1000)) e.length = 'Isi panjang dalam meter.'
    if (width !== null && !(width > 0 && width < 1000)) e.width = 'Isi lebar dalam meter.'
    if (capacity !== null && !(Number.isInteger(capacity) && capacity >= 0)) e.capacity = 'Kapasitas harus bilangan bulat.'
    setErr(e)
    if (Object.keys(e).length) return
    const rec = await saveHouse({ id: prev?.id, name: f.name.trim(), speciesId: f.speciesId, lengthM: length, widthM: width, capacity, startDate: f.startDate, description: f.description.trim(), condition: f.condition, archived: prev?.archived ?? false })
    if (!rec) return toast('Kumbung gagal disimpan.', 'error')
    toast(prev ? 'Kumbung diperbarui' : 'Kumbung ditambahkan')
    if (prev) nav(-1)
    else nav(`/budidaya/kumbung/${rec.id}`, { replace: true })
  }

  return (
    <Page title={prev ? 'Ubah kumbung' : 'Tambah kumbung'} back>
      <Label label="Nama kumbung">
        <Input value={f.name} onChange={(e) => set('name')(e.target.value)} maxLength={80} placeholder="Contoh: Kumbung Utama" aria-invalid={!!err.name} />
        <FieldError msg={err.name} />
      </Label>
      {!prev && (
        <div className="no-scrollbar -mx-4 -mt-2 mb-4 flex gap-2 overflow-x-auto px-4">
          {EXAMPLES.map((x) => <Chip key={x} onClick={() => set('name')(x)}>{x}</Chip>)}
        </div>
      )}
      <Label label="Jenis jamur utama" hint="Dipakai untuk rentang suhu & kelembapan yang direkomendasikan.">
        <SpeciesSelect value={f.speciesId} onChange={set('speciesId')} allowNone />
      </Label>
      <FieldGrid>
        <Label label="Panjang">
          <NumberInput value={f.length} onChange={set('length')} unit="m" placeholder="6" invalid={!!err.length} />
          <FieldError msg={err.length} />
        </Label>
        <Label label="Lebar">
          <NumberInput value={f.width} onChange={set('width')} unit="m" placeholder="4" invalid={!!err.width} />
          <FieldError msg={err.width} />
        </Label>
        <Label label="Kapasitas baglog" hint="Bisa dihitung di Kalkulator Kapasitas.">
          <NumberInput value={f.capacity} onChange={set('capacity')} unit="baglog" decimal={false} placeholder="2000" invalid={!!err.capacity} />
          <FieldError msg={err.capacity} />
        </Label>
        <Label label="Mulai digunakan">
          <Input type="date" value={f.startDate} onChange={(e) => set('startDate')(e.target.value)} />
        </Label>
      </FieldGrid>
      <Label label="Kondisi kumbung" group>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(HOUSE_CONDITION) as HouseCondition[]).map((c) => <Chip key={c} active={f.condition === c} onClick={() => set('condition')(c)}>{HOUSE_CONDITION[c].label}</Chip>)}
        </div>
      </Label>
      <Label label="Deskripsi (opsional)">
        <TextArea value={f.description} onChange={(e) => set('description')(e.target.value)} rows={3} maxLength={2000} placeholder="Bahan bangunan, letak, catatan lain" />
      </Label>
      <SaveBar>
        <Button variant="primary" size="lg" className="flex-1" onClick={submit} icon={<Save size={18} />}>Simpan</Button>
      </SaveBar>
    </Page>
  )
}

import { Save } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { FieldGrid, HouseSelect, MoneyInput, moneyVal, SaveBar, SpeciesSelect } from '../../components/common'
import { Button, FieldError, Input, Label, NumberInput, Page, Segmented, Select, TextArea, Toggle } from '../../components/ui'
import { today } from '../../lib/date'
import { parseNum } from '../../lib/format'
import { BAG_STATUS } from '../../lib/labels'
import { batchById, getData, houseById, saveBatch, validateBatch } from '../../services/store'
import { toast } from '../../services/toast'
import { BAG_STATUSES, type BagStatus } from '../../types/models'

function suggestCode() {
  const t = today().replace(/-/g, '').slice(2)
  const n = getData().batches.length + 1
  return `B${String(n).padStart(2, '0')}-${t}`
}

export default function BatchForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const prev = batchById(id)
  const preHouse = houseById(params.get('kumbung') ?? '')
  const [f, setF] = useState({
    code: prev?.code ?? suggestCode(),
    speciesId: prev?.speciesId ?? preHouse?.speciesId ?? 'tiram-putih',
    total: prev ? String(prev.total) : '',
    origin: prev?.origin ?? ('beli' as 'buat' | 'beli'),
    madeDate: prev?.madeDate ?? today(),
    inoculationDate: prev?.inoculationDate ?? '',
    incubationDate: prev?.incubationDate ?? '',
    houseId: prev?.houseId ?? preHouse?.id ?? '',
    spawnSource: prev?.spawnSource ?? '',
    cost: prev?.cost ? prev.cost.toLocaleString('id-ID') : '',
    status: prev?.status ?? ('inkubasi' as BagStatus),
    notes: prev?.notes ?? '',
    recordExpense: true,
  })
  const [err, setErr] = useState<Record<string, string>>({})
  if (id && !prev) return <Navigate to="/budidaya/batch" replace />
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF({ ...f, [k]: v })

  const submit = async () => {
    const total = parseNum(f.total)
    const e: Record<string, string> = {}
    const msg = validateBatch({ id: prev?.id, code: f.code, total })
    if (msg) {
      if (msg.includes('kode') || msg.includes('Kode') || msg.includes('nama')) e.code = msg
      else e.total = msg
    }
    if (f.inoculationDate && f.madeDate && f.inoculationDate < f.madeDate) e.inoculationDate = 'Tanggal inokulasi sebelum tanggal pembuatan.'
    if (f.incubationDate && f.inoculationDate && f.incubationDate < f.inoculationDate) e.incubationDate = 'Inkubasi dimulai sebelum inokulasi.'
    setErr(e)
    if (Object.keys(e).length) return
    const rec = await saveBatch(
      { id: prev?.id, code: f.code.trim(), speciesId: f.speciesId, total, origin: f.origin, madeDate: f.madeDate, inoculationDate: f.inoculationDate, incubationDate: f.incubationDate, houseId: f.houseId, spawnSource: f.spawnSource.trim(), cost: moneyVal(f.cost), status: f.status, notes: f.notes.trim() },
      { recordExpense: f.recordExpense },
    )
    if (!rec) return toast('Batch gagal disimpan.', 'error')
    toast(prev ? 'Batch diperbarui' : 'Batch dibuat')
    if (prev) nav(-1)
    else nav(`/budidaya/batch/${rec.id}`, { replace: true })
  }

  return (
    <Page title={prev ? 'Ubah batch' : 'Batch baglog baru'} back>
      <FieldGrid>
        <Label label="Kode / nama batch">
          <Input value={f.code} onChange={(e) => set('code')(e.target.value)} maxLength={40} aria-invalid={!!err.code} />
          <FieldError msg={err.code} />
        </Label>
        <Label label="Jumlah baglog">
          <NumberInput value={f.total} onChange={set('total')} unit="baglog" decimal={false} placeholder="500" invalid={!!err.total} />
          <FieldError msg={err.total} />
        </Label>
      </FieldGrid>
      <Label label="Jenis jamur"><SpeciesSelect value={f.speciesId} onChange={set('speciesId')} /></Label>
      <Label label="Asal baglog" group>
        <Segmented value={f.origin} onChange={set('origin')} options={[{ value: 'beli', label: 'Dibeli jadi' }, { value: 'buat', label: 'Dibuat sendiri' }]} />
      </Label>
      <Label label="Kumbung tujuan"><HouseSelect value={f.houseId} onChange={set('houseId')} /></Label>
      <FieldGrid>
        <Label label={f.origin === 'beli' ? 'Tanggal pembelian' : 'Tanggal pembuatan'}><Input type="date" value={f.madeDate} onChange={(e) => set('madeDate')(e.target.value)} /></Label>
        <Label label="Tanggal inokulasi">
          <Input type="date" value={f.inoculationDate} onChange={(e) => set('inoculationDate')(e.target.value)} />
          <FieldError msg={err.inoculationDate} />
        </Label>
        <Label label="Mulai inkubasi">
          <Input type="date" value={f.incubationDate} onChange={(e) => set('incubationDate')(e.target.value)} />
          <FieldError msg={err.incubationDate} />
        </Label>
        {!prev && (
          <Label label="Status awal">
            <Select value={f.status} onChange={set('status')} options={BAG_STATUSES.slice(0, 6).map((s) => ({ value: s, label: BAG_STATUS[s].label }))} />
          </Label>
        )}
      </FieldGrid>
      <Label label="Asal bibit" hint="Nama pemasok atau keterangan bibit, untuk membandingkan hasil.">
        <Input value={f.spawnSource} onChange={(e) => set('spawnSource')(e.target.value)} maxLength={200} placeholder="Contoh: Bibit F3 dari Pak Rahmat" />
      </Label>
      <Label label={f.origin === 'beli' ? 'Biaya pembelian' : 'Biaya produksi'} hint="Total untuk seluruh batch.">
        <MoneyInput value={f.cost} onChange={set('cost')} />
      </Label>
      {!prev && moneyVal(f.cost) > 0 && (
        <div className="-mt-2 mb-3 rounded-2xl border border-line bg-surface px-3">
          <Toggle checked={f.recordExpense} onChange={set('recordExpense')} label="Catat juga di Keuangan" hint={f.origin === 'beli' ? 'Sebagai pengeluaran “Pembelian baglog jadi”.' : 'Sebagai pengeluaran “Bibit jamur”. Matikan jika bahan sudah dicatat terpisah agar tidak tercatat dua kali.'} />
        </div>
      )}
      <Label label="Catatan (opsional)"><TextArea value={f.notes} onChange={(e) => set('notes')(e.target.value)} rows={3} maxLength={2000} /></Label>
      {prev && <p className="mb-4 text-xs text-muted">Status dan jumlah baglog per status diubah dari halaman detail batch agar riwayatnya tercatat.</p>}
      <SaveBar>
        <Button variant="primary" size="lg" className="flex-1" onClick={submit} icon={<Save size={18} />}>Simpan</Button>
      </SaveBar>
    </Page>
  )
}

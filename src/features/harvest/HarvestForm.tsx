import { Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { BatchSelect, FieldGrid, HouseSelect, MoneyInput, moneyVal, SaveBar, SpeciesSelect } from '../../components/common'
import { Button, Chip, confirmDialog, FieldError, Input, Label, NumberInput, Page, Segmented, TextArea, Toggle } from '../../components/ui'
import { today } from '../../lib/date'
import { harvestValue } from '../../lib/finance'
import { fmtRp, fmtWeight, numText, parseNum } from '../../lib/format'
import { QUALITY } from '../../lib/labels'
import { batchById, deleteHarvest, houseById, saveHarvest, setPrefs, useData, usePrefs } from '../../services/store'
import { toast } from '../../services/toast'
import type { Quality } from '../../types/models'

type Unit = 'kg' | 'g' | 'custom'

export default function HarvestForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const prefs = usePrefs()
  const prev = useData((d) => d.harvests.find((h) => h.id === id))
  const preBatch = batchById(params.get('batch') ?? '')
  const preHouse = houseById(params.get('kumbung') ?? '')
  const [f, setF] = useState({
    date: prev?.date ?? today(),
    batchId: prev?.batchId ?? preBatch?.id ?? '',
    houseId: prev?.houseId ?? preBatch?.houseId ?? preHouse?.id ?? '',
    speciesId: prev?.speciesId ?? preBatch?.speciesId ?? preHouse?.speciesId ?? 'tiram-putih',
    bags: prev ? String(prev.bags || '') : '',
    unit: (prev ? 'kg' : prefs.weightUnit) as Unit,
    weight: prev ? numText(prev.grams / 1000) : '',
    quality: (prev?.quality ?? 'A') as Quality,
    price: prev ? (prev.pricePerKg ? prev.pricePerKg.toLocaleString('id-ID') : '') : prefs.defaultPricePerKg ? prefs.defaultPricePerKg.toLocaleString('id-ID') : '',
    note: prev?.note ?? '',
    asIncome: prev ? !!prev.incomeId : true,
  })
  const [err, setErr] = useState<Record<string, string>>({})
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF({ ...f, [k]: v })
  const factor = f.unit === 'kg' ? 1000 : f.unit === 'g' ? 1 : prefs.customUnitGrams
  const w = parseNum(f.weight)
  const grams = Number.isFinite(w) ? w * factor : 0
  const price = moneyVal(f.price)
  const value = harvestValue({ grams, pricePerKg: price })
  const pickBatch = (bid: string) => {
    const b = batchById(bid)
    setF({ ...f, batchId: bid, houseId: b?.houseId || f.houseId, speciesId: b?.speciesId || f.speciesId })
  }

  const submit = async () => {
    const e: Record<string, string> = {}
    if (!f.date) e.date = 'Pilih tanggal panen.'
    if (!(grams > 0)) e.weight = 'Isi berat hasil panen.'
    const bags = f.bags.trim() ? parseNum(f.bags) : 0
    if (!Number.isInteger(bags) || bags < 0) e.bags = 'Isi bilangan bulat.'
    const b = batchById(f.batchId)
    if (b && bags > b.total) e.bags = `Batch ini hanya ${b.total} baglog.`
    setErr(e)
    if (Object.keys(e).length) return
    const rec = await saveHarvest({ id: prev?.id, date: f.date, speciesId: f.speciesId, houseId: f.houseId, batchId: f.batchId, bags, grams: Math.round(grams * 1000) / 1000, quality: f.quality, pricePerKg: price, note: f.note.trim() }, { asIncome: f.asIncome })
    if (!rec) return toast('Panen gagal disimpan.', 'error')
    if (price && price !== prefs.defaultPricePerKg) setPrefs({ defaultPricePerKg: price })
    toast(prev ? 'Panen diperbarui' : `Panen ${fmtWeight(rec.grams)} dicatat${f.asIncome && value ? ' + pemasukan' : ''}`)
    nav(-1)
  }
  const remove = async () => {
    if (!prev) return
    const ok = await confirmDialog({ title: 'Hapus catatan panen ini?', text: prev.incomeId ? 'Pemasukan yang terhubung dengan panen ini juga akan dihapus.' : undefined, confirm: 'Hapus', danger: true })
    if (!ok) return
    await deleteHarvest(prev.id, true)
    toast('Catatan panen dihapus')
    nav(-1)
  }

  return (
    <Page title={prev ? 'Ubah catatan panen' : 'Catat hasil panen'} back actions={prev && <Button variant="ghost" size="sm" onClick={remove} icon={<Trash2 size={18} />}>Hapus</Button>}>
      <p className="mb-4 text-sm text-muted">Catat hasil panen nyata. Perkiraan panen tidak disimpan di sini.</p>
      <Label label="Tanggal panen"><Input type="date" value={f.date} max={today()} onChange={(e) => set('date')(e.target.value)} /><FieldError msg={err.date} /></Label>
      <Label label="Batch baglog"><BatchSelect value={f.batchId} onChange={pickBatch} /></Label>
      <FieldGrid>
        <Label label="Kumbung"><HouseSelect value={f.houseId} onChange={set('houseId')} /></Label>
        <Label label="Jenis jamur"><SpeciesSelect value={f.speciesId} onChange={set('speciesId')} /></Label>
      </FieldGrid>
      <Label label="Satuan berat" group>
        <Segmented value={f.unit} onChange={set('unit')} options={[{ value: 'kg', label: 'Kilogram' }, { value: 'g', label: 'Gram' }, { value: 'custom', label: prefs.customUnitName || 'Lainnya' }]} />
        {f.unit === 'custom' && <span className="mt-1 block text-xs text-muted">1 {prefs.customUnitName} = {fmtWeight(prefs.customUnitGrams)} (ubah di Pengaturan)</span>}
      </Label>
      <FieldGrid>
        <Label label="Berat panen">
          <NumberInput value={f.weight} onChange={set('weight')} unit={f.unit === 'custom' ? prefs.customUnitName : f.unit} placeholder="0" invalid={!!err.weight} />
          <FieldError msg={err.weight} />
          {grams > 0 && f.unit !== 'kg' && <span className="mt-1 block text-xs text-muted">= {fmtWeight(grams, 'kg')}</span>}
        </Label>
        <Label label="Baglog dipanen">
          <NumberInput value={f.bags} onChange={set('bags')} unit="baglog" decimal={false} placeholder="opsional" invalid={!!err.bags} />
          <FieldError msg={err.bags} />
        </Label>
      </FieldGrid>
      <Label label="Kualitas" group>
        <div className="flex flex-wrap gap-2">{(Object.keys(QUALITY) as Quality[]).map((q) => <Chip key={q} active={f.quality === q} onClick={() => set('quality')(q)}>{QUALITY[q].label}</Chip>)}</div>
        <span className="mt-1 block text-xs text-muted">{QUALITY[f.quality].hint}</span>
      </Label>
      <Label label="Harga jual per kg (opsional)"><MoneyInput value={f.price} onChange={set('price')} /></Label>
      <div className="mb-4 rounded-2xl border border-line bg-surface p-3">
        <div className="flex items-baseline justify-between"><span className="text-sm text-muted">Total pendapatan</span><span className="text-lg font-bold">{fmtRp(value)}</span></div>
        <p className="text-xs text-muted">= berat (kg) × harga per kg</p>
        <Toggle checked={f.asIncome} onChange={set('asIncome')} label="Catat sebagai pemasukan di Keuangan" hint="Sebagai “Penjualan jamur segar”. Matikan jika jamur belum dijual atau untuk konsumsi sendiri." />
      </div>
      <Label label="Catatan (opsional)"><TextArea value={f.note} onChange={(e) => set('note')(e.target.value)} rows={2} maxLength={1000} placeholder="Contoh: dijual ke Bu Sari, sebagian kecil-kecil" /></Label>
      <SaveBar><Button variant="primary" size="lg" className="flex-1" onClick={submit} icon={<Save size={18} />}>Simpan panen</Button></SaveBar>
    </Page>
  )
}

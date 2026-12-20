import { Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { BatchSelect, HouseSelect, MoneyInput, moneyVal, SaveBar } from '../../components/common'
import { Button, Chip, confirmDialog, FieldError, Input, Label, Notice, Page, Segmented, TextArea } from '../../components/ui'
import { today } from '../../lib/date'
import { TX_CATEGORIES, TX_TYPE } from '../../lib/labels'
import { batchById, deleteTx, saveTx, useData } from '../../services/store'
import { toast } from '../../services/toast'
import type { TxType } from '../../types/models'

export default function TxForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const prev = useData((d) => d.transactions.find((t) => t.id === id))
  const initType = (prev?.type ?? (['modal', 'pengeluaran', 'pemasukan'].includes(params.get('jenis') ?? '') ? params.get('jenis') : 'pengeluaran')) as TxType
  const [f, setF] = useState({
    type: initType,
    category: prev?.category ?? TX_CATEGORIES[initType][0].id,
    amount: prev ? prev.amount.toLocaleString('id-ID') : '',
    date: prev?.date ?? today(),
    houseId: prev?.houseId ?? '',
    batchId: prev?.batchId ?? '',
    note: prev?.note ?? '',
  })
  const [err, setErr] = useState<Record<string, string>>({})
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF({ ...f, [k]: v })
  const groups = f.type === 'pengeluaran' ? (['produksi', 'operasional'] as const) : [undefined]

  const submit = async () => {
    const e: Record<string, string> = {}
    const amount = moneyVal(f.amount)
    if (!(amount > 0)) e.amount = 'Isi jumlah lebih dari 0.'
    if (!f.date) e.date = 'Pilih tanggal.'
    setErr(e)
    if (Object.keys(e).length) return
    const rec = await saveTx({ id: prev?.id, type: f.type, category: f.category, amount, date: f.date, houseId: f.houseId, batchId: f.batchId, note: f.note.trim() })
    if (!rec) return toast('Transaksi gagal disimpan.', 'error')
    toast(prev ? 'Transaksi diperbarui' : `${TX_TYPE[f.type].label} dicatat`)
    nav(-1)
  }
  const remove = async () => {
    if (!prev || !(await confirmDialog({ title: 'Hapus transaksi ini?', text: prev.harvestId ? 'Catatan panennya tetap ada, hanya tidak lagi tercatat sebagai pemasukan.' : undefined, confirm: 'Hapus', danger: true }))) return
    await deleteTx(prev.id)
    toast('Transaksi dihapus')
    nav(-1)
  }

  return (
    <Page title={prev ? 'Ubah transaksi' : 'Transaksi baru'} back actions={prev && <Button variant="ghost" size="sm" onClick={remove} icon={<Trash2 size={18} />}>Hapus</Button>}>
      {prev?.harvestId && <Notice className="mb-4">Pemasukan ini dibuat dari catatan panen. Jika berat atau harga panen diubah dengan pilihan “catat sebagai pemasukan”, jumlahnya ikut diperbarui.</Notice>}
      <Label label="Jenis" group>
        <Segmented value={f.type} onChange={(t) => setF({ ...f, type: t, category: TX_CATEGORIES[t][0].id })} options={[{ value: 'pengeluaran', label: 'Pengeluaran' }, { value: 'pemasukan', label: 'Pemasukan' }, { value: 'modal', label: 'Modal awal' }]} />
        {f.type === 'modal' && <span className="mt-1 block text-xs text-muted">Investasi yang dipakai lama (kumbung, rak, drum). Tidak mengurangi keuntungan bulanan, tetapi dipakai untuk menghitung balik modal.</span>}
      </Label>
      <Label label="Jumlah"><MoneyInput value={f.amount} onChange={set('amount')} invalid={!!err.amount} /><FieldError msg={err.amount} /></Label>
      <Label label="Kategori" group>
        {groups.map((g) => (
          <div key={g ?? 'all'} className="mb-2">
            {g && <p className="mb-1 text-xs font-semibold text-muted">Biaya {g}</p>}
            <div className="flex flex-wrap gap-2">
              {TX_CATEGORIES[f.type].filter((c) => c.group === g).map((c) => <Chip key={c.id} active={f.category === c.id} onClick={() => set('category')(c.id)}>{c.label}</Chip>)}
            </div>
          </div>
        ))}
      </Label>
      <Label label="Tanggal"><Input type="date" value={f.date} onChange={(e) => set('date')(e.target.value)} /><FieldError msg={err.date} /></Label>
      <Label label="Kumbung / proyek (opsional)"><HouseSelect value={f.houseId} onChange={(v) => setF({ ...f, houseId: v, batchId: batchById(f.batchId)?.houseId === v ? f.batchId : '' })} noneLabel="Umum / semua kumbung" /></Label>
      <Label label="Batch (opsional)"><BatchSelect value={f.batchId} onChange={(v) => setF({ ...f, batchId: v, houseId: f.houseId || batchById(v)?.houseId || '' })} houseId={f.houseId || undefined} /></Label>
      <Label label="Catatan (opsional)"><TextArea value={f.note} onChange={(e) => set('note')(e.target.value)} rows={2} maxLength={500} placeholder="Contoh: 2 karung dedak dari toko tani" /></Label>
      <SaveBar><Button variant="primary" size="lg" className="flex-1" onClick={submit} icon={<Save size={18} />}>Simpan</Button></SaveBar>
    </Page>
  )
}

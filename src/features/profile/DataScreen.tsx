import { AlertTriangle, FileJson, FileSpreadsheet, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button, Card, confirmDialog, Notice, Page, Section, Sheet } from '../../components/ui'
import { getAllPhotos, usingFallback } from '../../database/db'
import { backupFilename, buildBackup, fileStamp, harvestCSV, mergeData, parseBackup, productionCSV, txCSV, type ParsedBackup } from '../../database/backup'
import { speciesName } from '../../data/species'
import { productivityByBatch, productivityByHouse } from '../../lib/finance'
import { fmtDateTime } from '../../lib/date'
import { exportFile, readFileText } from '../../services/share'
import { clearAll, getData, getPrefs, replaceData, setPrefs, useData, usePrefs } from '../../services/store'
import { toast } from '../../services/toast'
import type { Prefs } from '../../types/models'

const LABELS: Record<string, string> = {
  houses: 'Kumbung', batches: 'Batch baglog', statusRecords: 'Riwayat status', envRecords: 'Catatan kondisi', activities: 'Aktivitas jadwal', harvests: 'Catatan panen',
  transactions: 'Transaksi', journals: 'Catatan jurnal', calcHistory: 'Riwayat kalkulator', progress: 'Progres belajar', photos: 'Foto',
}
const MAX_FILE = 80 * 1024 * 1024

function localISO(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export default function DataScreen() {
  const d = useData()
  const prefs = usePrefs()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [parsed, setParsed] = useState<Extract<ParsedBackup, { ok: true }> | null>(null)
  const income = d.transactions.filter((t) => t.type === 'pemasukan')
  const spend = d.transactions.filter((t) => t.type !== 'pemasukan')

  const exportJSON = async () => {
    setBusy(true)
    try {
      const photos = await getAllPhotos().catch(() => [])
      const now = new Date()
      const b = await buildBackup(getData(), getPrefs(), photos, now)
      const msg = await exportFile(backupFilename(now), JSON.stringify(b))
      setPrefs({ lastBackupAt: now.toISOString() })
      toast(msg)
    } catch {
      toast('Cadangan gagal dibuat.', 'error')
    }
    setBusy(false)
  }
  const exportCSV = async (kind: 'panen' | 'pengeluaran' | 'pemasukan' | 'produksi-batch' | 'produksi-kumbung') => {
    const g = getData()
    let text: string
    if (kind === 'panen') text = harvestCSV(g.harvests, speciesName)
    else if (kind === 'pengeluaran') text = txCSV(g.transactions.filter((t) => t.type !== 'pemasukan'))
    else if (kind === 'pemasukan') text = txCSV(g.transactions.filter((t) => t.type === 'pemasukan'))
    else if (kind === 'produksi-batch') text = productionCSV(productivityByBatch(g.harvests, g.batches), 'Batch')
    else {
      const bags = (id: string) => g.batches.filter((b) => b.houseId === id).reduce((a, b) => a + b.total, 0)
      text = productionCSV(productivityByHouse(g.harvests, g.houses, bags), 'Kumbung')
    }
    try {
      toast(await exportFile(`budidaya-jamur-${kind}-${fileStamp()}.csv`, text, 'text/csv'))
    } catch {
      toast('Berkas gagal dibuat.', 'error')
    }
  }
  const pick = async (f: File | undefined) => {
    if (!f) return
    if (f.size > MAX_FILE) return toast('Berkas terlalu besar untuk sebuah cadangan.', 'error')
    try {
      const r = parseBackup(await readFileText(f))
      if (!r.ok) return toast(r.error, 'error')
      setParsed(r)
    } catch {
      toast('Berkas tidak dapat dibaca.', 'error')
    }
  }
  const apply = async (mode: 'merge' | 'replace') => {
    if (!parsed) return
    if (mode === 'replace' && !(await confirmDialog({ title: 'Ganti semua data?', text: 'Semua data di aplikasi ini akan dihapus dan diganti dengan isi cadangan. Tindakan ini tidak bisa dibatalkan.', confirm: 'Ganti data', danger: true }))) return
    setBusy(true)
    let ok: boolean
    if (mode === 'replace') ok = await replaceData(parsed.data, parsed.photos)
    else {
      const existing = await getAllPhotos().catch(() => [])
      const ids = new Set(parsed.photos.map((p) => p.id))
      ok = await replaceData(mergeData(getData(), parsed.data), [...existing.filter((p) => !ids.has(p.id)), ...parsed.photos])
    }
    setBusy(false)
    if (!ok) return toast('Pemulihan gagal. Data Anda tidak berubah.', 'error')
    if (mode === 'replace') {
      const pr = parsed.preferences
      const patch: Partial<Prefs> = {}
      if (typeof pr.name === 'string') patch.name = pr.name
      if (pr.theme) patch.theme = pr.theme
      if (pr.fontSize) patch.fontSize = pr.fontSize
      if (pr.weightUnit) patch.weightUnit = pr.weightUnit
      if (typeof pr.customUnitName === 'string') patch.customUnitName = pr.customUnitName
      if (typeof pr.customUnitGrams === 'number') patch.customUnitGrams = pr.customUnitGrams
      if (typeof pr.defaultPricePerKg === 'number') patch.defaultPricePerKg = pr.defaultPricePerKg
      setPrefs(patch)
    }
    setParsed(null)
    toast(mode === 'replace' ? 'Cadangan dipulihkan' : 'Cadangan digabungkan')
  }
  const wipe = async () => {
    if (!(await confirmDialog({ title: 'Hapus semua data?', text: 'Semua kumbung, batch, panen, keuangan, jadwal, jurnal, dan foto akan dihapus permanen dari perangkat ini. Buat cadangan dulu jika masih diperlukan.', confirm: 'Hapus semua', danger: true }))) return
    if (!(await confirmDialog({ title: 'Yakin?', text: 'Ini langkah terakhir. Data yang dihapus tidak bisa dikembalikan.', confirm: 'Ya, hapus', danger: true }))) return
    const ok = await clearAll()
    toast(ok ? 'Semua data dihapus' : 'Gagal menghapus data', ok ? undefined : 'error')
  }

  return (
    <Page title="Cadangan & ekspor" back>
      {usingFallback() && (
        <Notice tone="warn" className="mb-4" icon={<AlertTriangle size={18} />}>
          Database perangkat tidak tersedia, jadi aplikasi memakai penyimpanan terbatas dan tidak bisa menyimpan foto. Buat cadangan secara rutin.
        </Notice>
      )}
      <Notice tone="tip" className="mb-5" icon={<ShieldCheck size={18} />}>
        Semua data hanya tersimpan di perangkat ini. Tidak ada server atau akun, jadi cadangan adalah satu-satunya cara memindahkan data ke ponsel lain.
      </Notice>

      <Section title="Cadangan lengkap (JSON)">
        <Card>
          <p className="text-sm text-muted">Satu berkas berisi kumbung, batch, riwayat status, kondisi, jadwal, panen, keuangan, jurnal beserta foto, riwayat kalkulator, dan progres belajar.</p>
          <p className="mt-2 text-sm">Cadangan terakhir: <b>{prefs.lastBackupAt ? fmtDateTime(localISO(prefs.lastBackupAt)) : 'belum pernah'}</b></p>
          <Button variant="primary" className="mt-3 w-full" icon={<FileJson size={18} />} onClick={exportJSON} disabled={busy}>Buat cadangan sekarang</Button>
          <p className="mt-2 text-xs text-muted">Di Android, berkas disimpan di folder Documents dan lembar bagikan dibuka agar bisa dikirim ke Drive, WhatsApp, atau email.</p>
        </Card>
      </Section>

      <Section title="Pulihkan dari cadangan">
        <Card>
          <p className="text-sm text-muted">Pilih berkas cadangan dari aplikasi ini. Isinya diperiksa dulu sebelum ada yang berubah, lalu Anda memilih untuk menggabungkan atau mengganti data.</p>
          <Button className="mt-3 w-full" icon={<Upload size={18} />} onClick={() => fileRef.current?.click()} disabled={busy}>Pilih berkas cadangan</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ''))} />
        </Card>
      </Section>

      <Section title="Ekspor tabel (CSV)">
        <Card className="flex flex-col gap-2">
          <Button icon={<FileSpreadsheet size={18} />} onClick={() => exportCSV('panen')} disabled={!d.harvests.length}>Data panen ({d.harvests.length})</Button>
          <Button icon={<FileSpreadsheet size={18} />} onClick={() => exportCSV('pengeluaran')} disabled={!spend.length}>Pengeluaran & modal ({spend.length})</Button>
          <Button icon={<FileSpreadsheet size={18} />} onClick={() => exportCSV('pemasukan')} disabled={!income.length}>Pemasukan ({income.length})</Button>
          <Button icon={<FileSpreadsheet size={18} />} onClick={() => exportCSV('produksi-batch')} disabled={!d.harvests.length}>Statistik produksi per batch</Button>
          <Button icon={<FileSpreadsheet size={18} />} onClick={() => exportCSV('produksi-kumbung')} disabled={!d.harvests.length}>Statistik produksi per kumbung</Button>
          <p className="text-xs text-muted">CSV bisa dibuka di Excel, Google Sheets, atau WPS. Berkas ini untuk dibaca, bukan untuk pemulihan.</p>
        </Card>
      </Section>

      <Section title="Zona berbahaya">
        <Card>
          <p className="text-sm text-muted">Menghapus semua data budidaya dari perangkat ini. Konten edukasi tetap ada.</p>
          <Button variant="danger" className="mt-3 w-full" icon={<Trash2 size={18} />} onClick={wipe}>Hapus semua data</Button>
        </Card>
      </Section>

      <Sheet open={!!parsed} onClose={() => setParsed(null)} title="Cadangan valid">
        {parsed && (
          <>
            {parsed.exportedAt && <p className="mb-2 text-sm text-muted">Dibuat {fmtDateTime(localISO(parsed.exportedAt))}</p>}
            <ul className="mb-3 grid grid-cols-1 gap-y-1 text-sm sm:grid-cols-2 sm:gap-x-4">
              {Object.entries(parsed.counts).filter(([, v]) => v > 0).map(([k, v]) => (
                <li key={k} className="flex justify-between gap-3"><span className="text-muted">{LABELS[k] ?? k}</span><span className="tabular-nums">{v}</span></li>
              ))}
            </ul>
            {Object.values(parsed.counts).every((v) => !v) && <Notice className="mb-3">Cadangan ini kosong.</Notice>}
            {parsed.dropped > 0 && <Notice tone="warn" className="mb-3">{parsed.dropped} data rusak atau tidak lengkap akan dilewati.</Notice>}
            <div className="flex flex-col gap-2">
              <Button variant="primary" onClick={() => apply('merge')} disabled={busy}>Gabungkan dengan data saya</Button>
              <p className="-mt-1 text-xs text-muted">Menambah yang belum ada. Jika data yang sama ada di keduanya, versi yang lebih baru dipakai.</p>
              <Button variant="danger" onClick={() => apply('replace')} disabled={busy}>Ganti semua data saya</Button>
            </div>
          </>
        )}
      </Sheet>
    </Page>
  )
}

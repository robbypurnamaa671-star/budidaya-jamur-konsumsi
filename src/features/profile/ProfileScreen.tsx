import { BookOpenCheck, CalendarCheck, Database, Heart, History, Info, Layers, NotebookPen, Pencil, Scale, Settings, Warehouse, Wallet, Wheat } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { AppMark } from '../../components/art'
import { Button, Card, Input, Label, MenuRow, Page, Section, Sheet, Stat } from '../../components/ui'
import { daysBetween, today } from '../../lib/date'
import { sumMetrics } from '../../lib/batch'
import { summarize } from '../../lib/finance'
import { fmtNum, fmtPct, fmtRp, fmtWeight } from '../../lib/format'
import { setPrefs, useData, usePrefs } from '../../services/store'
import { toast } from '../../services/toast'
import { LESSONS } from '../../data/guide'

export default function ProfileScreen() {
  const nav = useNavigate()
  const d = useData()
  const prefs = usePrefs()
  const [edit, setEdit] = useState(false)
  const [name, setName] = useState(prefs.name)
  const activeBatches = d.batches.filter((b) => !b.archived)
  const m = sumMetrics(d.batches)
  const fin = summarize(d.transactions, d.harvests)
  const harvestG = d.harvests.reduce((a, h) => a + h.grams, 0)
  const doneActs = d.activities.filter((a) => a.done).length
  const lessonsRead = d.progress.filter((p) => p.read && p.id.startsWith('materi:')).length
  const favs = d.progress.filter((p) => p.favorite).length
  const backupAge = prefs.lastBackupAt ? daysBetween(prefs.lastBackupAt.slice(0, 10), today()) : null
  const hasData = d.houses.length + d.batches.length + d.harvests.length + d.transactions.length + d.journals.length > 0

  const saveName = () => {
    setPrefs({ name: name.trim().slice(0, 40) })
    setEdit(false)
    toast('Nama disimpan')
  }

  return (
    <Page title="Profil">
      <div className="hero relative mb-5 overflow-hidden rounded-3xl p-5 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15"><AppMark size={44} /></div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-white/75">Pembudidaya</p>
            <p className="font-display truncate text-2xl font-semibold">{prefs.name || 'Tanpa nama'}</p>
            <p className="text-xs text-white/75">Data tersimpan di perangkat ini, tanpa akun.</p>
          </div>
          <button type="button" aria-label="Ubah nama" onClick={() => (setName(prefs.name), setEdit(true))} className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><Pencil size={18} /></button>
        </div>
      </div>

      <Section title="Statistik budidaya">
        <div className="grid grid-cols-2 gap-3">
          <Stat icon={<Warehouse size={14} />} label="Kumbung" value={fmtNum(d.houses.filter((h) => !h.archived).length)} sub={`${d.houses.length} total`} />
          <Stat icon={<Layers size={14} />} label="Batch aktif" value={fmtNum(activeBatches.length)} sub={`${fmtNum(m.total)} baglog tercatat`} />
          <Stat icon={<Wheat size={14} />} label="Total panen" value={fmtWeight(harvestG)} sub={`${d.harvests.length} kali panen`} />
          <Stat icon={<Scale size={14} />} label="Keberhasilan baglog" value={m.total ? fmtPct(m.successPct) : '—'} sub={m.total ? `${fmtNum(m.contaminated)} kontaminasi` : 'Belum ada batch'} />
          <Stat icon={<CalendarCheck size={14} />} label="Aktivitas selesai" value={fmtNum(doneActs)} sub={`${d.activities.length - doneActs} belum selesai`} />
          <Stat icon={<NotebookPen size={14} />} label="Catatan jurnal" value={fmtNum(d.journals.length)} />
          <Stat icon={<BookOpenCheck size={14} />} label="Materi dibaca" value={`${lessonsRead}/${LESSONS.length}`} sub={`${favs} favorit`} />
          <Stat icon={<Wallet size={14} />} label="Laba bersih" value={<span className={fin.net < 0 ? 'text-danger' : ''}>{fmtRp(fin.net)}</span>} sub="Pemasukan − pengeluaran" />
        </div>
      </Section>

      {hasData && (backupAge === null || backupAge >= 14) && (
        <Card className="mb-6 border-brown/40 bg-brown-soft/50">
          <p className="text-sm font-semibold">{backupAge === null ? 'Belum pernah membuat cadangan' : `Cadangan terakhir ${backupAge} hari lalu`}</p>
          <p className="mt-1 text-sm text-muted">Data hanya ada di perangkat ini. Simpan cadangan agar aman jika ponsel hilang atau aplikasi dihapus.</p>
          <Button size="sm" variant="primary" className="mt-3" onClick={() => nav('/profil/data')}>Buat cadangan</Button>
        </Card>
      )}

      <Section title="Menu">
        <Card className="divide-y divide-line/60 overflow-hidden p-0">
          <MenuRow icon={<Settings size={20} />} title="Pengaturan" sub="Tema, ukuran huruf, pengingat, satuan" onClick={() => nav('/profil/pengaturan')} />
          <MenuRow icon={<Database size={20} />} title="Cadangan & ekspor" sub={prefs.lastBackupAt ? `Cadangan terakhir ${new Date(prefs.lastBackupAt).toLocaleDateString('id-ID')}` : 'Cadangkan, pulihkan, CSV'} onClick={() => nav('/profil/data')} />
          <MenuRow icon={<History size={20} />} title="Riwayat aktivitas" sub="Semua yang baru dicatat" onClick={() => nav('/profil/riwayat')} />
          <MenuRow icon={<Heart size={20} />} title="Favorit" sub="Materi, jenis jamur, dan tips tersimpan" onClick={() => nav('/belajar/favorit')} />
          <MenuRow icon={<Info size={20} />} title="Tentang aplikasi" sub="Privasi, batasan, dan catatan penting" onClick={() => nav('/profil/tentang')} />
        </Card>
      </Section>

      <Sheet open={edit} onClose={() => setEdit(false)} title="Nama Anda" footer={<Button variant="primary" className="w-full" onClick={saveName}>Simpan</Button>}>
        <Label label="Nama panggilan (opsional)" hint="Hanya untuk sapaan di beranda. Tidak dikirim ke mana pun.">
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Contoh: Pak Budi" autoFocus onKeyDown={(e) => e.key === 'Enter' && saveName()} />
        </Label>
      </Sheet>
    </Page>
  )
}

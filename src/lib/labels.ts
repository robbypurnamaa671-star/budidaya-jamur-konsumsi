import type { ActivityType, AirFlow, BagStatus, HouseCondition, LightLevel, MediaCondition, Priority, Quality, TxType } from '../types/models'

export type Tone = 'muted' | 'accent' | 'brown' | 'sage' | 'warn' | 'danger' | 'good'

export const BAG_STATUS: Record<BagStatus, { label: string; short: string; tone: Tone; hint: string; color: string }> = {
  persiapan: { label: 'Persiapan Media', short: 'Persiapan', tone: 'muted', hint: 'Media sedang dicampur dan dibungkus.', color: '#B9A68A' },
  sterilisasi: { label: 'Sterilisasi', short: 'Sterilisasi', tone: 'brown', hint: 'Baglog dikukus/disterilkan untuk membunuh mikroba lain.', color: '#8B6848' },
  inokulasi: { label: 'Inokulasi', short: 'Inokulasi', tone: 'brown', hint: 'Bibit jamur baru dimasukkan ke baglog.', color: '#A9825C' },
  inkubasi: { label: 'Inkubasi', short: 'Inkubasi', tone: 'sage', hint: 'Miselium sedang tumbuh menyelimuti media.', color: '#A7BFA3' },
  siap: { label: 'Siap Produksi', short: 'Siap', tone: 'accent', hint: 'Miselium penuh; baglog siap dibuka.', color: '#5FA97F' },
  produksi: { label: 'Produksi', short: 'Produksi', tone: 'good', hint: 'Baglog sedang menghasilkan jamur.', color: '#2E8B57' },
  'tidak-produktif': { label: 'Tidak Produktif', short: 'Tdk produktif', tone: 'warn', hint: 'Baglog sudah tidak menghasilkan (afkir).', color: '#C49A3A' },
  kontaminasi: { label: 'Terkena Kontaminasi', short: 'Kontaminasi', tone: 'danger', hint: 'Media ditumbuhi jamur/mikroba lain.', color: '#C0504D' },
  selesai: { label: 'Selesai', short: 'Selesai', tone: 'muted', hint: 'Siklus batch telah selesai.', color: '#7C8A80' },
}

export const ACTIVE_STATUSES: BagStatus[] = ['persiapan', 'sterilisasi', 'inokulasi', 'inkubasi', 'siap', 'produksi']

export const HOUSE_CONDITION: Record<HouseCondition, { label: string; tone: Tone }> = {
  baik: { label: 'Baik', tone: 'good' },
  'perlu-perbaikan': { label: 'Perlu perbaikan', tone: 'warn' },
  'sedang-dibersihkan': { label: 'Sedang dibersihkan', tone: 'sage' },
  'tidak-aktif': { label: 'Tidak aktif', tone: 'muted' },
}

export const ACTIVITY: Record<ActivityType, { label: string; defaultTitle: string }> = {
  'persiapan-media': { label: 'Persiapan media', defaultTitle: 'Menyiapkan media tanam' },
  sterilisasi: { label: 'Sterilisasi', defaultTitle: 'Sterilisasi baglog' },
  inokulasi: { label: 'Inokulasi', defaultTitle: 'Inokulasi bibit' },
  'cek-inkubasi': { label: 'Pemeriksaan inkubasi', defaultTitle: 'Memeriksa baglog inkubasi' },
  kelembapan: { label: 'Pengaturan kelembapan', defaultTitle: 'Pengabutan & cek kelembapan' },
  'cek-kontaminasi': { label: 'Pemeriksaan kontaminasi', defaultTitle: 'Memeriksa kontaminasi' },
  perawatan: { label: 'Perawatan kumbung', defaultTitle: 'Perawatan kumbung' },
  panen: { label: 'Pemanenan', defaultTitle: 'Memanen jamur' },
  pembersihan: { label: 'Pembersihan kumbung', defaultTitle: 'Membersihkan kumbung' },
  lainnya: { label: 'Lainnya', defaultTitle: '' },
}

export const PRIORITY: Record<Priority, { label: string; tone: Tone }> = {
  rendah: { label: 'Rendah', tone: 'muted' },
  sedang: { label: 'Sedang', tone: 'brown' },
  tinggi: { label: 'Tinggi', tone: 'danger' },
}

export const QUALITY: Record<Quality, { label: string; hint: string }> = {
  A: { label: 'Grade A', hint: 'Segar, utuh, ukuran seragam' },
  B: { label: 'Grade B', hint: 'Sedikit cacat/ukuran beragam' },
  C: { label: 'Grade C', hint: 'Kecil/rusak, untuk olahan' },
}

export const AIRFLOW: Record<AirFlow, string> = { baik: 'Baik', cukup: 'Cukup', kurang: 'Kurang/pengap' }
export const LIGHT: Record<LightLevel, string> = { gelap: 'Gelap', redup: 'Redup', cukup: 'Cukup', terang: 'Terang' }
export const MEDIA: Record<MediaCondition, string> = { normal: 'Normal', 'terlalu-basah': 'Terlalu basah', 'terlalu-kering': 'Terlalu kering', bermasalah: 'Bermasalah' }

export interface Category {
  id: string
  label: string
  group?: 'produksi' | 'operasional'
}

export const TX_CATEGORIES: Record<TxType, Category[]> = {
  modal: [
    { id: 'kumbung', label: 'Pembangunan/sewa kumbung' },
    { id: 'peralatan-awal', label: 'Peralatan awal (drum, rak, dll.)' },
    { id: 'modal-lain', label: 'Modal awal lainnya' },
  ],
  pengeluaran: [
    { id: 'serbuk-kayu', label: 'Serbuk kayu', group: 'produksi' },
    { id: 'dedak', label: 'Dedak', group: 'produksi' },
    { id: 'kapur', label: 'Kapur', group: 'produksi' },
    { id: 'bibit', label: 'Bibit jamur', group: 'produksi' },
    { id: 'plastik', label: 'Plastik baglog', group: 'produksi' },
    { id: 'cincin', label: 'Cincin & penutup baglog', group: 'produksi' },
    { id: 'sterilisasi', label: 'Biaya sterilisasi (bahan bakar)', group: 'produksi' },
    { id: 'tenaga-kerja', label: 'Tenaga kerja', group: 'produksi' },
    { id: 'baglog-jadi', label: 'Pembelian baglog jadi', group: 'produksi' },
    { id: 'air', label: 'Air', group: 'operasional' },
    { id: 'listrik', label: 'Listrik', group: 'operasional' },
    { id: 'perawatan', label: 'Perawatan kumbung', group: 'operasional' },
    { id: 'peralatan', label: 'Peralatan', group: 'operasional' },
    { id: 'transportasi', label: 'Transportasi', group: 'operasional' },
    { id: 'kemasan', label: 'Kemasan', group: 'operasional' },
    { id: 'pemasaran', label: 'Biaya pemasaran', group: 'operasional' },
    { id: 'lainnya', label: 'Biaya lainnya', group: 'operasional' },
  ],
  pemasukan: [
    { id: 'jamur-segar', label: 'Penjualan jamur segar' },
    { id: 'jamur-olahan', label: 'Penjualan jamur olahan' },
    { id: 'baglog', label: 'Penjualan baglog' },
    { id: 'bibit', label: 'Penjualan bibit' },
    { id: 'sampingan', label: 'Produk sampingan lainnya' },
  ],
}

export const TX_TYPE: Record<TxType, { label: string; tone: Tone }> = {
  modal: { label: 'Modal awal', tone: 'brown' },
  pengeluaran: { label: 'Pengeluaran', tone: 'danger' },
  pemasukan: { label: 'Pemasukan', tone: 'good' },
}

export function categoryLabel(type: TxType, id: string): string {
  return TX_CATEGORIES[type].find((c) => c.id === id)?.label ?? 'Lainnya'
}

export function categoryGroup(type: TxType, id: string) {
  return TX_CATEGORIES[type].find((c) => c.id === id)?.group
}

export const JOURNAL_TAGS = ['Aktivitas harian', 'Kondisi kumbung', 'Miselium', 'Masalah', 'Pemeriksaan', 'Perawatan', 'Panen', 'Pengalaman', 'Evaluasi']

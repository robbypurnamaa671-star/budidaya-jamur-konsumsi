import { ShieldCheck, TriangleAlert, WifiOff } from 'lucide-react'
import { AppMark } from '../../components/art'
import { BulletList } from '../../components/common'
import { Card, Notice, Page, Section } from '../../components/ui'
import { SAFETY_NOTE } from '../../data/problems'

export const APP_VERSION = '1.0.0'

const LIMITS = [
  'Semua angka kalkulator, simulasi usaha, dan perkiraan jadwal panen adalah estimasi dari asumsi umum, bukan jaminan hasil.',
  'Rentang suhu dan kelembapan setiap jenis jamur adalah acuan umum. Kondisi lokal, strain bibit, dan musim dapat membuat angka idealnya berbeda.',
  'Aplikasi tidak membaca sensor apa pun. Suhu dan kelembapan diisi manual dari termometer/higrometer Anda sendiri.',
  'Panduan masalah dan kontaminasi bukan diagnosis. Satu gejala bisa punya banyak penyebab; periksa langsung dan tanyakan penyuluh atau pembudidaya berpengalaman bila ragu.',
  'Data hanya tersimpan di perangkat ini. Jika aplikasi dihapus atau data aplikasi dibersihkan tanpa cadangan, data hilang.',
  'Notifikasi pengingat bergantung pada pengaturan Android (penghemat baterai, izin notifikasi). Beberapa merek ponsel dapat menunda notifikasi.',
  'Harga, biaya, dan peluang pasar berbeda di setiap daerah. Lakukan survei pasar sendiri sebelum memperbesar usaha.',
]

export default function AboutScreen() {
  return (
    <Page title="Tentang aplikasi" back>
      <div className="mb-6 flex flex-col items-center text-center">
        <AppMark size={72} />
        <h2 className="font-display mt-3 text-2xl font-semibold">Budidaya Jamur Konsumsi</h2>
        <p className="text-sm text-muted">Versi {APP_VERSION}</p>
        <p className="mt-2 max-w-sm text-sm text-muted">Panduan belajar dan pencatatan budidaya jamur konsumsi, dari baglog sampai panen dan keuangan usaha.</p>
      </div>
      <Section title="Privasi">
        <Card>
          <div className="flex gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-accent-strong" size={20} /><p className="text-sm">Tanpa akun, tanpa iklan, tanpa analitik, tanpa pelacakan. Semua data disimpan di memori perangkat dan tidak dikirim ke server mana pun.</p></div>
          <div className="mt-3 flex gap-3"><WifiOff className="mt-0.5 shrink-0 text-accent-strong" size={20} /><p className="text-sm">Berfungsi penuh tanpa internet. Aplikasi Android ini bahkan tidak meminta izin akses internet.</p></div>
        </Card>
      </Section>
      <Section title="Keamanan pangan">
        <Notice tone="warn" icon={<TriangleAlert size={18} />}>{SAFETY_NOTE}</Notice>
      </Section>
      <Section title="Batasan yang perlu diketahui">
        <Card><BulletList items={LIMITS} tone="brown" /></Card>
      </Section>
      <Section title="Izin yang dipakai">
        <Card>
          <BulletList items={['Notifikasi: hanya untuk pengingat jadwal yang Anda aktifkan sendiri.', 'Pemilih berkas/galeri: untuk memilih foto jurnal dan berkas cadangan. Aplikasi tidak meminta izin kamera atau penyimpanan.']} />
        </Card>
      </Section>
      <p className="pb-4 text-center text-xs text-muted">Konten edukasi disusun dari praktik umum budidaya jamur di Indonesia. Selalu sesuaikan dengan kondisi setempat.</p>
    </Page>
  )
}

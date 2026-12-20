import { BellRing } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NumberInput, Card, Label, Notice, Page, Section, Segmented, Toggle, Input, Button } from '../../components/ui'
import { MoneyInput, moneyVal } from '../../components/common'
import { ensurePermission, notificationsSupported, permissionState } from '../../services/notifications'
import { setPrefs, usePrefs } from '../../services/store'
import { toast } from '../../services/toast'
import { fmtNum } from '../../lib/format'

export default function SettingsScreen() {
  const p = usePrefs()
  const [perm, setPerm] = useState<'granted' | 'denied' | 'prompt' | 'unsupported'>('unsupported')
  const [price, setPrice] = useState(p.defaultPricePerKg ? p.defaultPricePerKg.toLocaleString('id-ID') : '')
  const [unitName, setUnitName] = useState(p.customUnitName)
  const [unitKg, setUnitKg] = useState(String(p.customUnitGrams / 1000).replace('.', ','))
  useEffect(() => {
    permissionState().then(setPerm)
  }, [p.remindersOn])

  const toggleReminders = async (on: boolean) => {
    if (on && notificationsSupported()) {
      const ok = await ensurePermission()
      setPerm(await permissionState())
      if (!ok) {
        toast('Izin notifikasi ditolak. Aktifkan dari pengaturan Android.', 'error')
        return
      }
    }
    setPrefs({ remindersOn: on })
    toast(on ? 'Pengingat aktif' : 'Pengingat dimatikan')
  }
  const saveUnit = () => {
    const kg = Number(unitKg.replace(',', '.'))
    if (!unitName.trim() || !(kg > 0) || kg > 1000) return toast('Isi nama satuan dan beratnya (lebih dari 0 kg).', 'error')
    setPrefs({ customUnitName: unitName.trim().slice(0, 20), customUnitGrams: Math.round(kg * 1000) })
    toast('Satuan disimpan')
  }

  return (
    <Page title="Pengaturan" back>
      <Section title="Tampilan">
        <Card>
          <Label label="Tema" group>
            <Segmented value={p.theme} onChange={(theme) => setPrefs({ theme })} options={[{ value: 'system', label: 'Ikuti sistem' }, { value: 'light', label: 'Terang' }, { value: 'dark', label: 'Gelap' }]} />
          </Label>
          <Label label="Ukuran huruf" group>
            <Segmented value={p.fontSize} onChange={(fontSize) => setPrefs({ fontSize })} options={[{ value: 'small', label: 'Kecil' }, { value: 'normal', label: 'Normal' }, { value: 'large', label: 'Besar' }]} />
          </Label>
          <Toggle checked={p.reduceMotion} onChange={(reduceMotion) => setPrefs({ reduceMotion })} label="Kurangi animasi" hint="Transisi layar dibuat seminimal mungkin" />
        </Card>
      </Section>

      <Section title="Pengingat">
        <Card>
          <Toggle checked={p.remindersOn} onChange={toggleReminders} label="Notifikasi pengingat" hint="Hanya untuk aktivitas jadwal yang Anda beri tanda “ingatkan saya”" />
          {!notificationsSupported() && <Notice className="mt-2">Notifikasi hanya bekerja di aplikasi Android. Di browser, jadwal tetap tampil di Beranda dan Kalender.</Notice>}
          {notificationsSupported() && p.remindersOn && perm === 'denied' && <Notice tone="warn" className="mt-2" icon={<BellRing size={18} />}>Izin notifikasi sedang ditolak. Buka Pengaturan Android → Aplikasi → Budidaya Jamur Konsumsi → Notifikasi.</Notice>}
          <p className="mt-2 text-xs text-muted">Pengingat dijadwalkan di perangkat, tanpa internet. Paling banyak satu notifikasi per aktivitas.</p>
        </Card>
      </Section>

      <Section title="Panen & harga">
        <Card>
          <Label label="Satuan bawaan saat mencatat panen" group>
            <Segmented value={p.weightUnit} onChange={(weightUnit) => setPrefs({ weightUnit })} options={[{ value: 'kg', label: 'Kilogram (kg)' }, { value: 'g', label: 'Gram (g)' }]} />
          </Label>
          <Label label="Harga jual bawaan per kg" hint="Terisi otomatis di form panen. Kosongkan jika harga sering berubah.">
            <MoneyInput value={price} onChange={setPrice} />
          </Label>
          <Button size="sm" onClick={() => (setPrefs({ defaultPricePerKg: moneyVal(price) }), toast('Harga bawaan disimpan'))}>Simpan harga</Button>
          <div className="my-4 border-t border-line/60" />
          <p className="mb-2 text-sm font-medium">Satuan sendiri</p>
          <p className="mb-3 text-xs text-muted">Untuk mencatat panen dengan wadah yang biasa dipakai, misalnya keranjang atau plastik. Saat ini: 1 {p.customUnitName} = {fmtNum(p.customUnitGrams / 1000, 2)} kg.</p>
          <div className="grid grid-cols-2 gap-3">
            <Label label="Nama satuan"><Input value={unitName} onChange={(e) => setUnitName(e.target.value)} maxLength={20} placeholder="keranjang" /></Label>
            <Label label="Berat per satuan"><NumberInput value={unitKg} onChange={setUnitKg} unit="kg" decimal ariaLabel="Berat per satuan" /></Label>
          </div>
          <Button size="sm" onClick={saveUnit}>Simpan satuan</Button>
        </Card>
      </Section>
    </Page>
  )
}

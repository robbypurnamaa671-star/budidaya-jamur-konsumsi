import { FlaskConical, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { KeyVal, MoneyInput, moneyVal } from '../../components/common'
import { Button, Card, Label, Notice, NumberInput, Page, Section } from '../../components/ui'
import { fmtNum, fmtRp, parseNum } from '../../lib/format'
import { cx } from '../../lib/util'

const DEF = { bags: '1000', bagPrice: '2.500', yieldKg: '0,5', contam: '5', price: '15.000', opMonth: '300.000', months: '4', capital: '5.000.000' }

/** Pure simulation, exported for tests. */
export function simulate(v: { bags: number; bagPrice: number; yieldKg: number; contam: number; price: number; opMonth: number; months: number; capital: number }) {
  const bagCost = v.bags * v.bagPrice
  const good = Math.round(v.bags * (1 - v.contam / 100))
  const kg = good * v.yieldKg
  const revenue = kg * v.price
  const op = v.opMonth * v.months
  const cost = bagCost + op
  const profit = revenue - cost
  return { bagCost, good, kg, revenue, op, cost, profit, perMonth: profit / v.months, cycles: profit > 0 ? v.capital / profit : Infinity, costPerKg: kg ? cost / kg : 0 }
}

export default function SimulationScreen() {
  const [f, setF] = useState(DEF)
  const set = (k: keyof typeof DEF) => (v: string) => setF({ ...f, [k]: v })
  const n = (s: string) => {
    const x = parseNum(s)
    return Number.isFinite(x) ? x : 0
  }
  const r = simulate({ bags: n(f.bags), bagPrice: moneyVal(f.bagPrice), yieldKg: n(f.yieldKg), contam: Math.min(99, n(f.contam)), price: moneyVal(f.price), opMonth: moneyVal(f.opMonth), months: Math.max(0.5, n(f.months)), capital: moneyVal(f.capital) })
  return (
    <Page title="Simulasi Usaha" subtitle="Contoh perhitungan sederhana" back actions={<Button size="sm" variant="ghost" icon={<RotateCcw size={16} />} onClick={() => setF(DEF)}>Reset</Button>}>
      <Notice tone="warn" icon={<FlaskConical size={18} />} className="mb-4" title="SIMULASI, bukan data nyata">
        Angka awal di bawah hanyalah contoh untuk belajar menghitung. Ganti dengan harga dan pengalaman di daerah Anda. Hasil simulasi bukan jaminan keuntungan.
      </Notice>
      <Section title="Asumsi (bisa diubah)">
        <Card>
          <div className="grid grid-cols-2 gap-x-3">
            <Label label="Jumlah baglog"><NumberInput value={f.bags} onChange={set('bags')} unit="baglog" decimal={false} /></Label>
            <Label label="Harga per baglog"><MoneyInput value={f.bagPrice} onChange={set('bagPrice')} /></Label>
            <Label label="Hasil per baglog"><NumberInput value={f.yieldKg} onChange={set('yieldKg')} unit="kg" /></Label>
            <Label label="Baglog gagal"><NumberInput value={f.contam} onChange={set('contam')} unit="%" /></Label>
            <Label label="Harga jual per kg"><MoneyInput value={f.price} onChange={set('price')} /></Label>
            <Label label="Masa produksi"><NumberInput value={f.months} onChange={set('months')} unit="bulan" /></Label>
            <Label label="Biaya operasional/bulan"><MoneyInput value={f.opMonth} onChange={set('opMonth')} /></Label>
            <Label label="Modal awal (kumbung, alat)"><MoneyInput value={f.capital} onChange={set('capital')} /></Label>
          </div>
        </Card>
      </Section>
      <Section title="Hasil simulasi satu siklus">
        <Card className={cx(r.profit >= 0 ? 'border-good/30' : 'border-danger/30')}>
          <p className="text-xs text-muted">{r.profit >= 0 ? 'Perkiraan keuntungan per siklus' : 'Perkiraan kerugian per siklus'}</p>
          <p className={cx('font-display text-3xl font-semibold', r.profit < 0 && 'text-danger')}>{fmtRp(Math.abs(r.profit))}</p>
          <p className="text-sm text-muted">± {fmtRp(r.perMonth)} per bulan</p>
          <div className="mt-3 divide-y divide-line/70">
            <KeyVal k="Baglog berhasil" v={`${fmtNum(r.good, 0)} baglog`} />
            <KeyVal k="Perkiraan panen" v={`${fmtNum(r.kg, 1)} kg`} />
            <KeyVal k="Perkiraan pendapatan" v={fmtRp(r.revenue)} />
            <KeyVal k="Biaya baglog" v={fmtRp(r.bagCost)} />
            <KeyVal k="Biaya operasional" v={fmtRp(r.op)} />
            <KeyVal k="Biaya per kg jamur" v={fmtRp(r.costPerKg)} />
            <KeyVal k="Modal awal kembali dalam" v={Number.isFinite(r.cycles) ? `± ${fmtNum(r.cycles, 1)} siklus` : 'Belum kembali'} strong />
          </div>
        </Card>
      </Section>
      <Section title="Cara menghitung">
        <Card>
          <ul className="space-y-1.5 text-sm text-muted">
            <li>Baglog berhasil = jumlah × (1 − gagal %)</li>
            <li>Panen = baglog berhasil × hasil per baglog</li>
            <li>Pendapatan = panen × harga jual</li>
            <li>Biaya = jumlah baglog × harga baglog + operasional × bulan</li>
            <li>Keuntungan = pendapatan − biaya; modal awal tidak dikurangkan, melainkan dibandingkan untuk melihat lama balik modal.</li>
          </ul>
        </Card>
      </Section>
    </Page>
  )
}

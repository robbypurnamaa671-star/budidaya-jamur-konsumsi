// Offline calculators. Each one is a pure function over numeric inputs so the
// maths can be unit-tested and the screen can show the formula next to the result.
import { fmtNum, fmtPct, fmtRp, safeDiv } from './format'

export interface CalcField {
  key: string
  label: string
  unit?: string
  def: string
  hint?: string
  money?: boolean
  integer?: boolean
  min?: number
  max?: number
  options?: { value: string; label: string }[]
}

export interface CalcRow {
  label: string
  value: string
  strong?: boolean
  sub?: string
}

export interface CalcResult {
  rows: CalcRow[]
  notes?: string[]
  tone?: 'good' | 'warn' | 'danger'
  summary: string
}

export interface CalcDef {
  id: string
  title: string
  desc: string
  icon: string
  fields: CalcField[]
  compute: (v: Record<string, number>) => CalcResult | string
  formula: string[]
  assumptions: string[]
  estimate?: boolean
}

const kg = (n: number, f = 2) => `${fmtNum(n, f)} kg`

// ---------- 1. baglog needed ----------
export function baglogNeeded(v: { targetKgMonth: number; yieldKg: number; months: number; contamPct: number }) {
  const perBagMonth = v.yieldKg / v.months
  const productive = Math.ceil(v.targetKgMonth / perBagMonth)
  const make = Math.ceil(productive / (1 - v.contamPct / 100))
  return { perBagMonth, productive, make, perDayKg: v.targetKgMonth / 30 }
}

// ---------- 2. house capacity ----------
export function houseCapacity(v: { length: number; width: number; rackDepth: number; aisle: number; endMargin: number; tiers: number; method: number; stack: number; diameterCm: number; bagLengthCm: number }) {
  const racks = Math.max(0, Math.floor((v.width + v.aisle) / (v.rackDepth + v.aisle)))
  const rackLen = Math.max(0, v.length - v.endMargin)
  const d = v.diameterCm / 100
  const along = Math.floor(rackLen / d)
  // method 1 = rebah (horizontal, mouth to the aisle), 2 = berdiri (vertical)
  const rows = v.method === 1 ? Math.max(1, Math.floor(v.rackDepth / (v.bagLengthCm / 100))) : Math.max(1, Math.floor(v.rackDepth / d))
  const layers = v.method === 1 ? v.stack : 1
  const perTier = along * rows * layers
  const total = perTier * v.tiers * racks
  return { racks, rackLen, along, rows, layers, perTier, total, perM2: safeDiv(total, v.length * v.width) }
}

// ---------- 3. media ----------
export function mediaNeeded(v: { bags: number; bagKg: number; moisturePct: number; rawMoisturePct: number; sawdust: number; bran: number; lime: number; extraPct: number }) {
  const wet = v.bags * v.bagKg * (1 + v.extraPct / 100)
  const dry = wet * (1 - v.moisturePct / 100)
  const raw = dry / (1 - v.rawMoisturePct / 100)
  const parts = v.sawdust + v.bran + v.lime
  const share = (p: number) => safeDiv(raw * p, parts)
  const water = wet - raw
  return { wet, dry, raw, sawdust: share(v.sawdust), bran: share(v.bran), lime: share(v.lime), water }
}

// ---------- 4. production cost ----------
export function productionCost(v: { bags: number; media: number; spawnBottles: number; spawnPrice: number; plasticPerBag: number; fuel: number; labor: number; other: number; buyPrice: number }) {
  const spawn = v.spawnBottles * v.spawnPrice
  const plastic = v.plasticPerBag * v.bags
  const total = v.media + spawn + plastic + v.fuel + v.labor + v.other
  const perBag = safeDiv(total, v.bags)
  return { spawn, plastic, total, perBag, vsBuy: v.buyPrice > 0 ? (v.buyPrice - perBag) * v.bags : 0 }
}

// ---------- 5. harvest estimate ----------
export function harvestEstimate(v: { bags: number; yieldG: number; contamPct: number; months: number; price: number }) {
  const good = Math.round(v.bags * (1 - v.contamPct / 100))
  const totalKg = (good * v.yieldG) / 1000
  return { good, totalKg, perMonth: safeDiv(totalKg, v.months), perDay: safeDiv(totalKg, v.months * 30), value: totalKg * v.price }
}

// ---------- 6. selling price ----------
export function sellingPrice(v: { cost: number; kgTotal: number; shrinkPct: number; marginPct: number; packG: number; packCost: number }) {
  const sellable = v.kgTotal * (1 - v.shrinkPct / 100)
  const costPerKg = safeDiv(v.cost, sellable)
  const pricePerKg = costPerKg / (1 - v.marginPct / 100)
  const pack = v.packG > 0 ? (pricePerKg * v.packG) / 1000 + v.packCost / (1 - v.marginPct / 100) : 0
  return { sellable, costPerKg, pricePerKg, pack, markupPct: safeDiv(pricePerKg - costPerKg, costPerKg) * 100 }
}

// ---------- 7. profit ----------
export function profit(v: { kgSold: number; price: number; other: number; production: number; operational: number; extra: number }) {
  const revenue = v.kgSold * v.price + v.other
  const cost = v.production + v.operational + v.extra
  const net = revenue - cost
  return { revenue, cost, net, marginPct: safeDiv(net, revenue) * 100, bepKg: v.price > 0 ? Math.max(0, (cost - v.other) / v.price) : 0 }
}

// ---------- 8. contamination rate ----------
export function contaminationRate(v: { total: number; contaminated: number }) {
  const pct = safeDiv(v.contaminated, v.total) * 100
  const level = pct < 5 ? 'good' : pct <= 10 ? 'warn' : 'danger'
  return { pct, healthy: v.total - v.contaminated, level: level as 'good' | 'warn' | 'danger' }
}

// ---------- 9. productivity ----------
export function bagProductivity(v: { harvestKg: number; bags: number; bagKg: number; moisturePct: number }) {
  const perBag = safeDiv(v.harvestKg * 1000, v.bags)
  const drySubstrate = v.bags * v.bagKg * (1 - v.moisturePct / 100)
  const be = safeDiv(v.harvestKg, drySubstrate) * 100
  return { perBag, drySubstrate, be, perKgMedia: safeDiv(v.harvestKg * 1000, v.bags * v.bagKg) }
}

const pct = (key: string, label: string, def: string, hint?: string): CalcField => ({ key, label, unit: '%', def, hint, min: 0, max: 99 })

export const CALCULATORS: CalcDef[] = [
  {
    id: 'kebutuhan-baglog',
    title: 'Kebutuhan Baglog',
    desc: 'Berapa baglog untuk target panen per bulan',
    icon: 'boxes',
    estimate: true,
    fields: [
      { key: 'targetKgMonth', label: 'Target panen per bulan', unit: 'kg', def: '100', min: 0.1 },
      { key: 'yieldKg', label: 'Hasil total per baglog selama masa produksi', unit: 'kg', def: '0,5', hint: 'Jamur tiram dari baglog ±1–1,2 kg umumnya 0,4–0,7 kg. Pakai angka pengalaman Anda.', min: 0.01 },
      { key: 'months', label: 'Lama masa produksi per baglog', unit: 'bulan', def: '4', min: 0.5, max: 24 },
      pct('contamPct', 'Cadangan untuk kontaminasi/gagal', '10'),
    ],
    compute: (v) => {
      const r = baglogNeeded(v as never)
      return {
        rows: [
          { label: 'Baglog yang perlu disiapkan', value: `${fmtNum(r.make, 0)} baglog`, strong: true },
          { label: 'Baglog produktif yang dibutuhkan', value: `${fmtNum(r.productive, 0)} baglog` },
          { label: 'Hasil per baglog per bulan', value: kg(r.perBagMonth, 3) },
          { label: 'Rata-rata panen per hari', value: kg(r.perDayKg) },
        ],
        notes: ['Agar panen stabil setiap bulan, isi kumbung secara bertahap (misalnya per 2–4 minggu) karena baglog lama akan habis masa produksinya.'],
        summary: `${fmtNum(r.make, 0)} baglog untuk ${fmtNum(v.targetKgMonth)} kg/bulan`,
      }
    },
    formula: ['Hasil per baglog per bulan = hasil total per baglog ÷ lama produksi', 'Baglog produktif = target per bulan ÷ hasil per baglog per bulan (dibulatkan ke atas)', 'Baglog disiapkan = baglog produktif ÷ (1 − cadangan %)'],
    assumptions: ['Hasil tiap baglog dianggap merata sepanjang masa produksi.', 'Kenyataannya panen datang bergelombang (flush) dan menurun seiring umur baglog.'],
  },
  {
    id: 'kapasitas-kumbung',
    title: 'Kapasitas Kumbung',
    desc: 'Perkiraan jumlah baglog dari ukuran ruang dan rak',
    icon: 'warehouse',
    fields: [
      { key: 'length', label: 'Panjang kumbung', unit: 'm', def: '6', min: 0.5 },
      { key: 'width', label: 'Lebar kumbung', unit: 'm', def: '4', min: 0.5 },
      { key: 'method', label: 'Metode penyusunan', def: '1', options: [{ value: '1', label: 'Rebah/ditumpuk di rak (mulut ke lorong)' }, { value: '2', label: 'Berdiri di rak' }] },
      { key: 'rackDepth', label: 'Kedalaman (lebar) rak', unit: 'm', def: '0,4', min: 0.1 },
      { key: 'aisle', label: 'Lebar lorong antar rak', unit: 'm', def: '0,8', min: 0.3 },
      { key: 'endMargin', label: 'Ruang kosong di ujung (pintu, dll.)', unit: 'm', def: '0,5', min: 0 },
      { key: 'tiers', label: 'Jumlah tingkat rak', unit: 'tingkat', def: '4', integer: true, min: 1, max: 12 },
      { key: 'stack', label: 'Tumpukan per tingkat (khusus rebah)', unit: 'lapis', def: '5', integer: true, min: 1, max: 12 },
      { key: 'diameterCm', label: 'Diameter baglog', unit: 'cm', def: '10', min: 5 },
      { key: 'bagLengthCm', label: 'Panjang baglog', unit: 'cm', def: '30', min: 10 },
    ],
    compute: (v) => {
      const r = houseCapacity(v as never)
      if (!r.racks) return 'Lebar kumbung terlalu sempit untuk satu rak dan lorong. Periksa ukuran.'
      return {
        rows: [
          { label: 'Perkiraan kapasitas', value: `${fmtNum(r.total, 0)} baglog`, strong: true },
          { label: 'Jumlah rak (memanjang)', value: `${r.racks} rak × ${fmtNum(r.rackLen)} m` },
          { label: 'Baglog per tingkat per rak', value: `${fmtNum(r.perTier, 0)}`, sub: `${r.along} sepanjang rak × ${r.rows} baris × ${r.layers} lapis` },
          { label: 'Kepadatan', value: `${fmtNum(r.perM2, 0)} baglog/m² lantai` },
        ],
        notes: ['Sisakan ruang agar udara bisa mengalir dan Anda mudah memeriksa serta memanen. Kumbung yang terlalu padat lebih mudah pengap dan terkontaminasi.'],
        summary: `${fmtNum(r.total, 0)} baglog di ${fmtNum(v.length)}×${fmtNum(v.width)} m`,
      }
    },
    formula: ['Jumlah rak = ⌊(lebar + lorong) ÷ (kedalaman rak + lorong)⌋', 'Panjang rak = panjang kumbung − ruang ujung', 'Per tingkat = ⌊panjang rak ÷ diameter⌋ × baris × lapis', 'Kapasitas = per tingkat × tingkat × jumlah rak'],
    assumptions: ['Rak dipasang memanjang mengikuti panjang kumbung dengan satu lorong di antara rak.', 'Pada metode rebah, jumlah baris = kedalaman rak ÷ panjang baglog.', 'Tidak memperhitungkan tiang, jendela, atau rak yang tidak lurus.'],
  },
  {
    id: 'kebutuhan-media',
    title: 'Kebutuhan Media',
    desc: 'Serbuk kayu, dedak, kapur, dan air',
    icon: 'flask',
    fields: [
      { key: 'bags', label: 'Jumlah baglog yang dibuat', unit: 'baglog', def: '1000', integer: true, min: 1 },
      { key: 'bagKg', label: 'Berat isi per baglog (basah)', unit: 'kg', def: '1,2', min: 0.1 },
      pct('moisturePct', 'Target kadar air media', '60', 'Umumnya 55–65%. Uji kepal: digenggam tidak menetes, dibuka tidak langsung buyar.'),
      pct('rawMoisturePct', 'Kadar air bahan sebelum dicampur', '15', 'Serbuk kayu kering udara biasanya 10–20%. Serbuk basah dari penggergajian bisa lebih tinggi.'),
      { key: 'sawdust', label: 'Resep: serbuk kayu', unit: 'bagian', def: '100', min: 0 },
      { key: 'bran', label: 'Resep: dedak/bekatul', unit: 'bagian', def: '15', min: 0 },
      { key: 'lime', label: 'Resep: kapur (CaCO₃)', unit: 'bagian', def: '2', min: 0 },
      pct('extraPct', 'Cadangan bahan (tercecer, dll.)', '5'),
    ],
    compute: (v) => {
      if (v.sawdust + v.bran + v.lime <= 0) return 'Isi setidaknya satu bahan resep.'
      if (v.rawMoisturePct >= v.moisturePct) return 'Kadar air bahan sudah setara/lebih tinggi dari target, jadi tidak perlu tambahan air. Turunkan kadar air bahan atau naikkan target.'
      const r = mediaNeeded(v as never)
      return {
        rows: [
          { label: 'Serbuk kayu', value: kg(r.sawdust, 1), strong: true },
          { label: 'Dedak/bekatul', value: kg(r.bran, 1), strong: true },
          { label: 'Kapur', value: kg(r.lime, 1), strong: true },
          { label: 'Air yang ditambahkan', value: `± ${fmtNum(r.water, 0)} liter`, strong: true },
          { label: 'Total media basah', value: kg(r.wet, 1) },
          { label: 'Plastik baglog', value: `${fmtNum(v.bags, 0)} lembar + cadangan` },
        ],
        notes: ['Tambahkan air sedikit demi sedikit sambil diaduk dan lakukan uji kepal. Takaran air di sini hanya titik awal.'],
        summary: `${fmtNum(v.bags, 0)} baglog: serbuk ${fmtNum(r.sawdust, 0)} kg, dedak ${fmtNum(r.bran, 0)} kg, kapur ${fmtNum(r.lime, 1)} kg`,
      }
    },
    formula: ['Media basah = jumlah × berat per baglog × (1 + cadangan)', 'Bahan kering = media basah × (1 − target kadar air)', 'Bahan sebelum dicampur = bahan kering ÷ (1 − kadar air bahan)', 'Tiap bahan = bahan sebelum dicampur × bagiannya ÷ total bagian', 'Air = media basah − bahan sebelum dicampur (1 kg air ≈ 1 liter)'],
    assumptions: ['Perbandingan resep dihitung berdasarkan berat.', 'Semua bahan dianggap memiliki kadar air awal yang sama.', 'Resep 100 : 10–20 : 1–2 (serbuk : dedak : kapur) umum untuk jamur tiram; jenis jamur lain bisa berbeda.'],
  },
  {
    id: 'biaya-produksi',
    title: 'Biaya Produksi Baglog',
    desc: 'Modal per baglog dan perbandingan dengan beli jadi',
    icon: 'receipt',
    fields: [
      { key: 'bags', label: 'Jumlah baglog', unit: 'baglog', def: '1000', integer: true, min: 1 },
      { key: 'media', label: 'Total biaya bahan media (serbuk, dedak, kapur)', money: true, def: '900.000' },
      { key: 'spawnBottles', label: 'Bibit yang dipakai', unit: 'botol', def: '30', min: 0 },
      { key: 'spawnPrice', label: 'Harga bibit per botol', money: true, def: '15.000' },
      { key: 'plasticPerBag', label: 'Plastik, cincin & penutup per baglog', money: true, def: '250' },
      { key: 'fuel', label: 'Bahan bakar sterilisasi', money: true, def: '300.000' },
      { key: 'labor', label: 'Tenaga kerja', money: true, def: '500.000' },
      { key: 'other', label: 'Biaya lain', money: true, def: '0' },
      { key: 'buyPrice', label: 'Pembanding: harga beli baglog jadi', money: true, def: '2.500', hint: 'Kosongkan atau isi 0 jika tidak ingin membandingkan.' },
    ],
    compute: (v) => {
      const r = productionCost(v as never)
      const rows: CalcRow[] = [
        { label: 'Biaya per baglog', value: fmtRp(r.perBag), strong: true },
        { label: 'Total biaya produksi', value: fmtRp(r.total), strong: true },
        { label: 'Biaya bibit', value: fmtRp(r.spawn) },
        { label: 'Biaya plastik & perlengkapan', value: fmtRp(r.plastic) },
      ]
      if (v.buyPrice > 0) rows.push({ label: r.vsBuy >= 0 ? 'Lebih hemat dibanding beli jadi' : 'Lebih mahal dibanding beli jadi', value: fmtRp(Math.abs(r.vsBuy)) })
      return {
        rows,
        notes: v.buyPrice > 0 ? ['Membuat sendiri juga membutuhkan alat, waktu, dan keterampilan. Tingkat kontaminasi yang tinggi bisa menghapus selisih ini.'] : undefined,
        summary: `${fmtRp(r.perBag)} per baglog (${fmtNum(v.bags, 0)} baglog)`,
      }
    },
    formula: ['Biaya bibit = botol × harga per botol', 'Biaya plastik = biaya per baglog × jumlah', 'Total = media + bibit + plastik + bahan bakar + tenaga + lain', 'Per baglog = total ÷ jumlah'],
    assumptions: ['Belum termasuk penyusutan alat dan bangunan.', 'Belum memperhitungkan baglog yang gagal; biaya per baglog berhasil akan lebih tinggi.'],
  },
  {
    id: 'estimasi-panen',
    title: 'Estimasi Hasil Panen',
    desc: 'Perkiraan hasil dari jumlah baglog',
    icon: 'sprout',
    estimate: true,
    fields: [
      { key: 'bags', label: 'Jumlah baglog', unit: 'baglog', def: '1000', integer: true, min: 1 },
      { key: 'yieldG', label: 'Asumsi hasil total per baglog', unit: 'gram', def: '500', min: 1 },
      pct('contamPct', 'Perkiraan baglog gagal/kontaminasi', '10'),
      { key: 'months', label: 'Masa produksi', unit: 'bulan', def: '4', min: 0.5 },
      { key: 'price', label: 'Harga jual per kg (opsional)', money: true, def: '15.000' },
    ],
    compute: (v) => {
      const r = harvestEstimate(v as never)
      const rows: CalcRow[] = [
        { label: 'Perkiraan total panen', value: kg(r.totalKg, 1), strong: true },
        { label: 'Rata-rata per bulan', value: kg(r.perMonth, 1) },
        { label: 'Rata-rata per hari', value: kg(r.perDay, 2) },
        { label: 'Baglog yang diasumsikan berhasil', value: `${fmtNum(r.good, 0)} baglog` },
      ]
      if (v.price > 0) rows.push({ label: 'Perkiraan nilai jual', value: fmtRp(r.value) })
      return { rows, notes: ['Ini estimasi, bukan jaminan. Hasil nyata dipengaruhi bibit, media, cuaca, perawatan, dan kontaminasi.'], summary: `± ${fmtNum(r.totalKg, 0)} kg dari ${fmtNum(v.bags, 0)} baglog (estimasi)` }
    },
    formula: ['Baglog berhasil = jumlah × (1 − gagal %)', 'Total panen = baglog berhasil × hasil per baglog', 'Per bulan = total ÷ masa produksi; per hari = per bulan ÷ 30'],
    assumptions: ['Hasil per baglog adalah asumsi yang Anda isi sendiri.', 'Panen dianggap merata; kenyataannya bergelombang.'],
  },
  {
    id: 'harga-jual',
    title: 'Harga Jual',
    desc: 'Harga per kg dan per kemasan dari biaya dan target margin',
    icon: 'tag',
    fields: [
      { key: 'cost', label: 'Total biaya (produksi + operasional)', money: true, def: '3.000.000' },
      { key: 'kgTotal', label: 'Berat panen untuk dijual', unit: 'kg', def: '400', min: 0.1 },
      pct('shrinkPct', 'Susut/rusak (sortir, layu)', '5'),
      { key: 'marginPct', label: 'Target margin dari harga jual', unit: '%', def: '30', min: 0, max: 95 },
      { key: 'packG', label: 'Berat per kemasan (opsional)', unit: 'gram', def: '250', min: 0 },
      { key: 'packCost', label: 'Biaya kemasan per bungkus', money: true, def: '500' },
    ],
    compute: (v) => {
      const r = sellingPrice(v as never)
      const rows: CalcRow[] = [
        { label: 'Harga jual per kg', value: fmtRp(Math.ceil(r.pricePerKg / 100) * 100), strong: true, sub: 'dibulatkan ke atas per Rp100' },
        { label: 'Biaya pokok per kg', value: fmtRp(r.costPerKg) },
        { label: 'Berat yang bisa dijual', value: kg(r.sellable, 1) },
        { label: 'Setara markup dari biaya', value: fmtPct(r.markupPct) },
      ]
      if (v.packG > 0) rows.splice(1, 0, { label: `Harga per kemasan ${fmtNum(v.packG, 0)} g`, value: fmtRp(Math.ceil(r.pack / 100) * 100), strong: true })
      return { rows, notes: ['Bandingkan dengan harga pasar di daerah Anda. Harga terlalu jauh di atas pasar membuat jamur sulit terjual.'], summary: `${fmtRp(r.pricePerKg)}/kg dengan margin ${fmtNum(v.marginPct)}%` }
    },
    formula: ['Berat terjual = berat panen × (1 − susut)', 'Biaya pokok per kg = total biaya ÷ berat terjual', 'Harga per kg = biaya pokok ÷ (1 − margin)', 'Harga kemasan = harga per kg × berat kemasan + biaya kemasan ÷ (1 − margin)'],
    assumptions: ['Margin dihitung dari harga jual (bukan dari biaya). Margin 30% berarti 30% dari harga jual adalah keuntungan.'],
  },
  {
    id: 'keuntungan',
    title: 'Keuntungan',
    desc: 'Pendapatan, total biaya, laba bersih, dan titik impas',
    icon: 'trending',
    fields: [
      { key: 'kgSold', label: 'Jamur terjual', unit: 'kg', def: '400', min: 0 },
      { key: 'price', label: 'Harga jual rata-rata per kg', money: true, def: '15.000' },
      { key: 'other', label: 'Pendapatan lain (olahan, baglog bekas, dll.)', money: true, def: '0' },
      { key: 'production', label: 'Biaya produksi', money: true, def: '3.000.000' },
      { key: 'operational', label: 'Biaya operasional', money: true, def: '800.000' },
      { key: 'extra', label: 'Biaya lain', money: true, def: '0' },
    ],
    compute: (v) => {
      const r = profit(v as never)
      return {
        tone: r.net >= 0 ? 'good' : 'danger',
        rows: [
          { label: r.net >= 0 ? 'Keuntungan bersih' : 'Kerugian', value: fmtRp(Math.abs(r.net)), strong: true },
          { label: 'Pendapatan', value: fmtRp(r.revenue) },
          { label: 'Total biaya', value: fmtRp(r.cost) },
          { label: 'Margin keuntungan', value: r.revenue ? fmtPct(r.marginPct) : '—' },
          { label: 'Titik impas (BEP)', value: v.price > 0 ? kg(r.bepKg, 1) : '—', sub: 'jamur yang harus terjual agar tidak rugi' },
        ],
        summary: `${r.net >= 0 ? 'Untung' : 'Rugi'} ${fmtRp(Math.abs(r.net))}, margin ${fmtPct(r.marginPct)}`,
      }
    },
    formula: ['Pendapatan = kg terjual × harga + pendapatan lain', 'Total biaya = produksi + operasional + lain', 'Laba bersih = pendapatan − total biaya', 'Margin = laba bersih ÷ pendapatan × 100%', 'BEP (kg) = (total biaya − pendapatan lain) ÷ harga per kg'],
    assumptions: ['Belum termasuk pajak dan penyusutan aset.'],
  },
  {
    id: 'kontaminasi',
    title: 'Tingkat Kontaminasi',
    desc: 'Persentase baglog terkontaminasi',
    icon: 'alert',
    fields: [
      { key: 'total', label: 'Total baglog', unit: 'baglog', def: '1000', integer: true, min: 1 },
      { key: 'contaminated', label: 'Baglog terkontaminasi', unit: 'baglog', def: '50', integer: true, min: 0 },
    ],
    compute: (v) => {
      if (v.contaminated > v.total) return 'Baglog terkontaminasi tidak boleh lebih banyak dari total baglog.'
      const r = contaminationRate(v as never)
      const msg = { good: 'Rendah. Pertahankan kebersihan dan prosedur yang sudah berjalan.', warn: 'Perlu perhatian. Periksa sterilisasi, kebersihan saat inokulasi, dan kualitas bibit.', danger: 'Tinggi. Evaluasi seluruh proses sebelum membuat batch berikutnya.' }[r.level]
      return {
        tone: r.level,
        rows: [
          { label: 'Tingkat kontaminasi', value: fmtPct(r.pct), strong: true },
          { label: 'Baglog sehat', value: `${fmtNum(r.healthy, 0)} baglog` },
        ],
        notes: [msg],
        summary: `${fmtPct(r.pct)} terkontaminasi (${fmtNum(v.contaminated, 0)}/${fmtNum(v.total, 0)})`,
      }
    },
    formula: ['Tingkat kontaminasi = baglog terkontaminasi ÷ total baglog × 100%'],
    assumptions: ['Batas <5% (rendah), 5–10% (perlu perhatian), >10% (tinggi) hanyalah patokan kasar untuk refleksi, bukan standar resmi.'],
  },
  {
    id: 'produktivitas',
    title: 'Produktivitas Baglog',
    desc: 'Hasil per baglog dan efisiensi biologis',
    icon: 'gauge',
    fields: [
      { key: 'harvestKg', label: 'Total hasil panen', unit: 'kg', def: '450', min: 0 },
      { key: 'bags', label: 'Jumlah baglog yang dipakai', unit: 'baglog', def: '1000', integer: true, min: 1 },
      { key: 'bagKg', label: 'Berat isi per baglog (basah)', unit: 'kg', def: '1,2', min: 0.1 },
      pct('moisturePct', 'Kadar air media', '60'),
    ],
    compute: (v) => {
      const r = bagProductivity(v as never)
      return {
        rows: [
          { label: 'Hasil per baglog', value: `${fmtNum(r.perBag, 0)} g`, strong: true },
          { label: 'Efisiensi biologis (BE)', value: fmtPct(r.be), strong: true, sub: 'berat jamur segar ÷ berat media kering' },
          { label: 'Hasil per kg media basah', value: `${fmtNum(r.perKgMedia, 0)} g` },
          { label: 'Berat media kering', value: kg(r.drySubstrate, 1) },
        ],
        notes: ['Bandingkan antarbatch untuk melihat pengaruh bibit, media, dan perawatan.'],
        summary: `${fmtNum(r.perBag, 0)} g/baglog, BE ${fmtPct(r.be)}`,
      }
    },
    formula: ['Hasil per baglog = total panen (g) ÷ jumlah baglog', 'Media kering = jumlah × berat baglog × (1 − kadar air)', 'BE = total panen ÷ media kering × 100%'],
    assumptions: ['Kadar air media dianggap sama untuk semua baglog.'],
  },
]

export const calcById = (id: string) => CALCULATORS.find((c) => c.id === id)

export { fmtPct }

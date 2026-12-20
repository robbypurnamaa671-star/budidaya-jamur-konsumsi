import { describe, expect, it } from 'vitest'
import { emptyData } from '../database/db'
import { harvestCSV, mergeData, parseBackup, toCSV, txCSV } from '../database/backup'
import { sanitizeData } from '../database/validate'
import { batchMetrics, countsFor, moveBags, resizeCounts, sumCounts } from '../lib/batch'
import { baglogNeeded, bagProductivity, CALCULATORS, contaminationRate, harvestEstimate, houseCapacity, mediaNeeded, productionCost, profit, sellingPrice } from '../lib/calculators'
import { harvestBuckets, harvestTotals, productivityByBatch, summarize } from '../lib/finance'
import { fmtRp, fmtWeight, parseNum } from '../lib/format'
import { addDays, daysBetween, startOfWeek } from '../lib/date'
import { harvestEstimates } from '../lib/insights'
import { planReminders } from '../services/notifications'
import { checkRange, envRange, SPECIES, speciesName } from '../data/species'
import { LESSONS, STAGES } from '../data/guide'
import { PROBLEMS } from '../data/problems'
import { termById } from '../data/glossary'
import { ALL_ARTICLES, dailyTip } from '../data/articles'
import { simulate } from '../features/learn/SimulationScreen'
import type { BaglogBatch, FarmingActivity, HarvestRecord, Transaction } from '../types/models'

const T = '2026-12-01T10:00:00.000Z'
const batch = (p: Partial<BaglogBatch> = {}): BaglogBatch => ({
  id: 'b1', createdAt: T, updatedAt: T, code: 'TRP-01', speciesId: 'tiram-putih', houseId: 'h1', houseName: 'Kumbung A', total: 1000, origin: 'beli', madeDate: '2026-10-01',
  inoculationDate: '', incubationDate: '', spawnSource: '', cost: 3_000_000, notes: '', status: 'produksi', counts: countsFor(1000, 'produksi'), failedEarly: 0, archived: false, ...p,
})
const harvest = (p: Partial<HarvestRecord>): HarvestRecord => ({
  id: Math.random().toString(36).slice(2), createdAt: T, updatedAt: T, date: '2026-12-01', speciesId: 'tiram-putih', houseId: 'h1', houseName: 'Kumbung A', batchId: 'b1', batchCode: 'TRP-01',
  bags: 0, grams: 10_000, quality: 'A', pricePerKg: 15_000, note: '', incomeId: '', ...p,
})
const tx = (p: Partial<Transaction>): Transaction => ({
  id: Math.random().toString(36).slice(2), createdAt: T, updatedAt: T, type: 'pengeluaran', category: 'bibit', amount: 100_000, date: '2026-12-01', houseId: '', houseName: '', batchId: '', batchCode: '', note: '', harvestId: '', ...p,
})
const act = (p: Partial<FarmingActivity>): FarmingActivity => ({
  id: Math.random().toString(36).slice(2), createdAt: T, updatedAt: T, title: 'Penyiraman', type: 'penyiraman', date: '2026-12-21', time: '07:00', houseId: '', batchId: '', note: '',
  priority: 'sedang', done: false, doneAt: '', remind: true, remindBefore: 0, repeat: 'none', repeatEvery: 1, ...p,
})

describe('baglog batches', () => {
  it('keeps per-status counts summing to the total when bags move', () => {
    const b = batch({ status: 'inkubasi', counts: countsFor(1000, 'inkubasi') })
    const m = moveBags(b, 'inkubasi', 'kontaminasi', 40)!
    expect(m.counts.inkubasi).toBe(960)
    expect(m.counts.kontaminasi).toBe(40)
    expect(sumCounts(m.counts)).toBe(1000)
    expect(moveBags(b, 'inkubasi', 'kontaminasi', 1001)).toBeNull()
    expect(moveBags(b, 'inkubasi', 'kontaminasi', 0)).toBeNull()
    expect(moveBags(b, 'inkubasi', 'inkubasi', 5)).toBeNull()
    expect(moveBags(b, 'inkubasi', 'kontaminasi', 1.5)).toBeNull()
  })
  it('counts bags that never produced as failed, but not spent productive bags', () => {
    const pre = moveBags(batch({ status: 'inkubasi', counts: countsFor(100, 'inkubasi'), total: 100 }), 'inkubasi', 'tidak-produktif', 10)!
    expect(pre.failedEarly).toBe(10)
    const post = moveBags(batch({ total: 100, counts: countsFor(100, 'produksi') }), 'produksi', 'tidak-produktif', 10)!
    expect(post.failedEarly).toBe(0)
  })
  it('computes success and contamination percentages', () => {
    const counts = { ...countsFor(0, 'produksi'), produksi: 900, kontaminasi: 60, 'tidak-produktif': 40 }
    const m = batchMetrics({ counts, total: 1000, failedEarly: 40 })
    expect(m.contaminationPct).toBe(6)
    expect(m.successPct).toBe(90)
    expect(m.failed).toBe(100)
  })
  it('resizes the main status and refuses to go negative', () => {
    const b = batch({ total: 100, counts: { ...countsFor(0, 'produksi'), produksi: 20, kontaminasi: 80 } })
    expect(resizeCounts(b, 110)!.produksi).toBe(30)
    expect(resizeCounts(b, 70)).toBeNull()
  })
})

describe('calculators', () => {
  it('baglog needed accounts for contamination', () => {
    const r = baglogNeeded({ targetKgMonth: 300, yieldKg: 0.4, months: 4, contamPct: 10 })
    expect(r.perBagMonth).toBeCloseTo(0.1)
    expect(r.productive).toBe(3000)
    expect(r.make).toBe(3334)
  })
  it('house capacity grows with tiers and racks', () => {
    const base = { length: 6, width: 4, rackDepth: 0.6, aisle: 0.8, endMargin: 0.5, tiers: 5, method: 1, stack: 6, diameterCm: 10, bagLengthCm: 30 }
    const a = houseCapacity(base)
    expect(a.racks).toBe(3)
    expect(a.total).toBe(a.perTier * 5 * 3)
    expect(houseCapacity({ ...base, tiers: 6 }).total).toBeGreaterThan(a.total)
  })
  it('media needed: parts and water add up to the wet mass', () => {
    const r = mediaNeeded({ bags: 1000, bagKg: 1.2, moisturePct: 60, rawMoisturePct: 15, sawdust: 100, bran: 15, lime: 2, extraPct: 0 })
    expect(r.wet).toBe(1200)
    expect(r.sawdust + r.bran + r.lime).toBeCloseTo(r.raw)
    expect(r.raw + r.water).toBeCloseTo(r.wet)
  })
  it('production cost per bag and comparison with buying', () => {
    const r = productionCost({ bags: 1000, media: 1_500_000, spawnBottles: 40, spawnPrice: 15_000, plasticPerBag: 200, fuel: 300_000, labor: 400_000, other: 0, buyPrice: 3_500 })
    expect(r.total).toBe(1_500_000 + 600_000 + 200_000 + 300_000 + 400_000)
    expect(r.perBag).toBe(3000)
    expect(r.vsBuy).toBe(500_000)
  })
  it('harvest estimate, price, profit, contamination and productivity', () => {
    expect(harvestEstimate({ bags: 1000, yieldG: 400, contamPct: 10, months: 4, price: 15_000 })).toMatchObject({ good: 900, totalKg: 360, perMonth: 90, value: 5_400_000 })
    const s = sellingPrice({ cost: 1_000_000, kgTotal: 100, shrinkPct: 0, marginPct: 20, packG: 0, packCost: 0 })
    expect(s.costPerKg).toBe(10_000)
    expect(s.pricePerKg).toBeCloseTo(12_500)
    const p = profit({ kgSold: 100, price: 15_000, other: 0, production: 800_000, operational: 200_000, extra: 0 })
    expect(p).toMatchObject({ revenue: 1_500_000, cost: 1_000_000, net: 500_000 })
    expect(p.bepKg).toBeCloseTo(66.67, 1)
    expect(contaminationRate({ total: 200, contaminated: 30 })).toMatchObject({ pct: 15, healthy: 170, level: 'danger' })
    expect(contaminationRate({ total: 200, contaminated: 6 }).level).toBe('good')
    expect(bagProductivity({ harvestKg: 400, bags: 1000, bagKg: 1, moisturePct: 60 })).toMatchObject({ perBag: 400 })
    expect(bagProductivity({ harvestKg: 400, bags: 1000, bagKg: 1, moisturePct: 60 }).be).toBeCloseTo(100)
  })
  it('every calculator computes from its defaults without NaN and has formula + assumptions', () => {
    expect(CALCULATORS).toHaveLength(9)
    for (const c of CALCULATORS) {
      const vals = Object.fromEntries(c.fields.map((f) => [f.key, parseNum(f.def)]))
      const res = c.compute(vals as never)
      const json = JSON.stringify(res)
      expect(json, c.id).not.toContain('NaN')
      expect(json, c.id).not.toContain('null')
      expect(c.formula.length, c.id).toBeGreaterThan(0)
      expect(c.assumptions.length, c.id).toBeGreaterThan(0)
    }
  })
  it('business simulation', () => {
    const r = simulate({ bags: 1000, bagPrice: 3000, yieldKg: 0.4, contam: 10, price: 15_000, opMonth: 300_000, months: 4, capital: 5_000_000 })
    expect(r.kg).toBeCloseTo(360)
    expect(r.revenue).toBeCloseTo(5_400_000)
    expect(r.cost).toBe(4_200_000)
    expect(r.profit).toBeCloseTo(1_200_000)
  })
})

describe('finance & harvest', () => {
  it('summarizes money without deducting modal awal, and cost per kg', () => {
    const txs = [tx({ type: 'modal', category: 'kumbung', amount: 10_000_000 }), tx({ amount: 2_000_000, category: 'baglog-jadi' }), tx({ amount: 500_000, category: 'listrik' }), tx({ type: 'pemasukan', category: 'jamur-segar', amount: 3_000_000 })]
    const s = summarize(txs, [harvest({ grams: 200_000 })])
    expect(s.modal).toBe(10_000_000)
    expect(s.expense).toBe(2_500_000)
    expect(s.net).toBe(500_000)
    expect(s.costPerKg).toBe(12_500)
    expect(s.marginPct).toBeCloseTo(16.67, 1)
    expect(s.paybackPct).toBe(5)
    expect(summarize(txs, [], { from: '2027-01-01', to: '' }).income).toBe(0)
  })
  it('groups harvests by day/week/month and per batch', () => {
    const hs = [harvest({ date: '2026-12-01', grams: 5000 }), harvest({ date: '2026-12-01', grams: 3000 }), harvest({ date: '2026-12-08', grams: 2000 })]
    const days = harvestBuckets(hs, 'day', '2026-12-08', 8)
    expect(days).toHaveLength(8)
    expect(days[0].grams).toBe(8000)
    expect(days[7].grams).toBe(2000)
    const months = harvestBuckets(hs, 'month', '2026-12-08', 3)
    expect(months[2].grams).toBe(10_000)
    const per = productivityByBatch(hs, [{ id: 'b1', code: 'TRP-01', total: 100 }])
    expect(per[0]).toMatchObject({ grams: 10_000, harvests: 3, gramsPerBag: 100 })
    const t = harvestTotals(hs, '2026-12-08')
    expect(t).toMatchObject({ total: 10_000, today: 2000, count: 3, value: 150_000 })
  })
  it('estimates are separate from harvest records', () => {
    const d = { ...emptyData(), batches: [batch({ status: 'inkubasi', counts: countsFor(1000, 'inkubasi'), incubationDate: '2026-12-01' })] }
    const est = harvestEstimates(d, '2026-12-10')
    expect(est.length).toBeGreaterThan(0)
    expect(d.harvests).toHaveLength(0)
  })
})

describe('formatting & dates', () => {
  it('formats rupiah and weight the Indonesian way', () => {
    expect(fmtRp(1_250_000)).toMatch(/Rp\s?1\.250\.000/)
    expect(fmtWeight(1500)).toBe('1,5 kg')
    expect(fmtWeight(800)).toBe('800 g')
    expect(parseNum('1.250.000')).toBe(1_250_000)
    expect(parseNum('2,5')).toBe(2.5)
  })
  it('date helpers', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(daysBetween('2026-12-01', '2026-12-08')).toBe(7)
    expect(startOfWeek('2026-12-20')).toBe('2026-12-14')
  })
})

describe('reminders', () => {
  const now = new Date('2026-12-20T08:00:00').getTime()
  it('plans nothing while reminders are off', () => {
    expect(planReminders([act({})], { remindersOn: false }, now, () => '')).toEqual([])
  })
  it('only plans future, unfinished activities that ask for a reminder', () => {
    const list = [act({ title: 'A' }), act({ title: 'B', remind: false }), act({ title: 'C', done: true }), act({ title: 'D', date: '2026-12-19' }), act({ title: 'E', remindBefore: 30, houseId: 'h1' })]
    const plan = planReminders(list, { remindersOn: true }, now, () => 'Kumbung A')
    expect(plan.map((p) => p.title).sort()).toEqual(['A', 'E'])
    const e = plan.find((p) => p.title === 'E')!
    expect(new Date(e.at).getHours()).toBe(6)
    expect(e.body).toContain('Kumbung A')
  })
})

describe('backup', () => {
  it('rejects broken or foreign files with a readable message', () => {
    expect(parseBackup('{oops')).toMatchObject({ ok: false })
    expect(parseBackup(JSON.stringify({ app: 'lain', backupVersion: 1, data: {} }))).toMatchObject({ ok: false })
    expect(parseBackup(JSON.stringify({ app: 'budidaya-jamur-konsumsi', backupVersion: 99, data: {} }))).toMatchObject({ ok: false })
  })
  it('drops invalid records and repairs counts', () => {
    const raw = { ...emptyData(), batches: [batch(), { id: 'x' }, batch({ id: 'b2', total: 50, counts: countsFor(10, 'produksi') })] }
    const { data, dropped } = sanitizeData(raw)
    expect(dropped).toBe(1)
    const b2 = data.batches.find((b) => b.id === 'b2')!
    expect(sumCounts(b2.counts)).toBe(50)
  })
  it('merges by id, keeping the newer record', () => {
    const cur = { ...emptyData(), transactions: [tx({ id: 't1', amount: 1, updatedAt: '2026-12-02T00:00:00.000Z' })] }
    const inc = { ...emptyData(), transactions: [tx({ id: 't1', amount: 2, updatedAt: '2026-12-01T00:00:00.000Z' }), tx({ id: 't2' })] }
    const m = mergeData(cur, inc)
    expect(m.transactions).toHaveLength(2)
    expect(m.transactions.find((t) => t.id === 't1')!.amount).toBe(1)
  })
  it('writes safe CSV', () => {
    const csv = toCSV(['a'], [['=HYPERLINK("x")'], ['a,b']])
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`)
    expect(csv).toContain('"a,b"')
    expect(harvestCSV([harvest({})], speciesName)).toContain('Tiram')
    expect(txCSV([tx({})])).toContain('Pengeluaran')
  })
})

describe('built-in content', () => {
  it('has the species, guide, problems and articles the app links to', () => {
    for (const id of ['tiram-putih', 'merang', 'kuping', 'kancing', 'shiitake', 'enoki', 'lingzhi']) expect(SPECIES.some((s) => s.id === id), id).toBe(true)
    expect(STAGES).toHaveLength(6)
    for (const s of STAGES) expect(LESSONS.some((l) => l.stage === s.n), String(s.n)).toBe(true)
    expect(PROBLEMS.length).toBeGreaterThanOrEqual(13)
    expect(dailyTip('2026-12-20')).toBeTruthy()
    expect(ALL_ARTICLES.length).toBeGreaterThan(20)
  })
  it('every glossary link in the content points at a known term', () => {
    const text = JSON.stringify([LESSONS, PROBLEMS, ALL_ARTICLES, SPECIES])
    const ids = [...text.matchAll(/\[\[([a-z0-9-]+)(?:\|[^\]]*)?\]\]/g)].map((m) => m[1])
    expect(ids.length).toBeGreaterThan(0)
    for (const id of new Set(ids)) expect(termById(id), id).toBeTruthy()
  })
  it('checks environment against species ranges', () => {
    const r = envRange('tiram-putih', 'produksi')
    expect(r).toBeTruthy()
    expect(checkRange((r!.temp.min + r!.temp.max) / 2, r!.temp)).toBe('ok')
    expect(checkRange(r!.temp.max + 5, r!.temp)).toBe('high')
    expect(checkRange(r!.rh.min - 5, r!.rh)).toBe('low')
    expect(checkRange(null, r!.temp)).toBe('none')
  })
})

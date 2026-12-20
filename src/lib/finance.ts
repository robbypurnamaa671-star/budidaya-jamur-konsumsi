// Finance and production summaries. All money is whole Rupiah; weights in grams.
import type { HarvestRecord, Transaction } from '../types/models'
import { addDays, monthKey, startOfWeek } from './date'
import { safeDiv } from './format'
import { categoryGroup } from './labels'

export interface Period {
  from: string // inclusive day key, '' = open
  to: string // inclusive day key, '' = open
}

export const inPeriod = (date: string, p: Period) => (!p.from || date >= p.from) && (!p.to || date <= p.to)

export interface Filter extends Period {
  houseId?: string
  batchId?: string
}

export function matches(r: { date: string; houseId: string; batchId: string }, f: Filter) {
  return inPeriod(r.date, f) && (!f.houseId || r.houseId === f.houseId) && (!f.batchId || r.batchId === f.batchId)
}

export interface FinanceSummary {
  modal: number
  expense: number
  productionCost: number
  operationalCost: number
  income: number
  /** income − expense (modal awal is reported separately, not deducted). */
  net: number
  profit: number
  loss: number
  harvestGrams: number
  /** Production + operational cost per kg harvested (0 when nothing was harvested). */
  costPerKg: number
  /** net / income × 100 (0 when there is no income). */
  marginPct: number
  /** Share of modal awal recovered by cumulative net profit. */
  paybackPct: number
  byCategory: { type: Transaction['type']; category: string; amount: number }[]
}

export function summarize(txs: Transaction[], harvests: HarvestRecord[], f: Filter = { from: '', to: '' }): FinanceSummary {
  let modal = 0
  let expense = 0
  let productionCost = 0
  let income = 0
  const cat = new Map<string, { type: Transaction['type']; category: string; amount: number }>()
  for (const t of txs) {
    if (!matches(t, f)) continue
    const key = `${t.type}:${t.category}`
    const c = cat.get(key) ?? { type: t.type, category: t.category, amount: 0 }
    c.amount += t.amount
    cat.set(key, c)
    if (t.type === 'modal') modal += t.amount
    else if (t.type === 'pengeluaran') {
      expense += t.amount
      if (categoryGroup('pengeluaran', t.category) === 'produksi') productionCost += t.amount
    } else income += t.amount
  }
  const harvestGrams = harvests.filter((h) => matches(h, f)).reduce((a, h) => a + h.grams, 0)
  const net = income - expense
  return {
    modal,
    expense,
    productionCost,
    operationalCost: expense - productionCost,
    income,
    net,
    profit: Math.max(0, net),
    loss: Math.max(0, -net),
    harvestGrams,
    costPerKg: harvestGrams > 0 ? expense / (harvestGrams / 1000) : 0,
    marginPct: safeDiv(net, income) * 100,
    paybackPct: modal > 0 ? Math.max(0, safeDiv(net, modal) * 100) : 0,
    byCategory: [...cat.values()].sort((a, b) => b.amount - a.amount),
  }
}

export const harvestValue = (h: Pick<HarvestRecord, 'grams' | 'pricePerKg'>) => Math.round((h.grams / 1000) * h.pricePerKg)

// ---------- production stats ----------

export interface Bucket {
  key: string
  grams: number
  value: number
  count: number
}

/** Harvest totals grouped by day, week (Monday start) or month, oldest first, gaps filled. */
export function harvestBuckets(harvests: HarvestRecord[], by: 'day' | 'week' | 'month', end: string, n: number): Bucket[] {
  const keyOf = (d: string) => (by === 'day' ? d : by === 'week' ? startOfWeek(d) : monthKey(d))
  const keys: string[] = []
  if (by === 'month') {
    const [y, m] = end.split('-').map(Number)
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(y, m - 1 - i, 1)
      keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    }
  } else {
    const last = keyOf(end)
    const step = by === 'day' ? 1 : 7
    for (let i = n - 1; i >= 0; i--) keys.push(addDays(last, -i * step))
  }
  const map = new Map(keys.map((k) => [k, { key: k, grams: 0, value: 0, count: 0 }]))
  for (const h of harvests) {
    const b = map.get(keyOf(h.date))
    if (!b) continue
    b.grams += h.grams
    b.value += harvestValue(h)
    b.count += 1
  }
  return keys.map((k) => map.get(k)!)
}

export interface Productivity {
  id: string
  name: string
  grams: number
  harvests: number
  bags: number
  gramsPerBag: number
}

/** Grams per bag for each batch: total harvest ÷ bags in the batch. */
export function productivityByBatch(harvests: HarvestRecord[], batches: { id: string; code: string; total: number }[]): Productivity[] {
  return batches
    .map((b) => {
      const hs = harvests.filter((h) => h.batchId === b.id)
      const grams = hs.reduce((a, h) => a + h.grams, 0)
      return { id: b.id, name: b.code, grams, harvests: hs.length, bags: b.total, gramsPerBag: safeDiv(grams, b.total) }
    })
    .filter((p) => p.harvests > 0)
    .sort((a, b) => b.gramsPerBag - a.gramsPerBag)
}

export function productivityByHouse(harvests: HarvestRecord[], houses: { id: string; name: string }[], bagsInHouse: (id: string) => number): Productivity[] {
  const names = new Map(houses.map((h) => [h.id, h.name]))
  const groups = new Map<string, HarvestRecord[]>()
  for (const h of harvests) {
    const k = h.houseId || `name:${h.houseName}`
    groups.set(k, [...(groups.get(k) ?? []), h])
  }
  return [...groups.entries()]
    .map(([k, hs]) => {
      const id = k.startsWith('name:') ? '' : k
      const bags = id ? bagsInHouse(id) : 0
      const grams = hs.reduce((a, h) => a + h.grams, 0)
      return { id, name: (id && names.get(id)) || hs[0].houseName || 'Tanpa kumbung', grams, harvests: hs.length, bags, gramsPerBag: safeDiv(grams, bags) }
    })
    .sort((a, b) => b.grams - a.grams)
}

export function harvestTotals(harvests: HarvestRecord[], ref: string) {
  const sum = (l: HarvestRecord[]) => l.reduce((a, h) => a + h.grams, 0)
  const week = startOfWeek(ref)
  const month = monthKey(ref)
  const total = sum(harvests)
  const days = new Set(harvests.map((h) => h.date)).size
  return {
    total,
    today: sum(harvests.filter((h) => h.date === ref)),
    week: sum(harvests.filter((h) => h.date >= week && h.date <= ref)),
    month: sum(harvests.filter((h) => monthKey(h.date) === month)),
    count: harvests.length,
    perHarvest: safeDiv(total, harvests.length),
    perDay: safeDiv(total, days),
    value: harvests.reduce((a, h) => a + harvestValue(h), 0),
  }
}

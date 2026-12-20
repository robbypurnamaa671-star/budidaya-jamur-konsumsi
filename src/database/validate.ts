// Record validation for start-up and backup import. Bad fields fall back to
// safe defaults; records that can't be repaired are dropped and counted.
import { emptyCounts, sumCounts } from '../lib/batch'
import { isValidDay } from '../lib/date'
import {
  ACTIVITY_TYPES, BAG_STATUSES, COLLECTIONS, type AppData, type BagCounts, type BaglogBatch, type BaglogStatusRecord, type CalculatorHistory,
  type CollectionName, type ContentProgress, type EnvironmentalRecord, type FarmingActivity, type HarvestRecord, type JournalEntry,
  type MushroomHouse, type Transaction,
} from '../types/models'
import { emptyData } from './db'

export const LIMITS = { name: 80, text: 4000, body: 20000, money: 1e13, bags: 1e7, grams: 1e10 }

type Raw = Record<string, unknown>
const isObj = (v: unknown): v is Raw => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown, max = LIMITS.text) => (typeof v === 'string' ? v.slice(0, max) : '')
const num = (v: unknown, lo = 0, hi = Number.MAX_SAFE_INTEGER): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null)
const int = (v: unknown, lo = 0, hi = LIMITS.bags) => {
  const n = num(v, lo, hi)
  return n === null ? null : Math.round(n)
}
const day = (v: unknown) => (typeof v === 'string' && isValidDay(v) ? v : '')
const oneOf = <T extends string>(v: unknown, list: readonly T[], def: T): T => (list.includes(v as T) ? (v as T) : def)
const bool = (v: unknown) => v === true
const iso = (v: unknown) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : new Date().toISOString())

function base(r: Raw) {
  const id = str(r.id, 64)
  if (!id) return null
  return { id, createdAt: iso(r.createdAt), updatedAt: iso(r.updatedAt) }
}

export function cleanHouse(r: Raw): MushroomHouse | null {
  const b = base(r)
  const name = str(r.name, LIMITS.name).trim()
  if (!b || !name) return null
  return {
    ...b, name, speciesId: str(r.speciesId, 40), lengthM: num(r.lengthM, 0, 1000), widthM: num(r.widthM, 0, 1000), capacity: int(r.capacity, 0),
    startDate: day(r.startDate), description: str(r.description), condition: oneOf(r.condition, ['baik', 'perlu-perbaikan', 'sedang-dibersihkan', 'tidak-aktif'] as const, 'baik'), archived: bool(r.archived),
  }
}

export function cleanCounts(v: unknown, total: number, status: BaglogBatch['status']): BagCounts {
  const c = emptyCounts()
  if (isObj(v)) for (const s of BAG_STATUSES) c[s] = int(v[s]) ?? 0
  // Keep the invariant: counts always add up to the total.
  const diff = total - sumCounts(c)
  if (diff !== 0) {
    c[status] = Math.max(0, c[status] + diff)
    if (sumCounts(c) !== total) return { ...emptyCounts(), [status]: total }
  }
  return c
}

export function cleanBatch(r: Raw): BaglogBatch | null {
  const b = base(r)
  const code = str(r.code, LIMITS.name).trim()
  const total = int(r.total, 1)
  if (!b || !code || total === null) return null
  const status = oneOf(r.status, BAG_STATUSES, 'inkubasi')
  return {
    ...b, code, speciesId: str(r.speciesId, 40), houseId: str(r.houseId, 64), houseName: str(r.houseName, LIMITS.name), total,
    origin: oneOf(r.origin, ['buat', 'beli'] as const, 'buat'), madeDate: day(r.madeDate), inoculationDate: day(r.inoculationDate), incubationDate: day(r.incubationDate),
    spawnSource: str(r.spawnSource, 200), cost: num(r.cost, 0, LIMITS.money) ?? 0, notes: str(r.notes), status, counts: cleanCounts(r.counts, total, status),
    failedEarly: Math.min(total, int(r.failedEarly) ?? 0), archived: bool(r.archived),
  }
}

function cleanStatusRecord(r: Raw): BaglogStatusRecord | null {
  const b = base(r)
  const batchId = str(r.batchId, 64)
  if (!b || !batchId) return null
  const st = ['', ...BAG_STATUSES] as const
  return { ...b, batchId, date: day(r.date) || b.createdAt.slice(0, 10), kind: oneOf(r.kind, ['buat', 'status', 'pindah', 'ubah'] as const, 'status'), from: oneOf(r.from, st, ''), to: oneOf(r.to, st, ''), qty: int(r.qty) ?? 0, note: str(r.note) }
}

function cleanEnv(r: Raw): EnvironmentalRecord | null {
  const b = base(r)
  const houseId = str(r.houseId, 64)
  const at = typeof r.at === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(r.at) && isValidDay(r.at.slice(0, 10)) ? r.at : ''
  if (!b || !houseId || !at) return null
  return {
    ...b, houseId, at, tempC: num(r.tempC, -20, 70), humidity: num(r.humidity, 0, 100),
    airflow: oneOf(r.airflow, ['', 'baik', 'cukup', 'kurang'] as const, ''), light: oneOf(r.light, ['', 'gelap', 'redup', 'cukup', 'terang'] as const, ''),
    media: oneOf(r.media, ['', 'normal', 'terlalu-basah', 'terlalu-kering', 'bermasalah'] as const, ''), note: str(r.note),
  }
}

export function cleanActivity(r: Raw): FarmingActivity | null {
  const b = base(r)
  const title = str(r.title, 120).trim()
  const date = day(r.date)
  if (!b || !title || !date) return null
  const time = typeof r.time === 'string' && /^\d{2}:\d{2}$/.test(r.time) ? r.time : ''
  return {
    ...b, title, type: oneOf(r.type, ACTIVITY_TYPES, 'lainnya'), date, time, houseId: str(r.houseId, 64), batchId: str(r.batchId, 64), note: str(r.note),
    priority: oneOf(r.priority, ['rendah', 'sedang', 'tinggi'] as const, 'sedang'), done: bool(r.done), doneAt: str(r.doneAt, 40), remind: bool(r.remind) && !!time,
    remindBefore: int(r.remindBefore, 0, 1440) ?? 0, repeat: oneOf(r.repeat, ['none', 'daily', 'weekly', 'n'] as const, 'none'), repeatEvery: int(r.repeatEvery, 1, 365) ?? 1,
  }
}

function cleanHarvest(r: Raw): HarvestRecord | null {
  const b = base(r)
  const date = day(r.date)
  const grams = num(r.grams, 0.001, LIMITS.grams)
  if (!b || !date || grams === null) return null
  return {
    ...b, date, speciesId: str(r.speciesId, 40), houseId: str(r.houseId, 64), houseName: str(r.houseName, LIMITS.name), batchId: str(r.batchId, 64), batchCode: str(r.batchCode, LIMITS.name),
    bags: int(r.bags) ?? 0, grams, quality: oneOf(r.quality, ['A', 'B', 'C'] as const, 'A'), pricePerKg: num(r.pricePerKg, 0, LIMITS.money) ?? 0, note: str(r.note), incomeId: str(r.incomeId, 64),
  }
}

export function cleanTx(r: Raw): Transaction | null {
  const b = base(r)
  const date = day(r.date)
  const amount = num(r.amount, 0.5, LIMITS.money)
  if (!b || !date || amount === null) return null
  return {
    ...b, type: oneOf(r.type, ['modal', 'pengeluaran', 'pemasukan'] as const, 'pengeluaran'), category: str(r.category, 40) || 'lainnya', amount: Math.round(amount), date,
    houseId: str(r.houseId, 64), houseName: str(r.houseName, LIMITS.name), batchId: str(r.batchId, 64), batchCode: str(r.batchCode, LIMITS.name), note: str(r.note), harvestId: str(r.harvestId, 64),
  }
}

function cleanJournal(r: Raw): JournalEntry | null {
  const b = base(r)
  const date = day(r.date)
  if (!b || !date) return null
  const title = str(r.title, 160).trim()
  const body = str(r.body, LIMITS.body)
  if (!title && !body.trim()) return null
  return {
    ...b, title, date, body, houseId: str(r.houseId, 64), batchId: str(r.batchId, 64),
    tags: Array.isArray(r.tags) ? [...new Set(r.tags.map((t) => str(t, 40).trim()).filter(Boolean))].slice(0, 12) : [],
    photoIds: Array.isArray(r.photoIds) ? r.photoIds.map((t) => str(t, 64)).filter(Boolean).slice(0, 6) : [],
  }
}

function cleanCalc(r: Raw): CalculatorHistory | null {
  const b = base(r)
  if (!b || !str(r.calc, 40)) return null
  const inputs: Record<string, string> = {}
  if (isObj(r.inputs)) for (const [k, v] of Object.entries(r.inputs)) if (typeof v === 'string') inputs[k.slice(0, 40)] = v.slice(0, 40)
  return { ...b, calc: str(r.calc, 40), title: str(r.title, 120), summary: str(r.summary, 300), inputs }
}

function cleanProgress(r: Raw): ContentProgress | null {
  const id = str(r.id, 120)
  if (!id) return null
  return { id, read: bool(r.read), readAt: str(r.readAt, 40), favorite: bool(r.favorite), updatedAt: iso(r.updatedAt) }
}

const CLEANERS: Record<CollectionName, (r: Raw) => object | null> = {
  houses: cleanHouse, batches: cleanBatch, statusRecords: cleanStatusRecord, envRecords: cleanEnv, activities: cleanActivity,
  harvests: cleanHarvest, transactions: cleanTx, journals: cleanJournal, calcHistory: cleanCalc, progress: cleanProgress,
}

/** Validate every collection. Unknown keys are ignored; duplicates by id keep the last. */
export function sanitizeData(raw: unknown): { data: AppData; dropped: number } {
  const out = emptyData()
  let dropped = 0
  const src = isObj(raw) ? raw : {}
  for (const c of COLLECTIONS) {
    const list = Array.isArray(src[c]) ? (src[c] as unknown[]) : []
    const map = new Map<string, object>()
    for (const item of list) {
      const rec = isObj(item) ? CLEANERS[c](item) : null
      if (rec) map.set((rec as { id: string }).id, rec)
      else dropped++
    }
    ;(out as unknown as Record<string, object[]>)[c] = [...map.values()]
  }
  return { data: out, dropped }
}

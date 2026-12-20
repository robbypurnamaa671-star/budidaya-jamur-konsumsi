// App state: loaded from IndexedDB once at start-up, kept in memory, and written
// through on every change (one IndexedDB transaction per user action).
// Simple preferences (theme, onboarding, name) live in localStorage.
import { useSyncExternalStore } from 'react'
import { batch, emptyData, loadAll, replaceAll, type Op } from '../database/db'
import { cleanActivity, cleanBatch, cleanHouse, cleanTx, sanitizeData } from '../database/validate'
import { countsFor, moveBags, resizeCounts } from '../lib/batch'
import { addDays, today } from '../lib/date'
import { harvestValue } from '../lib/finance'
import { ACTIVITY } from '../lib/labels'
import { nowISO, uid } from '../lib/util'
import type {
  AppData, BagStatus, BaglogBatch, BaglogStatusRecord, CalculatorHistory, ContentProgress, EnvironmentalRecord, FarmingActivity, HarvestRecord,
  JournalEntry, MushroomHouse, PhotoRecord, Prefs, Transaction,
} from '../types/models'
import { toast } from './toast'

export const PREFS_KEY = 'bjk:prefs'
export const DEFAULT_PREFS: Prefs = {
  onboarded: false, name: '', theme: 'system', fontSize: 'normal', remindersOn: false, weightUnit: 'kg', customUnitName: 'keranjang', customUnitGrams: 5000,
  defaultPricePerKg: 0, reduceMotion: false, lastBackupAt: '',
}

export function cleanPrefs(v: unknown): Prefs {
  const p = { ...DEFAULT_PREFS, ...(v && typeof v === 'object' ? (v as Partial<Prefs>) : {}) }
  return {
    onboarded: p.onboarded === true,
    name: typeof p.name === 'string' ? p.name.slice(0, 40) : '',
    theme: ['system', 'light', 'dark'].includes(p.theme) ? p.theme : 'system',
    fontSize: ['small', 'normal', 'large'].includes(p.fontSize) ? p.fontSize : 'normal',
    remindersOn: p.remindersOn === true,
    weightUnit: p.weightUnit === 'g' ? 'g' : 'kg',
    customUnitName: typeof p.customUnitName === 'string' ? p.customUnitName.slice(0, 20) : 'keranjang',
    customUnitGrams: typeof p.customUnitGrams === 'number' && p.customUnitGrams > 0 && p.customUnitGrams < 1e7 ? p.customUnitGrams : 5000,
    defaultPricePerKg: typeof p.defaultPricePerKg === 'number' && p.defaultPricePerKg >= 0 ? Math.round(p.defaultPricePerKg) : 0,
    reduceMotion: p.reduceMotion === true,
    lastBackupAt: typeof p.lastBackupAt === 'string' ? p.lastBackupAt : '',
  }
}

function readPrefs(): Prefs {
  try {
    return cleanPrefs(JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null'))
  } catch {
    return DEFAULT_PREFS
  }
}

let data: AppData = emptyData()
let prefs: Prefs = DEFAULT_PREFS
let storageError = false
let ready = false

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export async function initStore() {
  prefs = readPrefs()
  data = sanitizeData(await loadAll()).data
  ready = true
  navigator.storage?.persist?.().catch(() => {})
}

export const isReady = () => ready
export const getData = () => data
export const getPrefs = () => prefs
export function useData(): AppData
export function useData<T>(sel: (d: AppData) => T): T
export function useData<T>(sel?: (d: AppData) => T) {
  return useSyncExternalStore(subscribe, () => (sel ? sel(data) : data))
}
export const usePrefs = () => useSyncExternalStore(subscribe, () => prefs)
export const useStorageError = () => useSyncExternalStore(subscribe, () => storageError)

export function setPrefs(patch: Partial<Prefs>) {
  prefs = cleanPrefs({ ...prefs, ...patch })
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    toast('Pengaturan gagal disimpan di perangkat.', 'error')
  }
  emit()
}

/** Apply ops to memory immediately, then persist them as one transaction. */
function commit(ops: Op[], photos?: { put?: PhotoRecord[]; del?: string[] }): Promise<boolean> {
  const next = { ...data }
  for (const o of ops) {
    const list = next[o.c] as { id: string }[]
    const del = new Set(o.del ?? [])
    const put = new Map(((o.put ?? []) as { id: string }[]).map((r) => [r.id, r]))
    const updated = list.filter((r) => !del.has(r.id)).map((r) => put.get(r.id) ?? r)
    for (const [id, r] of put) if (!list.some((x) => x.id === id)) updated.push(r)
    ;(next as Record<string, unknown>)[o.c] = updated
  }
  data = next
  emit()
  return batch(ops, photos).then(
    () => {
      if (storageError) {
        storageError = false
        emit()
      }
      return true
    },
    () => {
      storageError = true
      emit()
      toast('Gagal menyimpan ke memori perangkat. Kosongkan ruang, lalu buat cadangan.', 'error')
      return false
    },
  )
}

const stamp = <T extends { id?: string; createdAt?: string }>(r: T, prev?: { id: string; createdAt: string }) => {
  const now = nowISO()
  return { ...r, id: prev?.id ?? r.id ?? uid(), createdAt: prev?.createdAt ?? now, updatedAt: now }
}

export const houseById = (id: string | undefined) => (id ? data.houses.find((h) => h.id === id) : undefined)
export const batchById = (id: string | undefined) => (id ? data.batches.find((b) => b.id === id) : undefined)
export const houseName = (id: string, fallback = '') => houseById(id)?.name ?? fallback
export const batchCode = (id: string, fallback = '') => batchById(id)?.code ?? fallback

// ---------- kumbung ----------

export type HouseInput = Omit<MushroomHouse, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }

export async function saveHouse(input: HouseInput): Promise<MushroomHouse | null> {
  const prev = houseById(input.id)
  const rec = cleanHouse(stamp(input, prev) as never)
  if (!rec) return null
  const ops: Op[] = [{ c: 'houses', put: [rec] }]
  if (prev && prev.name !== rec.name) {
    // keep name snapshots in step with a rename
    const now = nowISO()
    ops.push({ c: 'batches', put: data.batches.filter((b) => b.houseId === rec.id).map((b) => ({ ...b, houseName: rec.name, updatedAt: now })) })
    ops.push({ c: 'harvests', put: data.harvests.filter((h) => h.houseId === rec.id).map((h) => ({ ...h, houseName: rec.name, updatedAt: now })) })
    ops.push({ c: 'transactions', put: data.transactions.filter((t) => t.houseId === rec.id).map((t) => ({ ...t, houseName: rec.name, updatedAt: now })) })
  }
  return (await commit(ops)) ? rec : null
}

/**
 * Delete a kumbung. Its condition log goes with it; batches, harvests, money and
 * journal entries stay and keep the kumbung's name as a label.
 */
export function deleteHouse(id: string) {
  const now = nowISO()
  const unlink = <T extends { houseId: string; updatedAt: string }>(l: T[]) => l.filter((x) => x.houseId === id).map((x) => ({ ...x, houseId: '', updatedAt: now }))
  return commit([
    { c: 'houses', del: [id] },
    { c: 'envRecords', del: data.envRecords.filter((e) => e.houseId === id).map((e) => e.id) },
    { c: 'batches', put: unlink(data.batches) },
    { c: 'harvests', put: unlink(data.harvests) },
    { c: 'transactions', put: unlink(data.transactions) },
    { c: 'activities', put: unlink(data.activities) },
    { c: 'journals', put: unlink(data.journals) },
  ])
}

// ---------- baglog batches ----------

export type BatchInput = Omit<BaglogBatch, 'id' | 'createdAt' | 'updatedAt' | 'counts' | 'failedEarly' | 'houseName' | 'archived'> & { id?: string; archived?: boolean }

export function validateBatch(b: Pick<BatchInput, 'code' | 'total' | 'id'>): string | null {
  if (!b.code.trim()) return 'Isi nama atau kode batch.'
  if (!Number.isInteger(b.total) || b.total < 1) return 'Jumlah baglog harus bilangan bulat minimal 1.'
  if (b.total > 1e7) return 'Jumlah baglog terlalu besar.'
  const prev = batchById(b.id)
  if (prev && b.total !== prev.total && !resizeCounts(prev, b.total)) return `Jumlah tidak bisa dikurangi sebanyak itu: hanya ${prev.counts[prev.status]} baglog berstatus utama batch ini.`
  if (data.batches.some((x) => x.id !== b.id && x.code.trim().toLowerCase() === b.code.trim().toLowerCase())) return 'Kode batch ini sudah dipakai. Gunakan kode lain.'
  return null
}

/** Create or edit a batch. Optionally record its cost as an expense. */
export async function saveBatch(input: BatchInput, opts: { recordExpense?: boolean } = {}): Promise<BaglogBatch | null> {
  if (validateBatch(input)) return null
  const prev = batchById(input.id)
  const now = nowISO()
  let counts = prev ? prev.counts : countsFor(input.total, input.status)
  let status = input.status
  const records: BaglogStatusRecord[] = []
  const day = today()
  if (prev) {
    if (input.total !== prev.total) {
      counts = resizeCounts(prev, input.total)!
      records.push({ id: uid(), createdAt: now, updatedAt: now, batchId: prev.id, date: day, kind: 'ubah', from: '', to: '', qty: input.total, note: `Jumlah baglog diubah dari ${prev.total} menjadi ${input.total}.` })
    }
    status = prev.status // status changes go through setBatchStatus
  } else {
    records.push({ id: uid(), createdAt: now, updatedAt: now, batchId: '', date: input.madeDate || day, kind: 'buat', from: '', to: input.status, qty: input.total, note: input.origin === 'beli' ? 'Batch dibeli' : 'Batch dibuat' })
  }
  const rec = cleanBatch({ ...prev, ...input, status, counts, failedEarly: prev?.failedEarly ?? 0, houseName: houseName(input.houseId, prev?.houseName ?? ''), archived: input.archived ?? prev?.archived ?? false, id: prev?.id ?? uid(), createdAt: prev?.createdAt ?? now, updatedAt: now } as never)
  if (!rec) return null
  for (const r of records) r.batchId = rec.id
  const ops: Op[] = [{ c: 'batches', put: [rec] }, { c: 'statusRecords', put: records }]
  if (prev && prev.code !== rec.code) {
    ops.push({ c: 'harvests', put: data.harvests.filter((h) => h.batchId === rec.id).map((h) => ({ ...h, batchCode: rec.code, updatedAt: now })) })
    ops.push({ c: 'transactions', put: data.transactions.filter((t) => t.batchId === rec.id).map((t) => ({ ...t, batchCode: rec.code, updatedAt: now })) })
  }
  if (!prev && opts.recordExpense && rec.cost > 0) {
    const tx = cleanTx({ id: uid(), createdAt: now, updatedAt: now, type: 'pengeluaran', category: rec.origin === 'beli' ? 'baglog-jadi' : 'bibit', amount: rec.cost, date: rec.madeDate || day, houseId: rec.houseId, houseName: rec.houseName, batchId: rec.id, batchCode: rec.code, note: `Biaya batch ${rec.code}`, harvestId: '' } as never)
    if (tx) ops.push({ c: 'transactions', put: [tx] })
  }
  return (await commit(ops)) ? rec : null
}

/**
 * Change the batch's overall status and move `qty` bags from the old main status into it.
 * Bags left behind keep their status, so a batch can be partly in incubation and partly producing.
 */
export function setBatchStatus(id: string, to: BagStatus, qty: number, date: string, note: string) {
  const b = batchById(id)
  if (!b || to === b.status) return Promise.resolve(false)
  let counts = b.counts
  let failedEarly = b.failedEarly
  if (qty > 0) {
    const m = moveBags(b, b.status, to, qty)
    if (!m) return Promise.resolve(false)
    counts = m.counts
    failedEarly = m.failedEarly
  }
  const now = nowISO()
  const rec: BaglogStatusRecord = { id: uid(), createdAt: now, updatedAt: now, batchId: id, date, kind: 'status', from: b.status, to, qty, note }
  const patch: Partial<BaglogBatch> = { status: to, counts, failedEarly, updatedAt: now }
  if (to === 'inokulasi' && !b.inoculationDate) patch.inoculationDate = date
  if (to === 'inkubasi' && !b.incubationDate) patch.incubationDate = date
  return commit([{ c: 'batches', put: [{ ...b, ...patch }] }, { c: 'statusRecords', put: [rec] }])
}

/** Record that some bags changed condition (e.g. 12 bags contaminated), without changing the batch's main status. */
export function moveBatchBags(id: string, from: BagStatus, to: BagStatus, qty: number, date: string, note: string) {
  const b = batchById(id)
  const m = b && moveBags(b, from, to, qty)
  if (!b || !m) return Promise.resolve(false)
  const now = nowISO()
  return commit([
    { c: 'batches', put: [{ ...b, ...m, updatedAt: now }] },
    { c: 'statusRecords', put: [{ id: uid(), createdAt: now, updatedAt: now, batchId: id, date, kind: 'pindah', from, to, qty, note }] },
  ])
}

export const deleteStatusNote = (id: string) => commit([{ c: 'statusRecords', del: [id] }])

export function setBatchArchived(id: string, archived: boolean) {
  const b = batchById(id)
  return b ? commit([{ c: 'batches', put: [{ ...b, archived, updatedAt: nowISO() }] }]) : Promise.resolve(false)
}

/** Delete a batch and its status history. Harvests and money keep the batch code as a label. */
export function deleteBatch(id: string) {
  const now = nowISO()
  const unlink = <T extends { batchId: string; updatedAt: string }>(l: T[]) => l.filter((x) => x.batchId === id).map((x) => ({ ...x, batchId: '', updatedAt: now }))
  return commit([
    { c: 'batches', del: [id] },
    { c: 'statusRecords', del: data.statusRecords.filter((r) => r.batchId === id).map((r) => r.id) },
    { c: 'harvests', put: unlink(data.harvests) },
    { c: 'transactions', put: unlink(data.transactions) },
    { c: 'activities', put: unlink(data.activities) },
    { c: 'journals', put: unlink(data.journals) },
  ])
}

// ---------- environment ----------

export type EnvInput = Omit<EnvironmentalRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }

export async function saveEnv(input: EnvInput) {
  const prev = data.envRecords.find((e) => e.id === input.id)
  const rec = stamp(input, prev) as EnvironmentalRecord
  return (await commit([{ c: 'envRecords', put: [rec] }])) ? rec : null
}
export const deleteEnv = (id: string) => commit([{ c: 'envRecords', del: [id] }])

// ---------- activities ----------

export type ActivityInput = Omit<FarmingActivity, 'id' | 'createdAt' | 'updatedAt' | 'done' | 'doneAt'> & { id?: string }

export async function saveActivity(input: ActivityInput) {
  const prev = data.activities.find((a) => a.id === input.id)
  const rec = cleanActivity({ ...prev, ...stamp(input, prev), done: prev?.done ?? false, doneAt: prev?.doneAt ?? '' } as never)
  if (!rec) return null
  return (await commit([{ c: 'activities', put: [rec] }])) ? rec : null
}

/** Mark done/undone. Finishing a repeating activity schedules its next occurrence once. */
export function toggleActivity(id: string) {
  const a = data.activities.find((x) => x.id === id)
  if (!a) return Promise.resolve(false)
  const now = nowISO()
  const done = !a.done
  const ops: Op[] = [{ c: 'activities', put: [{ ...a, done, doneAt: done ? now : '', updatedAt: now }] }]
  if (done && a.repeat !== 'none') {
    const step = a.repeat === 'daily' ? 1 : a.repeat === 'weekly' ? 7 : a.repeatEvery
    const nextDate = addDays(a.date, step)
    const exists = data.activities.some((x) => x.id !== a.id && x.title === a.title && x.date === nextDate && x.houseId === a.houseId)
    if (!exists) ops.push({ c: 'activities', put: [{ ...a, id: uid(), date: nextDate, done: false, doneAt: '', createdAt: now, updatedAt: now }] })
  }
  return commit(ops)
}

export const deleteActivity = (id: string) => commit([{ c: 'activities', del: [id] }])

export function quickActivity(type: FarmingActivity['type'], date: string, extra: Partial<ActivityInput> = {}) {
  return saveActivity({ title: ACTIVITY[type].defaultTitle || 'Aktivitas', type, date, time: '', houseId: '', batchId: '', note: '', priority: 'sedang', remind: false, remindBefore: 0, repeat: 'none', repeatEvery: 1, ...extra })
}

// ---------- harvests ----------

export type HarvestInput = Omit<HarvestRecord, 'id' | 'createdAt' | 'updatedAt' | 'houseName' | 'batchCode' | 'incomeId'> & { id?: string }

/**
 * Save a harvest. With `asIncome`, a linked "Penjualan jamur segar" income is created
 * or kept in step (amount = weight × price). Without it, a linked income is left alone.
 */
export async function saveHarvest(input: HarvestInput, opts: { asIncome?: boolean } = {}): Promise<HarvestRecord | null> {
  const prev = data.harvests.find((h) => h.id === input.id)
  const now = nowISO()
  const b = batchById(input.batchId)
  const houseId = input.houseId || b?.houseId || ''
  const rec: HarvestRecord = {
    ...(stamp(input, prev) as HarvestRecord), houseId, houseName: houseName(houseId, prev?.houseName ?? ''), batchCode: batchCode(input.batchId, prev?.batchCode ?? ''),
    incomeId: prev?.incomeId ?? '',
  }
  const ops: Op[] = []
  const value = harvestValue(rec)
  const linked = data.transactions.find((t) => t.id === rec.incomeId)
  if (opts.asIncome && value > 0) {
    const tx: Transaction = {
      id: linked?.id ?? uid(), createdAt: linked?.createdAt ?? now, updatedAt: now, type: 'pemasukan', category: linked?.category ?? 'jamur-segar', amount: value, date: rec.date,
      houseId: rec.houseId, houseName: rec.houseName, batchId: rec.batchId, batchCode: rec.batchCode, note: linked?.note || `Panen ${rec.grams >= 1000 ? `${(rec.grams / 1000).toLocaleString('id-ID')} kg` : `${rec.grams} g`}`, harvestId: rec.id,
    }
    rec.incomeId = tx.id
    ops.push({ c: 'transactions', put: [tx] })
  }
  ops.unshift({ c: 'harvests', put: [rec] })
  return (await commit(ops)) ? rec : null
}

export function deleteHarvest(id: string, withIncome: boolean) {
  const h = data.harvests.find((x) => x.id === id)
  if (!h) return Promise.resolve(false)
  const ops: Op[] = [{ c: 'harvests', del: [id] }]
  const tx = data.transactions.find((t) => t.id === h.incomeId)
  if (tx) ops.push(withIncome ? { c: 'transactions', del: [tx.id] } : { c: 'transactions', put: [{ ...tx, harvestId: '', updatedAt: nowISO() }] })
  return commit(ops)
}

// ---------- transactions ----------

export type TxInput = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'houseName' | 'batchCode' | 'harvestId'> & { id?: string }

export async function saveTx(input: TxInput) {
  const prev = data.transactions.find((t) => t.id === input.id)
  const rec = cleanTx({ ...prev, ...stamp(input, prev), houseName: houseName(input.houseId, prev?.houseName ?? ''), batchCode: batchCode(input.batchId, prev?.batchCode ?? ''), harvestId: prev?.harvestId ?? '' } as never)
  if (!rec) return null
  return (await commit([{ c: 'transactions', put: [rec] }])) ? rec : null
}

export function deleteTx(id: string) {
  const t = data.transactions.find((x) => x.id === id)
  if (!t) return Promise.resolve(false)
  const h = data.harvests.find((x) => x.incomeId === id)
  const ops: Op[] = [{ c: 'transactions', del: [id] }]
  if (h) ops.push({ c: 'harvests', put: [{ ...h, incomeId: '', updatedAt: nowISO() }] })
  return commit(ops)
}

// ---------- journal ----------

export type JournalInput = Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }

export async function saveJournal(input: JournalInput, photos: { add: PhotoRecord[]; remove: string[] }) {
  const prev = data.journals.find((j) => j.id === input.id)
  const rec = stamp(input, prev) as JournalEntry
  return (await commit([{ c: 'journals', put: [rec] }], photos.add.length || photos.remove.length ? { put: photos.add, del: photos.remove } : undefined)) ? rec : null
}

export function deleteJournal(id: string) {
  const j = data.journals.find((x) => x.id === id)
  return commit([{ c: 'journals', del: [id] }], j?.photoIds.length ? { del: j.photoIds } : undefined)
}

// ---------- calculators ----------

export function addCalcHistory(h: Omit<CalculatorHistory, 'id' | 'createdAt' | 'updatedAt'>) {
  const rec = stamp(h as typeof h & { id?: string }) as CalculatorHistory
  const old = data.calcHistory.filter((x) => x.calc === h.calc).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(19)
  return commit([{ c: 'calcHistory', put: [rec], del: old.map((o) => o.id) }])
}
export const deleteCalcHistory = (id: string) => commit([{ c: 'calcHistory', del: [id] }])

// ---------- learning progress & favourites ----------

export const progressOf = (key: string) => data.progress.find((p) => p.id === key)

function patchProgress(key: string, patch: Partial<ContentProgress>) {
  const prev = progressOf(key) ?? { id: key, read: false, readAt: '', favorite: false, updatedAt: '' }
  return commit([{ c: 'progress', put: [{ ...prev, ...patch, updatedAt: nowISO() }] }])
}
export function markRead(key: string, read = true) {
  const p = progressOf(key)
  if (p?.read === read) return Promise.resolve(true)
  return patchProgress(key, { read, readAt: read ? nowISO() : '' })
}
export const toggleFavorite = (key: string) => patchProgress(key, { favorite: !progressOf(key)?.favorite })

// ---------- whole-database ----------

export async function replaceData(next: AppData, photos: PhotoRecord[]): Promise<boolean> {
  try {
    await replaceAll(next, photos)
  } catch {
    return false
  }
  data = next
  emit()
  return true
}

export async function clearAll() {
  return replaceData(emptyData(), [])
}

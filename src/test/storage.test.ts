import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildBackup, parseBackup } from '../database/backup'
import { DB_NAME, getAllPhotos } from '../database/db'
import type { BatchInput, HarvestInput } from '../services/store'

// Minimal localStorage for the node test environment.
const mem = new Map<string, string>()
;(globalThis as { localStorage?: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, String(v)), removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(), key: (i: number) => [...mem.keys()][i] ?? null, get length() { return mem.size },
} as Storage

async function fresh() {
  vi.resetModules()
  const store = await import('../services/store')
  await store.initStore()
  return store
}
async function restart() {
  ;(await import('../database/db')).closeDB()
  return fresh()
}
const house = { name: 'Kumbung A', speciesId: 'tiram-putih', lengthM: 6, widthM: 4, capacity: 3000, startDate: '2026-11-01', description: '', condition: 'baik' as const, archived: false }
const batchIn = (p: Partial<BatchInput> = {}): BatchInput => ({
  code: 'TRP-01', speciesId: 'tiram-putih', houseId: '', total: 1000, origin: 'beli', madeDate: '2026-11-01', inoculationDate: '', incubationDate: '2026-11-01', spawnSource: '', cost: 3_000_000,
  notes: '', status: 'inkubasi', ...p,
})
const harvestIn = (p: Partial<HarvestInput> = {}): HarvestInput => ({ date: '2026-12-15', speciesId: 'tiram-putih', houseId: '', batchId: '', bags: 0, grams: 12_500, quality: 'A', pricePerKg: 16_000, note: '', ...p })

beforeEach(async () => {
  ;(await import('../database/db')).closeDB()
  await new Promise<void>((res) => {
    const r = indexedDB.deleteDatabase(DB_NAME)
    r.onsuccess = r.onerror = r.onblocked = () => res()
  })
  mem.clear()
})

describe('farm data in IndexedDB', () => {
  it('creates a kumbung and batch, moves bags, and keeps it after restart', async () => {
    let s = await fresh()
    const h = (await s.saveHouse(house))!
    expect(s.validateBatch({ code: ' ', total: 10 })).toBeTruthy()
    expect(s.validateBatch({ code: 'X', total: 0 })).toBeTruthy()
    const b = (await s.saveBatch(batchIn({ houseId: h.id }), { recordExpense: true }))!
    expect(b.houseName).toBe('Kumbung A')
    expect(s.getData().transactions).toHaveLength(1)
    expect(await s.moveBatchBags(b.id, 'inkubasi', 'kontaminasi', 30, '2026-11-20', 'Hijau')).toBe(true)
    expect(await s.setBatchStatus(b.id, 'produksi', 970, '2026-12-01', '')).toBe(true)
    s = await restart()
    const got = s.getData().batches[0]
    expect(got.status).toBe('produksi')
    expect(got.counts).toMatchObject({ produksi: 970, kontaminasi: 30, inkubasi: 0 })
    expect(s.getData().statusRecords.map((r) => r.kind).sort()).toEqual(['buat', 'pindah', 'status'])
  })

  it('harvest with income is linked, and deleting kumbung/batch keeps history readable', async () => {
    let s = await fresh()
    const h = (await s.saveHouse(house))!
    const b = (await s.saveBatch(batchIn({ houseId: h.id })))!
    const hv = (await s.saveHarvest(harvestIn({ batchId: b.id }), { asIncome: true }))!
    expect(hv.houseId).toBe(h.id)
    const inc = s.getData().transactions.find((t) => t.id === hv.incomeId)!
    expect(inc.amount).toBe(200_000)
    expect(inc.harvestId).toBe(hv.id)
    // Editing the weight keeps one linked income in step, never two.
    await s.saveHarvest({ ...harvestIn({ batchId: b.id, grams: 10_000 }), id: hv.id }, { asIncome: true })
    expect(s.getData().transactions.filter((t) => t.type === 'pemasukan')).toHaveLength(1)
    expect(s.getData().transactions[0].amount).toBe(160_000)
    await s.deleteBatch(b.id)
    await s.deleteHouse(h.id)
    s = await restart()
    const left = s.getData().harvests[0]
    expect(left.batchCode).toBe('TRP-01')
    expect(left.houseName).toBe('Kumbung A')
    expect(s.getData().transactions).toHaveLength(1)
    expect(s.getData().batches).toHaveLength(0)
  })

  it('repeating activity creates the next one when done', async () => {
    const s = await fresh()
    await s.saveActivity({ title: 'Siram', type: 'penyiraman', date: '2026-12-20', time: '07:00', houseId: '', batchId: '', note: '', priority: 'sedang', remind: false, remindBefore: 0, repeat: 'daily', repeatEvery: 1 })
    const a = s.getData().activities[0]
    await s.toggleActivity(a.id)
    const acts = s.getData().activities
    expect(acts).toHaveLength(2)
    expect(acts.find((x) => !x.done)!.date).toBe('2026-12-21')
  })

  it('backs up and restores everything including journal photos', async () => {
    let s = await fresh()
    await s.saveHouse(house)
    const photo = { id: 'p1', blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' }), type: 'image/jpeg', createdAt: new Date().toISOString() }
    await s.saveJournal({ title: 'Hari 1', date: '2026-12-20', body: 'Miselium tumbuh', houseId: '', batchId: '', tags: ['Miselium'], photoIds: ['p1'] }, { add: [photo], remove: [] })
    s.setPrefs({ name: 'Budi' })
    const file = JSON.stringify(await buildBackup(s.getData(), s.getPrefs(), await getAllPhotos()))
    await s.clearAll()
    expect(s.getData().houses).toHaveLength(0)
    expect(await getAllPhotos()).toHaveLength(0)
    const parsed = parseBackup(file)
    if (!parsed.ok) throw new Error(parsed.error)
    expect(parsed.counts).toMatchObject({ houses: 1, journals: 1, photos: 1 })
    expect(parsed.preferences.name).toBe('Budi')
    expect(await s.replaceData(parsed.data, parsed.photos)).toBe(true)
    s = await restart()
    expect(s.getData().journals[0].photoIds).toEqual(['p1'])
    expect((await getAllPhotos()).map((p) => p.id)).toEqual(['p1'])
  })

  it('remembers preferences in localStorage, not IndexedDB', async () => {
    let s = await fresh()
    s.setPrefs({ onboarded: true, theme: 'dark', name: 'Sari' })
    s = await restart()
    expect(s.getPrefs()).toMatchObject({ onboarded: true, theme: 'dark', name: 'Sari' })
  })
})

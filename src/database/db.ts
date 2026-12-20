// IndexedDB persistence: one object store per collection, a `photos` store for
// journal photo Blobs, and a `meta` store. Schema changes go through numbered
// migrations that only add stores/indexes or transform records in place, so an
// app update never drops user data. If IndexedDB cannot be opened, a
// localStorage fallback keeps the app usable (without photos).
import { COLLECTIONS, type AppData, type CollectionName, type PhotoRecord } from '../types/models'

export const DB_NAME = 'budidaya-jamur-konsumsi'
export const DB_VERSION = 2
const FALLBACK_KEY = 'bjk:data'

export const emptyData = (): AppData => ({
  houses: [], batches: [], statusRecords: [], envRecords: [], activities: [], harvests: [], transactions: [], journals: [], calcHistory: [], progress: [],
})

/** migrations[n] upgrades a database from version n to n + 1. */
export const migrations: ((db: IDBDatabase, tx: IDBTransaction) => void)[] = [
  // 0 -> 1: initial schema
  (db) => {
    for (const c of COLLECTIONS) if (!db.objectStoreNames.contains(c)) db.createObjectStore(c, { keyPath: 'id' })
    if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' })
    if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' })
  },
  // 1 -> 2: indexes for lookups by kumbung, batch and date
  (_db, tx) => {
    const add = (store: string, name: string, key: string) => {
      const s = tx.objectStore(store)
      if (!s.indexNames.contains(name)) s.createIndex(name, key)
    }
    add('batches', 'houseId', 'houseId')
    add('statusRecords', 'batchId', 'batchId')
    add('envRecords', 'houseId', 'houseId')
    add('activities', 'date', 'date')
    add('harvests', 'date', 'date')
    add('transactions', 'date', 'date')
    add('journals', 'date', 'date')
  },
]

let dbPromise: Promise<IDBDatabase> | null = null
let fallback = false

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((res, rej) => {
    tx.oncomplete = () => res()
    tx.onerror = () => rej(tx.error)
    tx.onabort = () => rej(tx.error ?? new Error('Transaction aborted'))
  })
}

export function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'))
    const r = indexedDB.open(DB_NAME, DB_VERSION)
    r.onupgradeneeded = (e) => {
      const db = r.result
      const tx = r.transaction!
      for (let v = e.oldVersion; v < DB_VERSION; v++) migrations[v](db, tx)
    }
    r.onsuccess = () => {
      const db = r.result
      db.onversionchange = () => {
        db.close()
        dbPromise = null
      }
      resolve(db)
    }
    r.onerror = () => reject(r.error)
    r.onblocked = () => reject(new Error('Database upgrade blocked'))
  })
  dbPromise.catch(() => (dbPromise = null))
  return dbPromise
}

export const usingFallback = () => fallback

let fallbackData: AppData = emptyData()
function readFallback(): AppData {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY)
    return raw ? { ...emptyData(), ...(JSON.parse(raw) as AppData) } : emptyData()
  } catch {
    return emptyData()
  }
}
const writeFallback = () => localStorage.setItem(FALLBACK_KEY, JSON.stringify(fallbackData))

/** Read every collection (not photos). Returns raw records; the caller validates them. */
export async function loadAll(): Promise<AppData> {
  try {
    const db = await openDB()
    const tx = db.transaction(COLLECTIONS, 'readonly')
    const out = emptyData()
    await Promise.all(COLLECTIONS.map(async (c) => ((out as unknown as Record<string, unknown>)[c] = await req(tx.objectStore(c).getAll()))))
    db.transaction('meta', 'readwrite').objectStore('meta').put({ key: 'schema', version: DB_VERSION, openedAt: new Date().toISOString() })
    return out
  } catch {
    fallback = true
    fallbackData = readFallback()
    return fallbackData
  }
}

export type Op = { c: CollectionName; put?: object[]; del?: string[] }

/** Several writes and deletes across collections (and photos), all-or-nothing. */
export async function batch(ops: Op[], photos?: { put?: PhotoRecord[]; del?: string[] }): Promise<void> {
  if (!ops.length && !photos) return
  if (fallback) {
    for (const o of ops) {
      const map = new Map((fallbackData[o.c] as { id: string }[]).map((r) => [r.id, r]))
      for (const id of o.del ?? []) map.delete(id)
      for (const r of (o.put ?? []) as { id: string }[]) map.set(r.id, r)
      fallbackData = { ...fallbackData, [o.c]: [...map.values()] }
    }
    return writeFallback()
  }
  const db = await openDB()
  const stores: string[] = [...new Set(ops.map((o) => o.c))]
  if (photos) stores.push('photos')
  const tx = db.transaction(stores, 'readwrite')
  for (const o of ops) {
    const s = tx.objectStore(o.c)
    for (const id of o.del ?? []) s.delete(id)
    for (const r of o.put ?? []) s.put(r)
  }
  if (photos) {
    const s = tx.objectStore('photos')
    for (const id of photos.del ?? []) s.delete(id)
    for (const r of photos.put ?? []) s.put(r)
  }
  return done(tx)
}

/** Replace every record (and optionally every cover) in one transaction (import / clear). */
export async function replaceAll(data: AppData, photos?: PhotoRecord[]): Promise<void> {
  if (fallback) {
    fallbackData = data
    return writeFallback()
  }
  const db = await openDB()
  const stores: string[] = [...COLLECTIONS]
  if (photos) stores.push('photos')
  const tx = db.transaction(stores, 'readwrite')
  for (const c of COLLECTIONS) {
    const s = tx.objectStore(c)
    s.clear()
    for (const r of data[c]) s.put(r)
  }
  if (photos) {
    const s = tx.objectStore('photos')
    s.clear()
    for (const r of photos) s.put(r)
  }
  return done(tx)
}

export async function getPhoto(id: string): Promise<PhotoRecord | null> {
  if (fallback || !id) return null
  try {
    const db = await openDB()
    return ((await req(db.transaction('photos').objectStore('photos').get(id))) as PhotoRecord | undefined) ?? null
  } catch {
    return null
  }
}

export async function getAllPhotos(): Promise<PhotoRecord[]> {
  if (fallback) return []
  const db = await openDB()
  return (await req(db.transaction('photos').objectStore('photos').getAll())) as PhotoRecord[]
}

export function closeDB() {
  dbPromise?.then((d) => d.close()).catch(() => {})
  dbPromise = null
}

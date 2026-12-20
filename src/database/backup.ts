// JSON backup export/import and CSV export. Journal photos travel inside the backup
// as base64 data URLs (they were downscaled when added); on restore they become Blobs again.
import { categoryLabel, QUALITY, TX_TYPE } from '../lib/labels'
import { harvestValue } from '../lib/finance'
import { COLLECTIONS, type AppData, type HarvestRecord, type PhotoRecord, type Prefs, type Transaction } from '../types/models'
import { sanitizeData } from './validate'

export const BACKUP_APP = 'budidaya-jamur-konsumsi'
export const BACKUP_VERSION = 1
const MAX_PHOTO_CHARS = 4_000_000

export interface BackupFile {
  app: typeof BACKUP_APP
  backupVersion: number
  exportedAt: string
  preferences: Partial<Prefs>
  data: AppData
  /** photoId -> data URL */
  photos: Record<string, string>
}

export async function blobToDataURL(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return `data:${blob.type || 'image/jpeg'};base64,${btoa(bin)}`
}

export function dataURLToBlob(url: string): Blob | null {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(url)
  if (!m) return null
  try {
    const bin = atob(m[2])
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return new Blob([bytes], { type: m[1] })
  } catch {
    return null
  }
}

export async function buildBackup(data: AppData, prefs: Prefs, photos: PhotoRecord[], now = new Date()): Promise<BackupFile> {
  const used = new Set(data.journals.flatMap((j) => j.photoIds))
  const out: Record<string, string> = {}
  for (const p of photos) if (used.has(p.id)) out[p.id] = await blobToDataURL(p.blob)
  const { name, theme, fontSize, weightUnit, customUnitName, customUnitGrams, defaultPricePerKg } = prefs
  return { app: BACKUP_APP, backupVersion: BACKUP_VERSION, exportedAt: now.toISOString(), preferences: { name, theme, fontSize, weightUnit, customUnitName, customUnitGrams, defaultPricePerKg }, data, photos: out }
}

export function fileStamp(now = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}

export const backupFilename = (now = new Date()) => `budidaya-jamur-cadangan-${fileStamp(now)}.json`

/** Older backup formats are upgraded here, one version at a time. */
const backupMigrations: Record<number, (b: Record<string, unknown>) => Record<string, unknown>> = {}

export type ParsedBackup =
  | { ok: true; data: AppData; preferences: Partial<Prefs>; photos: PhotoRecord[]; exportedAt: string; dropped: number; counts: Record<string, number> }
  | { ok: false; error: string }

export function parseBackup(text: string): ParsedBackup {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'Berkas ini bukan JSON yang valid atau sudah rusak.' }
  }
  if (!raw || typeof raw !== 'object' || (raw as Record<string, unknown>).app !== BACKUP_APP) return { ok: false, error: 'Berkas ini bukan cadangan dari aplikasi Budidaya Jamur Konsumsi.' }
  let b = raw as Record<string, unknown>
  let v = Number(b.backupVersion)
  if (!Number.isInteger(v) || v < 1) return { ok: false, error: 'Versi cadangan tidak dikenali.' }
  if (v > BACKUP_VERSION) return { ok: false, error: 'Cadangan ini dibuat oleh versi aplikasi yang lebih baru. Perbarui aplikasi, lalu coba lagi.' }
  while (v < BACKUP_VERSION) {
    b = backupMigrations[v](b)
    v++
  }
  if (!b.data || typeof b.data !== 'object') return { ok: false, error: 'Cadangan tidak berisi data.' }
  const { data, dropped } = sanitizeData(b.data)
  const rawPhotos = b.photos && typeof b.photos === 'object' ? (b.photos as Record<string, unknown>) : {}
  const photos: PhotoRecord[] = []
  const now = new Date().toISOString()
  const seen = new Set<string>()
  data.journals = data.journals.map((j) => {
    const ids = j.photoIds.filter((id) => {
      if (seen.has(id)) return true
      const url = rawPhotos[id]
      const blob = typeof url === 'string' && url.length < MAX_PHOTO_CHARS ? dataURLToBlob(url) : null
      if (!blob) return false
      seen.add(id)
      photos.push({ id, blob, type: blob.type, createdAt: now })
      return true
    })
    return ids.length === j.photoIds.length ? j : { ...j, photoIds: ids }
  })
  const counts: Record<string, number> = Object.fromEntries(COLLECTIONS.map((c) => [c, data[c].length]))
  counts.photos = photos.length
  const pr = (b.preferences && typeof b.preferences === 'object' ? b.preferences : {}) as Partial<Prefs>
  return { ok: true, data, dropped, counts, photos, preferences: pr, exportedAt: typeof b.exportedAt === 'string' ? b.exportedAt : '' }
}

/** Merge: records from the backup are added; for the same id the newer one wins. */
export function mergeData(cur: AppData, inc: AppData): AppData {
  const out = { ...cur }
  for (const c of COLLECTIONS) {
    const map = new Map((cur[c] as { id: string; updatedAt: string }[]).map((r) => [r.id, r]))
    for (const r of inc[c] as { id: string; updatedAt: string }[]) {
      const prev = map.get(r.id)
      if (!prev || prev.updatedAt < r.updatedAt) map.set(r.id, r)
    }
    ;(out as Record<string, unknown>)[c] = [...map.values()]
  }
  return sanitizeData(out).data
}

// ---------- CSV ----------

function cell(v: string | number): string {
  const s = String(v ?? '')
  // Avoid spreadsheet formula injection, then quote when needed.
  const safe = /^[=+\-@\t\r]/.test(s) && typeof v === 'string' ? `'${s}` : s
  return /[",;\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function toCSV(header: string[], rows: (string | number)[][]): string {
  // BOM so Excel opens UTF-8 correctly; semicolon-free comma CSV with dot decimals.
  return '\uFEFF' + [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n'
}

export function harvestCSV(list: HarvestRecord[], speciesName: (id: string) => string) {
  const rows = [...list].sort((a, b) => a.date.localeCompare(b.date)).map((h) => [h.date, speciesName(h.speciesId), h.houseName, h.batchCode, h.bags, h.grams / 1000, QUALITY[h.quality].label, h.pricePerKg, harvestValue(h), h.note])
  return toCSV(['Tanggal', 'Jenis jamur', 'Kumbung', 'Batch', 'Baglog dipanen', 'Berat (kg)', 'Kualitas', 'Harga per kg (Rp)', 'Nilai (Rp)', 'Catatan'], rows)
}

export function txCSV(list: Transaction[]) {
  const rows = [...list].sort((a, b) => a.date.localeCompare(b.date)).map((t) => [t.date, TX_TYPE[t.type].label, categoryLabel(t.type, t.category), t.amount, t.houseName, t.batchCode, t.note])
  return toCSV(['Tanggal', 'Jenis', 'Kategori', 'Jumlah (Rp)', 'Kumbung', 'Batch', 'Catatan'], rows)
}

export function productionCSV(rows: { name: string; harvests: number; grams: number; bags: number; gramsPerBag: number }[], label: string) {
  return toCSV([label, 'Jumlah panen', 'Total (kg)', 'Jumlah baglog', 'Rata-rata per baglog (g)'], rows.map((r) => [r.name, r.harvests, r.grams / 1000, r.bags || '', r.bags ? Math.round(r.gramsPerBag) : '']))
}

// Derived views over user data: harvest estimates (always labelled as estimates,
// never mixed with actual harvests) and the recent-activity feed.
import { speciesName, TIMING } from '../data/species'
import type { AppData, BaglogBatch } from '../types/models'
import { addDays, daysBetween } from './date'
import { fmtRp, fmtWeight } from './format'
import { ACTIVITY, BAG_STATUS, categoryLabel, TX_TYPE } from './labels'

export interface Estimate {
  batch: BaglogBatch
  kind: 'siap' | 'panen-pertama' | 'panen-berikutnya'
  from: string
  to: string
  basis: string
}

/** Statuses' latest change date for a batch (from the status history). */
function lastChange(d: AppData, b: BaglogBatch, to: string): string {
  const recs = d.statusRecords.filter((r) => r.batchId === b.id && r.to === to).sort((a, c) => c.date.localeCompare(a.date))
  return recs[0]?.date ?? ''
}

export function harvestEstimates(d: AppData, ref: string): Estimate[] {
  const out: Estimate[] = []
  for (const b of d.batches) {
    if (b.archived) continue
    const t = TIMING[b.speciesId]
    if (!t) continue
    if (b.counts.inkubasi > 0 && (b.status === 'inkubasi' || b.status === 'inokulasi')) {
      const start = b.incubationDate || b.inoculationDate
      if (start) out.push({ batch: b, kind: 'siap', from: addDays(start, t.incubation.min), to: addDays(start, t.incubation.max), basis: `Inkubasi ${speciesName(b.speciesId)} umumnya ${t.incubation.min}–${t.incubation.max} hari sejak ${start === b.incubationDate ? 'mulai inkubasi' : 'inokulasi'}.` })
    }
    if (b.counts.produksi > 0) {
      const last = d.harvests.filter((h) => h.batchId === b.id).map((h) => h.date).sort().pop()
      if (last) out.push({ batch: b, kind: 'panen-berikutnya', from: addDays(last, t.flush.min), to: addDays(last, t.flush.max), basis: `Jeda antar panen umumnya ${t.flush.min}–${t.flush.max} hari setelah panen terakhir (${last}).` })
      else {
        const opened = lastChange(d, b, 'produksi')
        if (opened) out.push({ batch: b, kind: 'panen-pertama', from: addDays(opened, t.firstHarvest.min), to: addDays(opened, t.firstHarvest.max), basis: `Panen pertama umumnya ${t.firstHarvest.min}–${t.firstHarvest.max} hari setelah baglog dibuka (${opened}).` })
      }
    }
  }
  // drop estimates that ended long ago; soonest first
  return out.filter((e) => daysBetween(ref, e.to) >= -7).sort((a, c) => a.from.localeCompare(c.from))
}

export const ESTIMATE_LABEL: Record<Estimate['kind'], string> = { siap: 'Perkiraan siap produksi', 'panen-pertama': 'Perkiraan panen pertama', 'panen-berikutnya': 'Perkiraan panen berikutnya' }

export interface FeedItem {
  id: string
  at: string // ISO timestamp for sorting
  date: string
  kind: 'batch' | 'panen' | 'uang' | 'jurnal' | 'kondisi' | 'jadwal' | 'kumbung'
  title: string
  sub: string
  to: string
}

export function activityFeed(d: AppData, limit = 30): FeedItem[] {
  const code = new Map(d.batches.map((b) => [b.id, b.code]))
  const house = new Map(d.houses.map((h) => [h.id, h.name]))
  const items: FeedItem[] = []
  for (const r of d.statusRecords) {
    const c = code.get(r.batchId) ?? 'Batch'
    const title = r.kind === 'buat' ? `Batch ${c} dibuat` : r.kind === 'status' ? `${c}: ${BAG_STATUS[r.from as keyof typeof BAG_STATUS]?.short ?? ''} → ${BAG_STATUS[r.to as keyof typeof BAG_STATUS]?.short ?? ''}` : r.kind === 'pindah' ? `${c}: ${r.qty} baglog → ${BAG_STATUS[r.to as keyof typeof BAG_STATUS]?.short ?? ''}` : `${c} diubah`
    items.push({ id: r.id, at: r.createdAt, date: r.date, kind: 'batch', title, sub: r.note || (r.kind === 'buat' ? `${r.qty} baglog` : ''), to: `/budidaya/batch/${r.batchId}` })
  }
  for (const h of d.harvests) items.push({ id: h.id, at: h.createdAt, date: h.date, kind: 'panen', title: `Panen ${fmtWeight(h.grams)}`, sub: [speciesName(h.speciesId), house.get(h.houseId) ?? h.houseName, code.get(h.batchId) ?? h.batchCode].filter(Boolean).join(' · '), to: `/panen/${h.id}/edit` })
  for (const t of d.transactions) items.push({ id: t.id, at: t.createdAt, date: t.date, kind: 'uang', title: `${TX_TYPE[t.type].label} ${fmtRp(t.amount)}`, sub: categoryLabel(t.type, t.category), to: `/keuangan/${t.id}/edit` })
  for (const j of d.journals) items.push({ id: j.id, at: j.createdAt, date: j.date, kind: 'jurnal', title: j.title || 'Catatan jurnal', sub: j.body.slice(0, 80), to: `/budidaya/jurnal/${j.id}` })
  for (const e of d.envRecords) items.push({ id: e.id, at: e.createdAt, date: e.at.slice(0, 10), kind: 'kondisi', title: `Kondisi ${house.get(e.houseId) ?? 'kumbung'}`, sub: [e.tempC !== null ? `${e.tempC} °C` : '', e.humidity !== null ? `${e.humidity}%` : ''].filter(Boolean).join(' · '), to: `/budidaya/kumbung/${e.houseId}` })
  for (const a of d.activities) if (a.done) items.push({ id: a.id, at: a.doneAt || a.updatedAt, date: a.doneAt.slice(0, 10) || a.date, kind: 'jadwal', title: `Selesai: ${a.title}`, sub: ACTIVITY[a.type].label, to: `/budidaya/jadwal/${a.id}/edit` })
  for (const h of d.houses) items.push({ id: h.id, at: h.createdAt, date: h.createdAt.slice(0, 10), kind: 'kumbung', title: `Kumbung ${h.name} ditambahkan`, sub: '', to: `/budidaya/kumbung/${h.id}` })
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
}

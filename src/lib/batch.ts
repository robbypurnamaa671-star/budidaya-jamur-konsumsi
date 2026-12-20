// Baglog batch logic: per-status bag counts that always add up to the batch total.
import { BAG_STATUSES, type BagCounts, type BagStatus, type BaglogBatch } from '../types/models'
import { safeDiv } from './format'
import { ACTIVE_STATUSES } from './labels'

export const emptyCounts = (): BagCounts => Object.fromEntries(BAG_STATUSES.map((s) => [s, 0])) as BagCounts

export function countsFor(total: number, status: BagStatus): BagCounts {
  return { ...emptyCounts(), [status]: total }
}

export const sumCounts = (c: BagCounts) => BAG_STATUSES.reduce((a, s) => a + (c[s] || 0), 0)

const order = (s: BagStatus) => BAG_STATUSES.indexOf(s)
/** Statuses before production; bags declared not productive from here count as failed. */
export const isPreProduction = (s: BagStatus) => order(s) <= order('siap')

/**
 * Move `qty` bags from one status to another. Returns null when the move is not possible.
 * Bags leaving a pre-production status for "tidak produktif" are counted as failed.
 */
export function moveBags(b: Pick<BaglogBatch, 'counts' | 'failedEarly'>, from: BagStatus, to: BagStatus, qty: number): { counts: BagCounts; failedEarly: number } | null {
  if (from === to || !Number.isInteger(qty) || qty <= 0 || qty > (b.counts[from] ?? 0)) return null
  const counts = { ...b.counts, [from]: b.counts[from] - qty, [to]: (b.counts[to] ?? 0) + qty }
  const failedEarly = b.failedEarly + (to === 'tidak-produktif' && isPreProduction(from) ? qty : 0)
  return { counts, failedEarly }
}

/**
 * Change the total (e.g. a typo when creating the batch). The difference is applied to
 * the batch's main status; a reduction can't take more bags than that status holds.
 */
export function resizeCounts(b: Pick<BaglogBatch, 'counts' | 'status' | 'total'>, total: number): BagCounts | null {
  const diff = total - b.total
  const next = { ...b.counts, [b.status]: b.counts[b.status] + diff }
  if (next[b.status] < 0) return null
  return next
}

export interface BatchMetrics {
  total: number
  active: number
  productive: number
  contaminated: number
  notProductive: number
  failed: number
  successPct: number
  contaminationPct: number
}

export function batchMetrics(b: Pick<BaglogBatch, 'counts' | 'total' | 'failedEarly'>): BatchMetrics {
  const c = b.counts
  const active = ACTIVE_STATUSES.reduce((a, s) => a + c[s], 0)
  const failed = c.kontaminasi + b.failedEarly
  return {
    total: b.total,
    active,
    productive: c.produksi,
    contaminated: c.kontaminasi,
    notProductive: c['tidak-produktif'],
    failed,
    successPct: b.total ? safeDiv(b.total - failed, b.total) * 100 : 0,
    contaminationPct: safeDiv(c.kontaminasi, b.total) * 100,
  }
}

export function sumMetrics(list: Pick<BaglogBatch, 'counts' | 'total' | 'failedEarly'>[]): BatchMetrics {
  const counts = emptyCounts()
  let total = 0
  let failedEarly = 0
  for (const b of list) {
    total += b.total
    failedEarly += b.failedEarly
    for (const s of BAG_STATUSES) counts[s] += b.counts[s] || 0
  }
  return batchMetrics({ counts, total, failedEarly })
}

export function sumCountsOf(list: Pick<BaglogBatch, 'counts'>[]): BagCounts {
  const counts = emptyCounts()
  for (const b of list) for (const s of BAG_STATUSES) counts[s] += b.counts[s] || 0
  return counts
}

/** A sensible next stage to suggest when the user updates a batch. */
export function nextStatus(s: BagStatus): BagStatus {
  const flow: Partial<Record<BagStatus, BagStatus>> = { persiapan: 'sterilisasi', sterilisasi: 'inokulasi', inokulasi: 'inkubasi', inkubasi: 'siap', siap: 'produksi', produksi: 'selesai', 'tidak-produktif': 'selesai', kontaminasi: 'selesai' }
  return flow[s] ?? s
}

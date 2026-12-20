import { Plus, Search, X } from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { termById } from '../data/glossary'
import { SPECIES } from '../data/species'
import { BAG_STATUS } from '../lib/labels'
import { moneyText, parseNum } from '../lib/format'
import { cx } from '../lib/util'
import { useData } from '../services/store'
import { BAG_STATUSES, type BagCounts } from '../types/models'
import { Select, Sheet } from './ui'

// ---------- glossary-aware text ----------

let openTerm: ((id: string) => void) | null = null

export function TermHost() {
  const [id, setId] = useState('')
  openTerm = setId
  const t = termById(id)
  return (
    <Sheet open={!!t} onClose={() => setId('')} title={t?.term}>
      <p className="pb-2 leading-relaxed">{t?.short}</p>
      <p className="pb-2 text-xs text-muted">Lihat semua istilah di Belajar → Glosarium.</p>
    </Sheet>
  )
}

/** Inline text with [[term]] / [[term|label]] glossary links. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g)
  return (
    <>
      {parts.map((p, i) => {
        const m = /^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/.exec(p)
        if (!m) return <Fragment key={i}>{p}</Fragment>
        const t = termById(m[1])
        const label = m[2] ?? t?.term.toLowerCase() ?? m[1]
        if (!t) return <Fragment key={i}>{label}</Fragment>
        return (
          <button key={i} type="button" className="term-link" onClick={() => openTerm?.(t.id)}>
            {label}
          </button>
        )
      })}
    </>
  )
}

/** Article body: paragraphs, "## " headings, "- " bullets, "> " notes. */
export function RichText({ body }: { body: string }) {
  const blocks = body.trim().split(/\n\s*\n/)
  return (
    <div className="prose-text">
      {blocks.map((b, i) => {
        const lines = b.split('\n')
        if (lines.every((l) => l.startsWith('- ')))
          return (
            <ul key={i} className="my-3 space-y-1.5 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span><Inline text={l.slice(2)} /></span>
                </li>
              ))}
            </ul>
          )
        if (b.startsWith('## '))
          return (
            <Fragment key={i}>
              <h3 className="mb-1 mt-5 font-display text-lg font-semibold">{lines[0].slice(3)}</h3>
              {lines.length > 1 && <RichText body={lines.slice(1).join('\n')} />}
            </Fragment>
          )
        if (b.startsWith('> '))
          return (
            <p key={i} className="my-4 rounded-2xl border-l-4 border-accent bg-accent-soft/60 px-4 py-3 text-[0.95rem]">
              <Inline text={b.slice(2)} />
            </p>
          )
        return (
          <p key={i} className="mt-3">
            <Inline text={b} />
          </p>
        )
      })}
    </div>
  )
}

export function BulletList({ items, tone = 'accent', numbered }: { items: string[]; tone?: 'accent' | 'danger' | 'brown'; numbered?: boolean }) {
  return (
    <ul className="space-y-2">
      {items.map((t, i) => (
        <li key={i} className="flex gap-3 leading-relaxed">
          {numbered ? (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-strong">{i + 1}</span>
          ) : (
            <span className={cx('mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full', tone === 'danger' ? 'bg-danger' : tone === 'brown' ? 'bg-brown' : 'bg-accent')} />
          )}
          <span className="min-w-0 flex-1"><Inline text={t} /></span>
        </li>
      ))}
    </ul>
  )
}

// ---------- inputs ----------

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 focus-within:border-accent">
      <Search size={18} className="shrink-0 text-muted" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70" />
      {value && (
        <button type="button" aria-label="Hapus pencarian" onClick={() => onChange('')} className="text-muted">
          <X size={18} />
        </button>
      )}
    </div>
  )
}

export function MoneyInput({ value, onChange, id, invalid, placeholder = '0' }: { value: string; onChange: (v: string) => void; id?: string; invalid?: boolean; placeholder?: string }) {
  return (
    <div className={cx('flex min-h-12 items-center rounded-2xl border bg-surface px-3.5 focus-within:border-accent', invalid ? 'border-danger' : 'border-line')}>
      <span className="mr-2 text-sm font-medium text-muted">Rp</span>
      <input id={id} inputMode="numeric" autoComplete="off" value={value} placeholder={placeholder} onChange={(e) => onChange(moneyText(e.target.value))} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/60" />
    </div>
  )
}

export const moneyVal = (s: string) => {
  const n = parseNum(s)
  return Number.isFinite(n) ? Math.round(n) : 0
}

export function HouseSelect({ value, onChange, allowNone = true, noneLabel = 'Tanpa kumbung' }: { value: string; onChange: (v: string) => void; allowNone?: boolean; noneLabel?: string }) {
  const houses = useData((d) => d.houses)
  const opts = houses.filter((h) => !h.archived || h.id === value).map((h) => ({ value: h.id, label: h.name }))
  return <Select value={value} onChange={onChange} options={[...(allowNone ? [{ value: '', label: noneLabel }] : []), ...opts]} />
}

export function BatchSelect({ value, onChange, houseId, noneLabel = 'Tanpa batch' }: { value: string; onChange: (v: string) => void; houseId?: string; noneLabel?: string }) {
  const batches = useData((d) => d.batches)
  const opts = batches.filter((b) => (b.id === value || (!b.archived && (!houseId || b.houseId === houseId)))).map((b) => ({ value: b.id, label: `${b.code} · ${b.total} baglog` }))
  return <Select value={value} onChange={onChange} options={[{ value: '', label: noneLabel }, ...opts]} />
}

export function SpeciesSelect({ value, onChange, allowNone }: { value: string; onChange: (v: string) => void; allowNone?: boolean }) {
  return <Select value={value} onChange={onChange} options={[...(allowNone ? [{ value: '', label: 'Belum ditentukan' }] : []), ...SPECIES.map((s) => ({ value: s.id, label: s.name }))]} />
}

// ---------- visual helpers ----------

/** Horizontal stacked bar of bag counts by status, with a legend. */
export function StatusBar({ counts, total, legend = true, className }: { counts: BagCounts; total: number; legend?: boolean; className?: string }) {
  const parts = BAG_STATUSES.filter((s) => counts[s] > 0)
  return (
    <div className={className}>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-2" role="img" aria-label={parts.map((s) => `${BAG_STATUS[s].label} ${counts[s]}`).join(', ')}>
        {parts.map((s) => (
          <div key={s} style={{ width: `${(counts[s] / Math.max(1, total)) * 100}%`, background: BAG_STATUS[s].color }} />
        ))}
      </div>
      {legend && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          {parts.map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: BAG_STATUS[s].color }} />
              {BAG_STATUS[s].short} <b className="font-semibold text-ink">{counts[s].toLocaleString('id-ID')}</b>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function Ring({ pct, size = 64, stroke = 7, children, color = 'var(--c-accent)', track = 'var(--c-surface-2)' }: { pct: number; size?: number; stroke?: number; children?: ReactNode; color?: string; track?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.max(0, Math.min(100, pct))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} style={{ transition: 'stroke-dashoffset .6s' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-center">{children}</div>
    </div>
  )
}

export function Fab({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="fixed bottom-[calc(84px+var(--sab))] right-4 z-20 flex h-14 items-center gap-2 rounded-2xl bg-accent px-5 font-semibold text-accent-ink shadow-lg shadow-accent/30 transition active:scale-95">
      <Plus size={22} />
      <span>{label}</span>
    </button>
  )
}

export function KeyVal({ k, v, strong }: { k: ReactNode; v: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <span className="text-sm text-muted">{k}</span>
      <span className={cx('text-right', strong ? 'text-base font-bold' : 'text-sm font-medium')}>{v}</span>
    </div>
  )
}

export function IconTile({ icon, label, sub, onClick, tone = 'accent' }: { icon: ReactNode; label: string; sub?: string; onClick: () => void; tone?: 'accent' | 'brown' | 'sage' }) {
  return (
    <button type="button" onClick={onClick} className="card-shadow flex min-h-24 flex-col items-start gap-2 rounded-3xl border border-line/70 bg-surface p-3.5 text-left transition active:scale-[0.98]">
      <span className={cx('flex h-10 w-10 items-center justify-center rounded-2xl', tone === 'accent' && 'bg-accent-soft text-accent-strong', tone === 'brown' && 'bg-brown-soft text-brown-ink', tone === 'sage' && 'bg-sage-soft text-accent-strong')}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold leading-tight">{label}</span>
        {sub && <span className="mt-0.5 block text-xs leading-snug text-muted">{sub}</span>}
      </span>
    </button>
  )
}

/** Sticky bottom bar for form screens (the tab bar is hidden there). */
export function SaveBar({ children }: { children: ReactNode }) {
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl gap-2 px-4 py-3">{children}</div>
    </div>
  )
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-3">{children}</div>
}

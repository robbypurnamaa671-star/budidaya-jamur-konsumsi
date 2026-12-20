// Small dependency-free SVG charts. One y-axis per chart; tap/hover shows the value.
// Income vs expense colours (--series-in / --series-out) were checked for colour-blind
// separation in light and dark mode; each chart also has a legend and a table fallback.
import { useState } from 'react'
import { cx } from '../lib/util'

const W = 320
const H = 168
const PAD = { l: 38, r: 10, t: 14, b: 26 }

function niceMax(v: number) {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

function Tooltip({ x, y, lines }: { x: number; y: number; lines: string[] }) {
  const w = Math.max(...lines.map((l) => l.length)) * 5.6 + 14
  const left = Math.min(Math.max(x - w / 2, 2), W - w - 2)
  const top = Math.max(2, y - 16 - lines.length * 13)
  return (
    <g pointerEvents="none">
      <rect x={left} y={top} width={w} height={lines.length * 13 + 8} rx="6" fill="var(--c-ink)" opacity="0.94" />
      {lines.map((l, i) => (
        <text key={i} x={left + 7} y={top + 15 + i * 13} fontSize="10" fill="var(--c-bg)" fontWeight={i === 0 ? 700 : 500}>
          {l}
        </text>
      ))}
    </g>
  )
}

export interface LinePoint {
  label: string
  value: number | null
  tip?: string
}

/** One series over time with an optional recommended range band. */
export function LineChart({ points, band, unit, format = (v) => `${v}`, color = 'var(--chart-1)', label, minY }: { points: LinePoint[]; band?: { min: number; max: number }; unit: string; format?: (v: number) => string; color?: string; label: string; minY?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const vals = points.map((p) => p.value).filter((v): v is number => v !== null)
  if (!vals.length) return null
  const lo0 = Math.min(...vals, band?.min ?? Infinity, minY ?? Infinity)
  const hi0 = Math.max(...vals, band?.max ?? -Infinity)
  const span = Math.max(1, hi0 - lo0)
  const lo = Math.floor(lo0 - span * 0.15)
  const hi = Math.ceil(hi0 + span * 0.15)
  const iw = W - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const x = (i: number) => PAD.l + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw)
  const y = (v: number) => PAD.t + ih - ((v - lo) / (hi - lo)) * ih
  const ticks = [lo, (lo + hi) / 2, hi].map((t) => Math.round(t))
  let d = ''
  points.forEach((p, i) => {
    if (p.value === null) return
    d += `${d && points[i - 1]?.value !== null ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)} `
  })
  const labelEvery = Math.ceil(points.length / 6)
  const pick = (clientX: number, el: SVGSVGElement) => {
    const r = el.getBoundingClientRect()
    const px = ((clientX - r.left) / r.width) * W
    let best = 0
    points.forEach((_, i) => {
      if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i
    })
    setHover(best)
  }
  const hp = hover !== null ? points[hover] : null
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full touch-pan-y" role="img" aria-label={label} onPointerMove={(e) => pick(e.clientX, e.currentTarget)} onPointerDown={(e) => pick(e.clientX, e.currentTarget)} onPointerLeave={() => setHover(null)}>
      {band && <rect x={PAD.l} y={y(Math.min(hi, band.max))} width={iw} height={Math.max(0, y(Math.max(lo, band.min)) - y(Math.min(hi, band.max)))} fill="var(--c-accent-soft)" opacity="0.8" />}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--c-line)" strokeWidth="1" strokeDasharray="2 3" />
          <text x={PAD.l - 5} y={y(t) + 3} fontSize="9.5" textAnchor="end" fill="var(--c-muted)">{t}{unit}</text>
        </g>
      ))}
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) =>
        p.value === null ? null : <circle key={i} cx={x(i)} cy={y(p.value)} r={hover === i ? 5 : 3.5} fill={color} stroke="var(--c-surface)" strokeWidth="2" />,
      )}
      {points.map((p, i) => (i % labelEvery === 0 || i === points.length - 1 ? <text key={i} x={x(i)} y={H - 8} fontSize="9.5" textAnchor="middle" fill="var(--c-muted)">{p.label}</text> : null))}
      {hp && hp.value !== null && (
        <>
          <line x1={x(hover!)} x2={x(hover!)} y1={PAD.t} y2={PAD.t + ih} stroke="var(--c-muted)" strokeWidth="1" />
          <Tooltip x={x(hover!)} y={y(hp.value)} lines={[hp.tip ?? hp.label, format(hp.value)]} />
        </>
      )}
    </svg>
  )
}

export interface Bar {
  label: string
  values: number[]
  tip?: string
}

/** Single or grouped bars from a zero baseline. */
export function BarChart({ bars, colors = ['var(--chart-1)'], names, format, label, emptyText = 'Belum ada data' }: { bars: Bar[]; colors?: string[]; names?: string[]; format: (v: number) => string; label: string; emptyText?: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = niceMax(Math.max(0, ...bars.flatMap((b) => b.values)))
  const iw = W - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const slot = iw / Math.max(1, bars.length)
  const n = colors.length
  const bw = Math.min(26, (slot * 0.7) / n)
  const y = (v: number) => PAD.t + ih - (v / max) * ih
  const labelEvery = Math.ceil(bars.length / 7)
  const empty = bars.every((b) => b.values.every((v) => !v))
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={label} onPointerLeave={() => setHover(null)}>
        {[0, max / 2, max].map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--c-line)" strokeWidth="1" strokeDasharray={t ? '2 3' : undefined} />
            <text x={PAD.l - 5} y={y(t) + 3} fontSize="9.5" textAnchor="end" fill="var(--c-muted)">{format(t)}</text>
          </g>
        ))}
        {bars.map((b, i) => {
          const cx0 = PAD.l + slot * i + slot / 2 - (bw * n + 2 * (n - 1)) / 2
          return (
            <g key={i}>
              <rect x={PAD.l + slot * i} y={PAD.t} width={slot} height={ih + 4} fill={hover === i ? 'var(--c-surface-2)' : 'transparent'} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} />
              {b.values.map((v, k) => {
                const top = y(v)
                const h = Math.max(0, PAD.t + ih - top)
                if (h <= 0) return null
                const r = Math.min(4, bw / 2, h)
                const bx = cx0 + k * (bw + 2)
                return <path key={k} pointerEvents="none" d={`M${bx} ${PAD.t + ih} V${top + r} Q${bx} ${top} ${bx + r} ${top} H${bx + bw - r} Q${bx + bw} ${top} ${bx + bw} ${top + r} V${PAD.t + ih} Z`} fill={colors[k]} />
              })}
              {(i % labelEvery === 0 || i === bars.length - 1) && <text x={PAD.l + slot * i + slot / 2} y={H - 8} fontSize="9.5" textAnchor="middle" fill="var(--c-muted)">{b.label}</text>}
            </g>
          )
        })}
        {empty && <text x={PAD.l + iw / 2} y={PAD.t + ih / 2} fontSize="11" textAnchor="middle" fill="var(--c-muted)">{emptyText}</text>}
        {hover !== null && !empty && <Tooltip x={PAD.l + slot * hover + slot / 2} y={y(Math.max(...bars[hover].values))} lines={[bars[hover].tip ?? bars[hover].label, ...bars[hover].values.map((v, k) => `${names?.[k] ? names[k] + ': ' : ''}${format(v)}`)]} />}
      </svg>
      {names && names.length > 1 && (
        <div className="mt-1 flex flex-wrap justify-center gap-4 text-xs text-muted">
          {names.map((nm, k) => (
            <span key={nm} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: colors[k] }} />
              {nm}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/** Simple table view for a chart (accessibility fallback). */
export function ChartTable({ head, rows, className }: { head: string[]; rows: (string | number)[][]; className?: string }) {
  return (
    <div className={cx('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted">
            {head.map((h, i) => <th key={h} className={cx('py-1.5 font-medium', i > 0 && 'text-right')}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line/70">
              {r.map((c, j) => <td key={j} className={cx('py-1.5', j > 0 && 'text-right tabular-nums')}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

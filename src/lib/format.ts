// Number formatting in Indonesian style: 1.250.000 and 2,5.

export function fmtNum(n: number, maxFrac = 2): string {
  if (!Number.isFinite(n)) return '—'
  return n.toLocaleString('id-ID', { maximumFractionDigits: maxFrac })
}

export function fmtRp(n: number, opts: { sign?: boolean } = {}): string {
  if (!Number.isFinite(n)) return '—'
  const s = Math.round(Math.abs(n)).toLocaleString('id-ID')
  const neg = n < 0 && Math.round(Math.abs(n)) !== 0
  const sign = neg ? '−' : opts.sign && n > 0 ? '+' : ''
  return `${sign}Rp${s}`
}

/** Compact Rupiah for chart labels: Rp1,2 jt, Rp850 rb. */
export function fmtRpShort(n: number): string {
  const a = Math.abs(n)
  const sign = n < 0 ? '−' : ''
  if (a >= 1e9) return `${sign}Rp${fmtNum(a / 1e9, 1)} M`
  if (a >= 1e6) return `${sign}Rp${fmtNum(a / 1e6, 1)} jt`
  if (a >= 1e3) return `${sign}Rp${fmtNum(a / 1e3, 0)} rb`
  return `${sign}Rp${fmtNum(a, 0)}`
}

/** Weight from grams: "850 g" below 1 kg, else "1,25 kg". */
export function fmtWeight(grams: number, unit: 'auto' | 'kg' | 'g' = 'auto'): string {
  if (!Number.isFinite(grams)) return '—'
  if (unit === 'g' || (unit === 'auto' && Math.abs(grams) < 1000)) return `${fmtNum(grams, 0)} g`
  return `${fmtNum(grams / 1000, 2)} kg`
}

export const fmtPct = (n: number, frac = 1) => (Number.isFinite(n) ? `${fmtNum(n, frac)}%` : '—')

/** Parse "1.250.000", "2,5", "2.5" (one dot with ≤2 decimals counts as decimal). Empty → NaN. */
export function parseNum(raw: string): number {
  let s = String(raw ?? '').trim().replace(/\s|Rp/gi, '')
  if (!s) return NaN
  const neg = s.startsWith('-') || s.startsWith('−')
  s = s.replace(/^[-−]/, '')
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else if ((s.match(/\./g) ?? []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, '')
  const n = Number(s)
  return Number.isFinite(n) ? (neg ? -n : n) : NaN
}

/** Raw input text for a number (Indonesian decimal comma). */
export const numText = (n: number | null | undefined) => (n === null || n === undefined || !Number.isFinite(n) ? '' : String(n).replace('.', ','))

/** Grouped money input text: 1250000 → "1.250.000". */
export function moneyText(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13)
  return digits ? Number(digits).toLocaleString('id-ID') : ''
}

export const safeDiv = (a: number, b: number) => (b ? a / b : 0)
export const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d

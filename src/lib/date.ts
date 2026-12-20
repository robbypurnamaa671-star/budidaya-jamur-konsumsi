// Local-date helpers. Day keys are 'YYYY-MM-DD' in the device's time zone.

const pad = (n: number) => String(n).padStart(2, '0')

export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const today = () => dayKey(new Date())

export function parseDay(k: string): Date {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(k: string, n: number): string {
  const d = parseDay(k)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

/** Whole days from a to b (b − a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86400000)
}

export function isValidDay(k: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return false
  return dayKey(parseDay(k)) === k
}

export const nowLocal = () => {
  const d = new Date()
  return `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MONTHS_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const DAYS_S = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export const monthName = (m: number) => MONTHS[m]
export const monthShort = (m: number) => MONTHS_S[m]

export function fmtDate(k: string, opts: { weekday?: boolean; short?: boolean; year?: boolean } = {}): string {
  if (!k) return '—'
  const d = parseDay(k.slice(0, 10))
  const y = opts.year === false ? '' : ` ${d.getFullYear()}`
  const base = `${d.getDate()} ${opts.short ? MONTHS_S[d.getMonth()] : MONTHS[d.getMonth()]}${y}`
  return opts.weekday ? `${DAYS[d.getDay()]}, ${base}` : base
}

/** "Hari ini", "Besok", "Kemarin", or a short date. */
export function relDay(k: string, ref = today()): string {
  const diff = daysBetween(ref, k)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return 'Besok'
  if (diff === -1) return 'Kemarin'
  if (diff > 1 && diff < 7) return `${diff} hari lagi`
  if (diff < -1 && diff > -7) return `${-diff} hari lalu`
  return fmtDate(k, { short: true, year: parseDay(k).getFullYear() !== parseDay(ref).getFullYear() })
}

export function fmtDateTime(at: string): string {
  if (!at) return '—'
  return `${fmtDate(at.slice(0, 10), { short: true })}, ${at.slice(11, 16)}`
}

export function startOfWeek(k: string): string {
  // Weeks start on Monday.
  const d = parseDay(k)
  const wd = (d.getDay() + 6) % 7
  return addDays(k, -wd)
}

export const monthKey = (k: string) => k.slice(0, 7)

export function fmtMonth(mk: string): string {
  const [y, m] = mk.split('-').map(Number)
  return `${MONTHS[m - 1]} ${y}`
}

export function addMonths(mk: string, n: number): string {
  const [y, m] = mk.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export function greeting(h = new Date().getHours()): string {
  if (h < 11) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 18) return 'Selamat sore'
  return 'Selamat malam'
}

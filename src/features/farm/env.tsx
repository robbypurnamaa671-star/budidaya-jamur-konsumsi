import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ChartTable, LineChart } from '../../components/charts'
import { Badge, Card, Notice, Section } from '../../components/ui'
import { checkRange, envRange, speciesById, speciesName, type Range, type Verdict } from '../../data/species'
import { fmtDateTime } from '../../lib/date'
import { AIRFLOW, LIGHT, MEDIA } from '../../lib/labels'
import { getData } from '../../services/store'
import type { EnvironmentalRecord } from '../../types/models'

export type Phase = 'inkubasi' | 'produksi'

/** Compare with fruiting ranges when the kumbung holds bags that are ready or producing. */
export function housePhase(houseId: string): Phase {
  return getData().batches.some((b) => b.houseId === houseId && !b.archived && b.counts.siap + b.counts.produksi > 0) ? 'produksi' : 'inkubasi'
}

const ADVICE = {
  temp: {
    low: 'Suhu di bawah rentang. Pertumbuhan bisa melambat. Periksa apakah ventilasi terlalu terbuka di malam hari atau kumbung terlalu terbuka angin.',
    high: 'Suhu di atas rentang. Panas memperlambat miselium dan membuat jamur cepat layu. Periksa naungan atap, buka ventilasi saat siang, basahi lantai, dan beri jarak antarbaglog.',
  },
  rh: {
    low: 'Kelembapan di bawah rentang. Jamur dan media bisa mengering. Tambah pengabutan udara, lantai, dan dinding; kurangi angin langsung.',
    high: 'Kelembapan di atas rentang. Risiko lendir dan bakteri meningkat. Kurangi penyiraman, perbaiki sirkulasi udara, dan keringkan genangan.',
  },
}

export function verdictTone(v: Verdict) {
  return v === 'ok' ? 'good' : v === 'none' ? 'muted' : 'warn'
}

export function VerdictBadge({ v, label }: { v: Verdict; label: string }) {
  if (v === 'none') return null
  return <Badge tone={verdictTone(v)}>{label} {v === 'ok' ? 'sesuai' : v === 'low' ? 'rendah' : 'tinggi'}</Badge>
}

export function evaluate(speciesId: string, phase: Phase, r: Pick<EnvironmentalRecord, 'tempC' | 'humidity'>) {
  const range = envRange(speciesId, phase)
  if (!range) return null
  return { range, temp: checkRange(r.tempC, range.temp), rh: checkRange(r.humidity, range.rh) }
}

/** Live guidance shown under the form and on records. */
export function EnvAdvice({ speciesId, phase, tempC, humidity }: { speciesId: string; phase: Phase; tempC: number | null; humidity: number | null }) {
  const nav = useNavigate()
  const s = speciesById(speciesId)
  const ev = evaluate(speciesId, phase, { tempC, humidity })
  if (!s || !ev) return <Notice className="mb-4">Pilih jenis jamur pada kumbung agar aplikasi bisa menampilkan rentang rekomendasi.</Notice>
  const issues = [ev.temp !== 'ok' && ev.temp !== 'none' ? ADVICE.temp[ev.temp] : '', ev.rh !== 'ok' && ev.rh !== 'none' ? ADVICE.rh[ev.rh] : ''].filter(Boolean)
  const rr = (r: Range, u: string) => `${r.min}–${r.max}${u}`
  return (
    <div className="mb-4 space-y-2">
      <Notice tone={issues.length ? 'warn' : 'info'} icon={issues.length ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />} title={`Rekomendasi ${s.name} (fase ${phase})`}>
        <p>Suhu {rr(ev.range.temp, ' °C')} · Kelembapan {rr(ev.range.rh, '%')}</p>
        {issues.map((t) => <p key={t} className="mt-1.5">{t}</p>)}
        {issues.length > 0 && <button type="button" className="mt-1.5 font-semibold text-accent" onClick={() => nav('/belajar/masalah/kelembapan-tidak-sesuai')}>Pelajari penanganannya</button>}
      </Notice>
      <p className="text-xs text-muted">Rentang adalah kisaran umum untuk jenis ini, bukan pengganti pengukuran dan penilaian langsung di kumbung. Data berasal dari catatan manual Anda; aplikasi tidak membaca sensor.</p>
    </div>
  )
}

export function EnvCharts({ records, speciesId, phase }: { records: EnvironmentalRecord[]; speciesId: string; phase: Phase }) {
  const list = [...records].sort((a, b) => a.at.localeCompare(b.at)).slice(-20)
  const range = envRange(speciesId, phase)
  const pts = (k: 'tempC' | 'humidity') => list.map((r) => ({ label: r.at.slice(8, 10) + '/' + r.at.slice(5, 7), value: r[k], tip: fmtDateTime(r.at) }))
  if (list.length < 1) return null
  return (
    <>
      <Section title="Grafik suhu (°C)">
        <Card className="px-2 py-3">
          <LineChart points={pts('tempC')} band={range?.temp} unit="°" format={(v) => `${v} °C`} label="Grafik suhu kumbung" color="var(--chart-2)" />
          {range && <p className="px-2 pt-1 text-xs text-muted">Area hijau: rentang rekomendasi {speciesName(speciesId)} fase {phase}.</p>}
        </Card>
      </Section>
      <Section title="Grafik kelembapan (%)">
        <Card className="px-2 py-3">
          <LineChart points={pts('humidity')} band={range?.rh} unit="%" format={(v) => `${v}%`} label="Grafik kelembapan kumbung" color="var(--chart-1)" />
          <details className="px-2 pt-2 text-sm">
            <summary className="cursor-pointer text-xs font-semibold text-accent">Lihat sebagai tabel</summary>
            <ChartTable className="mt-2" head={['Waktu', 'Suhu', 'RH']} rows={list.map((r) => [fmtDateTime(r.at), r.tempC ?? '—', r.humidity ?? '—'])} />
          </details>
        </Card>
      </Section>
    </>
  )
}

export function EnvRow({ r, speciesId, phase, onClick, houseLabel }: { r: EnvironmentalRecord; speciesId: string; phase: Phase; onClick: () => void; houseLabel?: string }) {
  const ev = evaluate(speciesId, phase, r)
  const extra = [r.airflow && `Udara ${AIRFLOW[r.airflow].toLowerCase()}`, r.light && `Cahaya ${LIGHT[r.light].toLowerCase()}`, r.media && `Media ${MEDIA[r.media].toLowerCase()}`].filter(Boolean).join(' · ')
  return (
    <button type="button" onClick={onClick} className="block w-full px-4 py-3 text-left active:bg-surface-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{r.tempC !== null ? `${r.tempC} °C` : '— °C'} · {r.humidity !== null ? `${r.humidity}%` : '—%'}</span>
        <span className="text-xs text-muted">{fmtDateTime(r.at)}</span>
      </div>
      {houseLabel && <p className="text-xs text-muted">{houseLabel}</p>}
      {ev && (
        <div className="mt-1 flex flex-wrap gap-1">
          <VerdictBadge v={ev.temp} label="Suhu" />
          <VerdictBadge v={ev.rh} label="RH" />
        </div>
      )}
      {extra && <p className="mt-1 text-xs text-muted">{extra}</p>}
      {r.note && <p className="mt-0.5 line-clamp-2 text-xs">{r.note}</p>}
    </button>
  )
}

import { Database, History, Info, RotateCcw, Save, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { MoneyInput } from '../../components/common'
import { Badge, Button, Card, IconButton, Label, Notice, NumberInput, Page, Section, Select } from '../../components/ui'
import { sumMetrics } from '../../lib/batch'
import { calcById, type CalcDef } from '../../lib/calculators'
import { fmtDateTime } from '../../lib/date'
import { numText, parseNum } from '../../lib/format'
import { cx } from '../../lib/util'
import { addCalcHistory, deleteCalcHistory, getData, useData } from '../../services/store'
import { toast } from '../../services/toast'

const defaults = (c: CalcDef) => Object.fromEntries(c.fields.map((f) => [f.key, f.def]))

/** Prefill some calculators from the user's own records. */
function fromMyData(id: string): Record<string, string> | null {
  const d = getData()
  const batches = d.batches.filter((b) => !b.archived)
  if (id === 'kontaminasi' && batches.length) {
    const m = sumMetrics(batches)
    return { total: String(m.total), contaminated: String(m.contaminated) }
  }
  if (id === 'produktivitas') {
    const linked = d.harvests.filter((h) => h.batchId)
    const ids = new Set(linked.map((h) => h.batchId))
    const bags = d.batches.filter((b) => ids.has(b.id)).reduce((a, b) => a + b.total, 0)
    if (!bags) return null
    return { harvestKg: numText(Math.round(linked.reduce((a, h) => a + h.grams, 0) / 10) / 100), bags: String(bags) }
  }
  return null
}

export default function CalcScreen() {
  const { id = '' } = useParams()
  const c = calcById(id)
  const history = useData((d) => d.calcHistory).filter((h) => h.calc === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const [v, setV] = useState<Record<string, string>>(() => (c ? defaults(c) : {}))
  const result = useMemo(() => {
    if (!c) return null
    const nums: Record<string, number> = {}
    for (const f of c.fields) {
      const n = f.money ? Number(v[f.key].replace(/\D/g, '') || '0') : parseNum(v[f.key])
      if (!Number.isFinite(n)) return `Isi “${f.label}”.`
      if (f.integer && !Number.isInteger(n)) return `“${f.label}” harus bilangan bulat.`
      if (f.min !== undefined && n < f.min) return `“${f.label}” minimal ${String(f.min).replace('.', ',')}${f.unit ? ' ' + f.unit : ''}.`
      if (f.max !== undefined && n > f.max) return `“${f.label}” maksimal ${f.max}${f.unit ? ' ' + f.unit : ''}.`
      nums[f.key] = n
    }
    return c.compute(nums)
  }, [c, v])
  if (!c) return <Navigate to="/kalkulator" replace />
  const mine = c.id === 'kontaminasi' || c.id === 'produktivitas'
  const save = async () => {
    if (!result || typeof result === 'string') return
    await addCalcHistory({ calc: c.id, title: c.title, summary: result.summary, inputs: v })
    toast('Perhitungan disimpan ke riwayat')
  }

  return (
    <Page title={c.title} subtitle={c.desc} back actions={<IconButton label="Reset ke nilai awal" onClick={() => setV(defaults(c))}><RotateCcw size={20} /></IconButton>}>
      {c.estimate && <Notice tone="tip" className="mb-4">Hasilnya adalah estimasi dari asumsi yang Anda isi, bukan jaminan hasil produksi.</Notice>}
      {mine && (
        <Button size="sm" className="mb-4" icon={<Database size={16} />} onClick={() => {
          const d = fromMyData(c.id)
          if (d) { setV({ ...v, ...d }); toast('Diisi dari data budidaya Anda') }
          else toast('Belum ada data yang cukup. Catat batch dan panen terlebih dahulu.', 'error')
        }}>Isi dari data saya</Button>
      )}
      <Card className="mb-4">
        {c.fields.map((f) => (
          <Label key={f.key} label={f.label} hint={f.hint}>
            {f.options ? (
              <Select value={v[f.key]} onChange={(x) => setV({ ...v, [f.key]: x })} options={f.options} />
            ) : f.money ? (
              <MoneyInput value={v[f.key]} onChange={(x) => setV({ ...v, [f.key]: x })} />
            ) : (
              <NumberInput value={v[f.key]} onChange={(x) => setV({ ...v, [f.key]: x })} unit={f.unit} decimal={!f.integer} ariaLabel={f.label} />
            )}
          </Label>
        ))}
        <Button variant="ghost" size="sm" icon={<RotateCcw size={16} />} onClick={() => setV(defaults(c))}>Reset</Button>
      </Card>

      <Section title="Hasil perhitungan">
        {typeof result === 'string' || !result ? (
          <Notice tone="warn">{result || 'Lengkapi isian.'}</Notice>
        ) : (
          <Card className={cx(result.tone === 'good' && 'border-good/40', result.tone === 'warn' && 'border-warn/40', result.tone === 'danger' && 'border-danger/40')}>
            {c.estimate && <Badge tone="brown" className="mb-2">Estimasi</Badge>}
            <div className="divide-y divide-line/70">
              {result.rows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="text-sm text-muted">{r.label}{r.sub && <span className="block text-[0.7rem]">{r.sub}</span>}</span>
                  <span className={cx('text-right tabular-nums', r.strong ? 'text-lg font-bold' : 'text-sm font-medium')}>{r.value}</span>
                </div>
              ))}
            </div>
            {result.notes?.map((n) => <p key={n} className="mt-2 rounded-xl bg-surface-2 p-2.5 text-sm">{n}</p>)}
            <Button size="sm" variant="primary" className="mt-3" icon={<Save size={16} />} onClick={save}>Simpan ke riwayat</Button>
          </Card>
        )}
      </Section>

      <Section title="Rumus">
        <Card><ul className="space-y-1.5 text-sm">{c.formula.map((f) => <li key={f} className="font-mono text-[0.8rem] leading-relaxed">{f}</li>)}</ul></Card>
      </Section>
      <Section title="Asumsi perhitungan">
        <Card><div className="flex gap-2"><Info size={16} className="mt-0.5 shrink-0 text-muted" /><ul className="space-y-1.5 text-sm text-muted">{c.assumptions.map((a) => <li key={a}>{a}</li>)}</ul></div></Card>
      </Section>

      {history.length > 0 && (
        <Section title="Riwayat perhitungan">
          <Card className="p-0">
            <div className="divide-y divide-line/70">
              {history.map((h) => (
                <div key={h.id} className="flex items-center gap-2 pl-4">
                  <button type="button" className="min-w-0 flex-1 py-3 text-left" onClick={() => { setV({ ...defaults(c), ...h.inputs }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                    <span className="flex items-center gap-1.5 text-sm font-medium"><History size={14} className="text-muted" /> {h.summary}</span>
                    <span className="block text-xs text-muted">{fmtDateTime(h.createdAt.slice(0, 16).replace(' ', 'T'))} · ketuk untuk memuat</span>
                  </button>
                  <IconButton label="Hapus dari riwayat" onClick={() => deleteCalcHistory(h.id)}><Trash2 size={18} /></IconButton>
                </div>
              ))}
            </div>
          </Card>
        </Section>
      )}
    </Page>
  )
}

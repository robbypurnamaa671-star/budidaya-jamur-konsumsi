import { AlertTriangle, Boxes, ChevronRight, FlaskConical, Gauge, Receipt, Sprout, Tag, TrendingUp, Warehouse } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Badge, Card, Page } from '../../components/ui'
import { CALCULATORS } from '../../lib/calculators'

export const CALC_ICON: Record<string, React.ReactNode> = {
  boxes: <Boxes size={20} />, warehouse: <Warehouse size={20} />, flask: <FlaskConical size={20} />, receipt: <Receipt size={20} />, sprout: <Sprout size={20} />,
  tag: <Tag size={20} />, trending: <TrendingUp size={20} />, alert: <AlertTriangle size={20} />, gauge: <Gauge size={20} />,
}

export default function CalcList() {
  const nav = useNavigate()
  return (
    <Page title="Kalkulator Budidaya" subtitle="Semua bekerja tanpa internet" back>
      <Card className="p-0">
        <div className="divide-y divide-line/70">
          {CALCULATORS.map((c) => (
            <button key={c.id} type="button" onClick={() => nav(`/kalkulator/${c.id}`)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">{CALC_ICON[c.icon]}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-semibold">{c.title}{c.estimate && <Badge tone="brown">Estimasi</Badge>}</span>
                <span className="block truncate text-xs text-muted">{c.desc}</span>
              </span>
              <ChevronRight size={18} className="text-muted" />
            </button>
          ))}
        </div>
      </Card>
      <p className="mt-4 text-xs text-muted">Hasil kalkulator adalah perhitungan dari asumsi yang Anda masukkan, bukan jaminan hasil produksi atau keuntungan.</p>
    </Page>
  )
}

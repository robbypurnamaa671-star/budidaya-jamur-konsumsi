import { ChevronRight, Warehouse } from 'lucide-react'
import { useNavigate } from 'react-router'
import { StatusBar } from '../../components/common'
import { Badge } from '../../components/ui'
import { speciesName } from '../../data/species'
import { sumCountsOf, sumMetrics } from '../../lib/batch'
import { fmtNum, fmtWeight } from '../../lib/format'
import { HOUSE_CONDITION } from '../../lib/labels'
import { useData } from '../../services/store'
import type { MushroomHouse } from '../../types/models'

export function HouseCard({ h }: { h: MushroomHouse }) {
  const nav = useNavigate()
  const batches = useData((d) => d.batches).filter((b) => b.houseId === h.id && !b.archived)
  const grams = useData((d) => d.harvests).reduce((a, x) => (x.houseId === h.id ? a + x.grams : a), 0)
  const m = sumMetrics(batches)
  const counts = sumCountsOf(batches)
  const fill = h.capacity ? Math.round((m.active / h.capacity) * 100) : null
  return (
    <button type="button" onClick={() => nav(`/budidaya/kumbung/${h.id}`)} className="card-shadow w-full rounded-3xl border border-line/70 bg-surface p-4 text-left transition active:scale-[0.99]">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong"><Warehouse size={20} /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{h.name}</p>
          <p className="truncate text-xs text-muted">{speciesName(h.speciesId)}{h.lengthM && h.widthM ? ` · ${fmtNum(h.lengthM)}×${fmtNum(h.widthM)} m` : ''}</p>
        </div>
        <Badge tone={HOUSE_CONDITION[h.condition].tone}>{h.archived ? 'Diarsipkan' : HOUSE_CONDITION[h.condition].label}</Badge>
        <ChevronRight size={18} className="mt-1 shrink-0 text-muted" />
      </div>
      {m.total > 0 ? <StatusBar counts={counts} total={m.total} legend={false} className="mt-3" /> : <p className="mt-3 text-xs text-muted">Belum ada batch baglog di kumbung ini.</p>}
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div><div className="font-bold">{fmtNum(m.active, 0)}</div><div className="text-[0.7rem] text-muted">Baglog aktif{fill !== null ? ` (${fill}%)` : ''}</div></div>
        <div><div className="font-bold">{fmtNum(m.productive, 0)}</div><div className="text-[0.7rem] text-muted">Produktif</div></div>
        <div><div className="font-bold">{fmtWeight(grams)}</div><div className="text-[0.7rem] text-muted">Total panen</div></div>
      </div>
    </button>
  )
}

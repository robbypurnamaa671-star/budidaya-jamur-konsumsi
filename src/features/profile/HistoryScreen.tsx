import { CalendarCheck, Droplets, History, Layers, NotebookPen, Wallet, Warehouse, Wheat } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, Chip, Empty, Page } from '../../components/ui'
import { relDay } from '../../lib/date'
import { activityFeed, type FeedItem } from '../../lib/insights'
import { useData } from '../../services/store'

const KIND: Record<FeedItem['kind'], { label: string; icon: typeof History }> = {
  batch: { label: 'Batch', icon: Layers },
  panen: { label: 'Panen', icon: Wheat },
  uang: { label: 'Keuangan', icon: Wallet },
  jurnal: { label: 'Jurnal', icon: NotebookPen },
  kondisi: { label: 'Kondisi', icon: Droplets },
  jadwal: { label: 'Jadwal', icon: CalendarCheck },
  kumbung: { label: 'Kumbung', icon: Warehouse },
}

export default function HistoryScreen() {
  const nav = useNavigate()
  const d = useData()
  const [kind, setKind] = useState<FeedItem['kind'] | ''>('')
  const [limit, setLimit] = useState(60)
  const all = useMemo(() => activityFeed(d, 100000), [d])
  const list = all.filter((i) => !kind || i.kind === kind)
  const shown = list.slice(0, limit)
  const kinds = (Object.keys(KIND) as FeedItem['kind'][]).filter((k) => all.some((i) => i.kind === k))
  const groups: [string, FeedItem[]][] = []
  for (const i of shown) {
    const last = groups[groups.length - 1]
    if (last && last[0] === i.date) last[1].push(i)
    else groups.push([i.date, [i]])
  }
  return (
    <Page title="Riwayat aktivitas" subtitle={`${all.length} catatan`} back>
      {kinds.length > 1 && (
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
          <Chip active={!kind} onClick={() => setKind('')}>Semua</Chip>
          {kinds.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(kind === k ? '' : k)}>{KIND[k].label}</Chip>)}
        </div>
      )}
      {groups.map(([date, items]) => (
        <section key={date} className="mb-4">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{relDay(date)}</h2>
          <Card className="divide-y divide-line/60 overflow-hidden p-0">
            {items.map((i) => {
              const Icon = KIND[i.kind].icon
              return (
                <button key={`${i.kind}-${i.id}`} type="button" onClick={() => nav(i.to)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-strong"><Icon size={18} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{i.title}</span>
                    {i.sub && <span className="block truncate text-xs text-muted">{i.sub}</span>}
                  </span>
                </button>
              )
            })}
          </Card>
        </section>
      ))}
      {list.length > limit && <button type="button" className="w-full py-3 text-sm font-medium text-accent-strong" onClick={() => setLimit(limit + 60)}>Tampilkan lebih banyak</button>}
      {!all.length && <Empty icon={<History size={36} />} title="Belum ada riwayat" text="Semua yang Anda catat, mulai dari kumbung, batch, panen, hingga keuangan, akan muncul di sini." />}
    </Page>
  )
}

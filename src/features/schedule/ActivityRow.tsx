import { Bell, Check, Repeat } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Badge } from '../../components/ui'
import { relDay, today } from '../../lib/date'
import { ACTIVITY, PRIORITY } from '../../lib/labels'
import { cx } from '../../lib/util'
import { houseName, toggleActivity } from '../../services/store'
import { toast } from '../../services/toast'
import type { FarmingActivity } from '../../types/models'

export function ActivityRow({ a, showDate = true }: { a: FarmingActivity; showDate?: boolean }) {
  const nav = useNavigate()
  const overdue = !a.done && a.date < today()
  const toggle = async () => {
    const wasDone = a.done
    await toggleActivity(a.id)
    toast(wasDone ? 'Ditandai belum selesai' : a.repeat !== 'none' ? 'Selesai. Jadwal berikutnya sudah dibuat.' : 'Aktivitas selesai', 'ok', { label: 'Urungkan', run: () => toggleActivity(a.id) })
  }
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <button type="button" onClick={toggle} aria-label={a.done ? `Tandai belum selesai: ${a.title}` : `Tandai selesai: ${a.title}`} aria-pressed={a.done} className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90', a.done ? 'border-accent bg-accent text-accent-ink' : overdue ? 'border-danger/60' : 'border-line')}>
        {a.done && <Check size={18} strokeWidth={3} />}
      </button>
      <button type="button" onClick={() => nav(`/budidaya/jadwal/${a.id}/edit`)} className="min-w-0 flex-1 text-left">
        <span className={cx('block truncate text-[0.9375rem] font-medium', a.done && 'text-muted line-through')}>{a.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
          {showDate && <span className={cx(overdue && 'font-semibold text-danger')}>{relDay(a.date)}</span>}
          {a.time && <span>{a.time}</span>}
          <span>{ACTIVITY[a.type].label}</span>
          {a.houseId && <span className="truncate">{houseName(a.houseId)}</span>}
          {a.remind && !a.done && <Bell size={12} aria-label="Pengingat aktif" />}
          {a.repeat !== 'none' && <Repeat size={12} aria-label="Berulang" />}
        </span>
      </button>
      {a.priority === 'tinggi' && !a.done && <Badge tone={PRIORITY.tinggi.tone}>Penting</Badge>}
    </div>
  )
}

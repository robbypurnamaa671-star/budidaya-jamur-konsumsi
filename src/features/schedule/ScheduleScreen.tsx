import { BellOff, CalendarDays, ChevronLeft, ChevronRight, List } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Fab } from '../../components/common'
import { Button, Card, Empty, IconButton, Notice, Page, Segmented } from '../../components/ui'
import { addMonths, dayKey, fmtDate, fmtMonth, monthKey, today } from '../../lib/date'
import { cx } from '../../lib/util'
import { useData, usePrefs } from '../../services/store'
import type { FarmingActivity } from '../../types/models'
import { ActivityRow } from './ActivityRow'

type Tab = 'today' | 'upcoming' | 'overdue' | 'done'

function MonthCalendar({ acts, selected, onSelect }: { acts: FarmingActivity[]; selected: string; onSelect: (k: string) => void }) {
  const [mk, setMk] = useState(monthKey(selected))
  const [y, m] = mk.split('-').map(Number)
  const first = new Date(y, m - 1, 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(y, m, 0).getDate()
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => dayKey(new Date(y, m - 1, i + 1)))]
  const byDay = new Map<string, { open: number; done: number }>()
  for (const a of acts) {
    const c = byDay.get(a.date) ?? { open: 0, done: 0 }
    if (a.done) c.done++
    else c.open++
    byDay.set(a.date, c)
  }
  const t = today()
  return (
    <Card className="mb-4 px-2">
      <div className="mb-2 flex items-center justify-between px-1">
        <IconButton label="Bulan sebelumnya" onClick={() => setMk(addMonths(mk, -1))}><ChevronLeft size={20} /></IconButton>
        <p className="font-semibold">{fmtMonth(mk)}</p>
        <IconButton label="Bulan berikutnya" onClick={() => setMk(addMonths(mk, 1))}><ChevronRight size={20} /></IconButton>
      </div>
      <div className="grid grid-cols-7 text-center text-[0.7rem] text-muted">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => <div key={d} className="py-1">{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((k, i) => {
          if (!k) return <div key={i} />
          const c = byDay.get(k)
          const sel = k === selected
          return (
            <button key={k} type="button" onClick={() => onSelect(k)} aria-label={`${fmtDate(k)}${c ? `, ${c.open} belum selesai, ${c.done} selesai` : ''}`} aria-pressed={sel} className={cx('mx-auto flex h-11 w-11 flex-col items-center justify-center rounded-xl text-sm', sel ? 'bg-accent text-accent-ink' : k === t ? 'bg-accent-soft font-bold text-accent-strong' : '')}>
              {Number(k.slice(8))}
              <span className="mt-0.5 flex h-1.5 gap-0.5">
                {c?.open ? <span className={cx('h-1.5 w-1.5 rounded-full', sel ? 'bg-accent-ink' : k < t ? 'bg-danger' : 'bg-accent')} /> : null}
                {c?.done ? <span className={cx('h-1.5 w-1.5 rounded-full', sel ? 'bg-accent-ink/60' : 'bg-muted/50')} /> : null}
              </span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}

export default function ScheduleScreen() {
  const nav = useNavigate()
  const acts = useData((d) => d.activities)
  const { remindersOn } = usePrefs()
  const [view, setView] = useState<'list' | 'cal'>('list')
  const [tab, setTab] = useState<Tab>('today')
  const [day, setDay] = useState(today())
  const t = today()
  const groups = useMemo(() => {
    const sortAsc = (a: FarmingActivity, b: FarmingActivity) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99'))
    return {
      today: acts.filter((a) => !a.done && a.date === t).sort(sortAsc),
      upcoming: acts.filter((a) => !a.done && a.date > t).sort(sortAsc),
      overdue: acts.filter((a) => !a.done && a.date < t).sort(sortAsc),
      done: acts.filter((a) => a.done).sort((a, b) => (b.doneAt || b.date).localeCompare(a.doneAt || a.date)).slice(0, 100),
    }
  }, [acts, t])
  const list = view === 'cal' ? acts.filter((a) => a.date === day).sort((a, b) => Number(a.done) - Number(b.done) || (a.time || '99').localeCompare(b.time || '99')) : groups[tab]
  const hasReminders = acts.some((a) => a.remind && !a.done)
  const EMPTY: Record<Tab, string> = { today: 'Tidak ada jadwal hari ini.', upcoming: 'Belum ada jadwal mendatang.', overdue: 'Tidak ada jadwal terlewat. Bagus!', done: 'Belum ada aktivitas selesai.' }
  return (
    <Page title="Kalender & Jadwal" subtitle="Aktivitas budidaya dan pengingat" back actions={<IconButton label={view === 'list' ? 'Tampilan kalender' : 'Tampilan daftar'} onClick={() => setView(view === 'list' ? 'cal' : 'list')}>{view === 'list' ? <CalendarDays size={22} /> : <List size={22} />}</IconButton>}>
      {hasReminders && !remindersOn && (
        <Notice tone="tip" icon={<BellOff size={18} />} className="mb-4">
          Pengingat masih nonaktif, jadi notifikasi tidak dikirim. <button type="button" className="font-semibold text-accent" onClick={() => nav('/profil/pengaturan')}>Aktifkan di Pengaturan</button>
        </Notice>
      )}
      {view === 'cal' ? (
        <>
          <MonthCalendar acts={acts} selected={day} onSelect={setDay} />
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{fmtDate(day, { weekday: true })}</p>
        </>
      ) : (
        <Segmented
          className="mb-4"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'today', label: `Hari ini${groups.today.length ? ` (${groups.today.length})` : ''}` },
            { value: 'upcoming', label: 'Mendatang' },
            { value: 'overdue', label: `Terlewat${groups.overdue.length ? ` (${groups.overdue.length})` : ''}` },
            { value: 'done', label: 'Selesai' },
          ]}
        />
      )}
      {list.length ? (
        <Card className="p-0"><div className="divide-y divide-line/70">{list.map((a) => <ActivityRow key={a.id} a={a} showDate={view === 'list'} />)}</div></Card>
      ) : (
        <Empty icon={<CalendarDays size={32} />} title={view === 'cal' ? 'Tidak ada aktivitas di tanggal ini' : EMPTY[tab]} action={<Button variant="primary" onClick={() => nav(`/budidaya/jadwal/baru${view === 'cal' ? `?tanggal=${day}` : ''}`)}>Buat jadwal</Button>} />
      )}
      <p className="mt-3 text-center text-xs text-muted">Ketuk lingkaran untuk menandai selesai. Jadwal berulang otomatis dibuat ulang saat diselesaikan.</p>
      <Fab label="Jadwal" onClick={() => nav(`/budidaya/jadwal/baru${view === 'cal' ? `?tanggal=${day}` : ''}`)} />
    </Page>
  )
}

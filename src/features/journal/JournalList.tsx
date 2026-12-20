import { NotebookPen } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Fab, SearchBox } from '../../components/common'
import { Badge, Button, Card, Chip, Empty, Page, Select } from '../../components/ui'
import { fmtDate, monthKey, fmtMonth } from '../../lib/date'
import { JOURNAL_TAGS } from '../../lib/labels'
import { useData } from '../../services/store'
import { Photo } from './shared'

export default function JournalList() {
  const nav = useNavigate()
  const journals = useData((d) => d.journals)
  const houses = useData((d) => d.houses)
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('')
  const [house, setHouse] = useState('')
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return journals
      .filter((j) => (!tag || j.tags.includes(tag)) && (!house || j.houseId === house) && (!s || `${j.title} ${j.body} ${j.tags.join(' ')}`.toLowerCase().includes(s)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  }, [journals, q, tag, house])
  const groups = useMemo(() => {
    const m = new Map<string, typeof list>()
    for (const j of list) {
      const k = monthKey(j.date)
      m.set(k, [...(m.get(k) ?? []), j])
    }
    return [...m.entries()]
  }, [list])
  const usedTags = JOURNAL_TAGS.filter((t) => journals.some((j) => j.tags.includes(t)))
  const houseName = new Map(houses.map((h) => [h.id, h.name]))

  return (
    <Page title="Jurnal budidaya" subtitle={`${journals.length} catatan`} back>
      {journals.length > 0 && (
        <>
          <SearchBox value={q} onChange={setQ} placeholder="Cari judul, isi, atau tag" />
          {usedTags.length > 0 && (
            <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
              <Chip active={!tag} onClick={() => setTag('')}>Semua</Chip>
              {usedTags.map((t) => <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? '' : t)}>{t}</Chip>)}
            </div>
          )}
          {houses.length > 1 && <Select className="mt-3" value={house} onChange={setHouse} options={[{ value: '', label: 'Semua kumbung' }, ...houses.map((h) => ({ value: h.id, label: h.name }))]} />}
        </>
      )}
      <div className="mt-4">
        {groups.map(([k, items]) => (
          <section key={k} className="mb-5">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{fmtMonth(k)}</h2>
            <ol className="relative space-y-3 border-l-2 border-line/70 pl-4">
              {items.map((j) => (
                <li key={j.id} className="relative">
                  <span className="absolute -left-[1.4rem] top-5 h-3 w-3 rounded-full border-2 border-bg bg-accent" aria-hidden="true" />
                  <Card onClick={() => nav(`/budidaya/jurnal/${j.id}`)}>
                    <div className="flex gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted">{fmtDate(j.date, { weekday: true })}{j.houseId && houseName.get(j.houseId) ? ` · ${houseName.get(j.houseId)}` : ''}</p>
                        <p className="mt-0.5 font-semibold leading-snug">{j.title || 'Tanpa judul'}</p>
                        {j.body && <p className="mt-1 line-clamp-2 text-sm text-muted">{j.body}</p>}
                        {j.tags.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{j.tags.map((t) => <Badge key={t} tone="sage">{t}</Badge>)}</div>}
                      </div>
                      {j.photoIds[0] && <Photo id={j.photoIds[0]} className="h-16 w-16 shrink-0" />}
                    </div>
                  </Card>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {!list.length && (
        <Empty icon={<NotebookPen size={36} />} title={journals.length ? 'Tidak ada catatan yang cocok' : 'Belum ada catatan jurnal'} text={journals.length ? 'Coba kata kunci atau filter lain.' : 'Catat pengamatan harian, masalah, dan pelajaran. Catatan yang rapi membantu mengevaluasi setiap batch.'} action={!journals.length && <Button variant="primary" onClick={() => nav('/budidaya/jurnal/baru')}>Tulis catatan</Button>} />
      )}
      {journals.length > 0 && <Fab label="Catatan" onClick={() => nav('/budidaya/jurnal/baru')} />}
    </Page>
  )
}

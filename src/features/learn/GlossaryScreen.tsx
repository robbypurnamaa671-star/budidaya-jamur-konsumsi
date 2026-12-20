import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import { SearchBox } from '../../components/common'
import { Card, Empty, Page } from '../../components/ui'
import { GLOSSARY } from '../../data/glossary'
import { cx } from '../../lib/util'

export default function GlossaryScreen() {
  const [q, setQ] = useState('')
  const hash = useLocation().hash.slice(1)
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, 'id')).filter((g) => !s || g.term.toLowerCase().includes(s) || g.short.toLowerCase().includes(s))
  }, [q])
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(`g-${hash}`)?.scrollIntoView({ block: 'center' }), 300)
  }, [hash])
  return (
    <Page title="Glosarium" subtitle="Istilah budidaya jamur dalam bahasa sederhana" back>
      <SearchBox value={q} onChange={setQ} placeholder="Cari istilah" />
      <div className="mt-4 space-y-2">
        {list.map((g) => (
          <Card key={g.id} className={cx(hash === g.id && 'border-accent')}>
            <h2 id={`g-${g.id}`} className="font-semibold text-accent-strong">{g.term}</h2>
            <p className="mt-1 text-sm leading-relaxed">{g.short}</p>
          </Card>
        ))}
      </div>
      {!list.length && <Empty title="Istilah tidak ditemukan" />}
    </Page>
  )
}

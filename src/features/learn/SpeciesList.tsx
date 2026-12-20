import { Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { MushroomArt } from '../../components/art'
import { SearchBox } from '../../components/common'
import { Badge, Chip, Empty, Page } from '../../components/ui'
import { DIFFICULTY, SPECIES, type Difficulty } from '../../data/species'
import { useData } from '../../services/store'

const MEDIA = ['Semua', 'Baglog serbuk kayu', 'Jerami/kompos', 'Kompos + tanah penutup', 'Botol/baglog serbuk kayu'] as const

export default function SpeciesList() {
  const nav = useNavigate()
  const progress = useData((d) => d.progress)
  const favs = new Set(progress.filter((p) => p.favorite && p.id.startsWith('jamur:')).map((p) => p.id.slice(6)))
  const [q, setQ] = useState('')
  const [diff, setDiff] = useState<Difficulty | ''>('')
  const [media, setMedia] = useState<(typeof MEDIA)[number]>('Semua')
  const [onlyFav, setOnlyFav] = useState(false)
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return SPECIES.filter((sp) => (!s || [sp.name, sp.scientific, sp.aka].some((t) => t.toLowerCase().includes(s))) && (!diff || sp.difficulty === diff) && (media === 'Semua' || sp.media === media) && (!onlyFav || favs.has(sp.id)))
  }, [q, diff, media, onlyFav, favs])
  return (
    <Page title="Ensiklopedia Jamur" subtitle={`${SPECIES.length} jenis jamur`} back>
      <SearchBox value={q} onChange={setQ} placeholder="Cari nama jamur atau nama ilmiah" />
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        <Chip active={onlyFav} onClick={() => setOnlyFav(!onlyFav)}><Star size={14} /> Favorit</Chip>
        {(['', 'mudah', 'sedang', 'sulit'] as const).map((d) => (
          <Chip key={d || 'all'} active={diff === d} onClick={() => setDiff(d)}>{d ? DIFFICULTY[d].label : 'Semua tingkat'}</Chip>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
        {MEDIA.map((m) => <Chip key={m} active={media === m} onClick={() => setMedia(m)}>{m === 'Semua' ? 'Semua media' : m}</Chip>)}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {list.map((sp) => (
          <button key={sp.id} type="button" onClick={() => nav(`/belajar/jamur/${sp.id}`)} className="card-shadow overflow-hidden rounded-3xl border border-line/70 bg-surface text-left transition active:scale-[0.98]">
            <MushroomArt kind={sp.art} colors={sp.colors} label="" />
            <div className="p-3">
              <div className="flex items-start justify-between gap-1">
                <p className="text-sm font-semibold leading-tight">{sp.name}</p>
                {favs.has(sp.id) && <Star size={14} className="shrink-0 fill-current text-brown" />}
              </div>
              <p className="mt-0.5 truncate text-xs italic text-muted">{sp.scientific}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge tone={DIFFICULTY[sp.difficulty].tone}>{DIFFICULTY[sp.difficulty].label}</Badge>
                {sp.priority && <Badge tone="accent">Untuk pemula</Badge>}
                {sp.functional && <Badge tone="muted">Pembanding</Badge>}
              </div>
            </div>
          </button>
        ))}
      </div>
      {!list.length && <Empty title="Tidak ada jamur yang cocok" text="Ubah kata pencarian atau filter." />}
    </Page>
  )
}

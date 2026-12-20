import { Thermometer } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Fab } from '../../components/common'
import { Button, Card, Empty, Page, Section, Select } from '../../components/ui'
import { speciesName } from '../../data/species'
import { useData } from '../../services/store'
import { EnvCharts, EnvRow, housePhase } from './env'

export default function EnvScreen() {
  const nav = useNavigate()
  const houses = useData((d) => d.houses).filter((h) => !h.archived)
  const records = useData((d) => d.envRecords)
  const [hid, setHid] = useState(houses[0]?.id ?? '')
  const house = houses.find((h) => h.id === hid) ?? houses[0]
  if (!house)
    return (
      <Page title="Kondisi Kumbung" back>
        <Empty icon={<Thermometer size={36} />} title="Belum ada kumbung" text="Tambahkan kumbung untuk mulai mencatat suhu dan kelembapan." action={<Button variant="primary" onClick={() => nav('/budidaya/kumbung/baru')}>Tambah kumbung</Button>} />
      </Page>
    )
  const list = records.filter((r) => r.houseId === house.id).sort((a, b) => b.at.localeCompare(a.at))
  const phase = housePhase(house.id)
  return (
    <Page title="Kondisi Kumbung" subtitle="Catatan manual suhu, kelembapan, udara, cahaya" back>
      {houses.length > 1 && <div className="mb-4"><Select value={house.id} onChange={setHid} options={houses.map((h) => ({ value: h.id, label: h.name }))} /></div>}
      <p className="mb-4 text-sm text-muted">{house.name} · {speciesName(house.speciesId)} · dibandingkan dengan rentang fase <b>{phase}</b>{phase === 'produksi' ? ' (ada baglog siap/berproduksi)' : ''}.</p>
      {list.length ? (
        <>
          <EnvCharts records={list} speciesId={house.speciesId} phase={phase} />
          <Section title={`Riwayat catatan (${list.length})`}>
            <Card className="p-0"><div className="divide-y divide-line/70">{list.slice(0, 60).map((r) => <EnvRow key={r.id} r={r} speciesId={house.speciesId} phase={phase} onClick={() => nav(`/budidaya/kondisi/catat/${r.id}`)} />)}</div></Card>
          </Section>
        </>
      ) : (
        <Empty icon={<Thermometer size={36} />} title="Belum ada catatan kondisi" text="Catat suhu dan kelembapan pagi dan siang dengan termometer-higrometer. Grafik akan muncul di sini." action={<Button variant="primary" onClick={() => nav(`/budidaya/kondisi/catat?kumbung=${house.id}`)}>Catat sekarang</Button>} />
      )}
      {list.length > 0 && <Fab label="Catat" onClick={() => nav(`/budidaya/kondisi/catat?kumbung=${house.id}`)} />}
    </Page>
  )
}

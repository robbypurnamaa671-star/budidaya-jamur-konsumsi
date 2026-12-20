import { Warehouse } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Fab } from '../../components/common'
import { Button, Chip, Empty, Page } from '../../components/ui'
import { useData } from '../../services/store'
import { HouseCard } from './HouseCard'

export default function HouseList() {
  const nav = useNavigate()
  const houses = useData((d) => d.houses)
  const [archived, setArchived] = useState(false)
  const list = houses.filter((h) => h.archived === archived).sort((a, b) => a.name.localeCompare(b.name, 'id'))
  return (
    <Page title="Kumbung" subtitle={`${houses.filter((h) => !h.archived).length} kumbung aktif`} back>
      {houses.some((h) => h.archived) && (
        <div className="mb-3 flex gap-2">
          <Chip active={!archived} onClick={() => setArchived(false)}>Aktif</Chip>
          <Chip active={archived} onClick={() => setArchived(true)}>Diarsipkan</Chip>
        </div>
      )}
      <div className="space-y-3">{list.map((h) => <HouseCard key={h.id} h={h} />)}</div>
      {!list.length && (
        <Empty icon={<Warehouse size={36} />} title={archived ? 'Tidak ada kumbung diarsipkan' : 'Belum ada kumbung'} text="Kumbung adalah ruangan tempat baglog dirawat. Tambahkan satu untuk mulai mengelola budidaya." action={!archived && <Button variant="primary" onClick={() => nav('/budidaya/kumbung/baru')}>Tambah kumbung</Button>} />
      )}
      {list.length > 0 && !archived && <Fab label="Kumbung" onClick={() => nav('/budidaya/kumbung/baru')} />}
    </Page>
  )
}

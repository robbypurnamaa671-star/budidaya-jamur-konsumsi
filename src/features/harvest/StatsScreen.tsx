import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BarChart, ChartTable } from '../../components/charts'
import { Button, Card, Empty, Page, Section, Segmented } from '../../components/ui'
import { productionCSV } from '../../database/backup'
import { speciesName } from '../../data/species'
import { fileStamp } from '../../database/backup'
import { productivityByBatch, productivityByHouse } from '../../lib/finance'
import { fmtNum, fmtWeight } from '../../lib/format'
import { exportFile } from '../../services/share'
import { useData } from '../../services/store'
import { toast } from '../../services/toast'

export default function StatsScreen() {
  const d = useData()
  const [by, setBy] = useState<'batch' | 'house' | 'species'>('batch')
  const rows = useMemo(() => {
    if (by === 'batch') return productivityByBatch(d.harvests, d.batches)
    if (by === 'house') return productivityByHouse(d.harvests, d.houses, (id) => d.batches.filter((b) => b.houseId === id).reduce((a, b) => a + b.total, 0))
    const map = new Map<string, { id: string; name: string; grams: number; harvests: number; bags: number; gramsPerBag: number }>()
    for (const h of d.harvests) {
      const r = map.get(h.speciesId) ?? { id: h.speciesId, name: speciesName(h.speciesId), grams: 0, harvests: 0, bags: 0, gramsPerBag: 0 }
      r.grams += h.grams
      r.harvests++
      map.set(h.speciesId, r)
    }
    return [...map.values()].sort((a, b) => b.grams - a.grams)
  }, [by, d])
  const exportCsv = async () => {
    const label = by === 'batch' ? 'Batch' : by === 'house' ? 'Kumbung' : 'Jenis jamur'
    toast(await exportFile(`statistik-produksi-${by}-${fileStamp()}.csv`, productionCSV(rows, label), 'text/csv'))
  }
  const chartRows = rows.slice(0, 8)
  return (
    <Page title="Statistik Produksi" subtitle="Produktivitas dari hasil panen nyata" back actions={rows.length > 0 && <Button variant="ghost" size="sm" icon={<Download size={18} />} onClick={exportCsv}>CSV</Button>}>
      <Segmented className="mb-4" value={by} onChange={setBy} options={[{ value: 'batch', label: 'Per batch' }, { value: 'house', label: 'Per kumbung' }, { value: 'species', label: 'Per jenis' }]} />
      {rows.length ? (
        <>
          <Section title={by === 'batch' ? 'Rata-rata hasil per baglog (gram)' : 'Total panen (kg)'}>
            <Card className="px-2 py-3">
              <BarChart
                bars={chartRows.map((r) => ({ label: r.name.length > 8 ? r.name.slice(0, 7) + '…' : r.name, tip: r.name, values: [by === 'batch' ? r.gramsPerBag : r.grams / 1000] }))}
                format={(v) => (by === 'batch' ? `${fmtNum(v, 0)} g` : `${fmtNum(v, v < 10 ? 1 : 0)} kg`)}
                label="Grafik produktivitas"
              />
            </Card>
          </Section>
          <Section title="Rincian">
            <Card>
              <ChartTable head={[by === 'batch' ? 'Batch' : by === 'house' ? 'Kumbung' : 'Jenis', 'Panen', 'Total', 'g/baglog']} rows={rows.map((r) => [r.name, `${r.harvests}×`, fmtWeight(r.grams), r.bags ? fmtNum(r.gramsPerBag, 0) : '—'])} />
            </Card>
          </Section>
          <p className="text-xs text-muted">Rata-rata per baglog = total panen ÷ jumlah baglog dalam batch/kumbung (termasuk baglog yang gagal), sehingga mencerminkan hasil nyata seluruh baglog yang dipakai.</p>
        </>
      ) : (
        <Empty title="Belum ada data panen" text="Statistik muncul setelah Anda mencatat panen. Hubungkan panen dengan batch agar produktivitas per batch terlihat." />
      )}
    </Page>
  )
}

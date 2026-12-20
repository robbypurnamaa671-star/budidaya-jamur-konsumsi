import { Droplets, Info, Lightbulb, Sun, Thermometer, Timer, Wind } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { MushroomArt } from '../../components/art'
import { BulletList } from '../../components/common'
import { Badge, Button, Card, Notice, Page, Section } from '../../components/ui'
import { DIFFICULTY, speciesById, type Range } from '../../data/species'
import { markRead } from '../../services/store'
import { FavButton } from './shared'

const rng = (r: Range, u: string) => `${r.min}–${r.max}${u}`

function Param({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-strong">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{label}</p>
        <div className="mt-0.5 text-sm leading-relaxed text-muted">{children}</div>
      </div>
    </div>
  )
}

export default function SpeciesDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const s = speciesById(id)
  useEffect(() => {
    if (s) markRead(`jamur:${s.id}`)
  }, [s])
  if (!s) return <Navigate to="/belajar/jamur" replace />
  return (
    <Page title={s.name} subtitle={s.scientific} back actions={<FavButton k={`jamur:${s.id}`} title={s.name} />}>
      <div className="mb-4 overflow-hidden rounded-3xl card-shadow">
        <MushroomArt kind={s.art} colors={s.colors} label={`Ilustrasi ${s.name}`} />
      </div>
      <h2 className="font-display text-2xl font-semibold">{s.name}</h2>
      <p className="text-sm italic text-muted">{s.scientific} · {s.aka}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Badge tone={DIFFICULTY[s.difficulty].tone}>Tingkat: {DIFFICULTY[s.difficulty].label}</Badge>
        <Badge tone="brown">{s.media}</Badge>
        {s.priority && <Badge tone="accent">Disarankan untuk pemula</Badge>}
      </div>
      {s.note && <Notice tone="warn" icon={<Info size={18} />} className="mt-4" title="Bukan jamur konsumsi sehari-hari">{s.note}</Notice>}
      <p className="prose-text mt-4">{s.description}</p>

      <Section title="Ringkasan kebutuhan" className="mt-6">
        <div className="grid grid-cols-2 gap-2">
          {[
            { l: 'Suhu inkubasi', v: rng(s.incubationTemp, ' °C') },
            { l: 'Suhu produksi', v: rng(s.fruitingTemp, ' °C') },
            { l: 'Kelembapan produksi', v: rng(s.fruitingRH, '%') },
            { l: 'Lama inkubasi', v: s.incubation.split(',')[0].replace(/^Sekitar |^Panjang, sekitar |^Relatif cepat, sekitar /, '±') },
          ].map((x) => (
            <div key={x.l} className="rounded-2xl border border-line bg-surface p-3">
              <p className="text-xs text-muted">{x.l}</p>
              <p className="mt-0.5 font-bold">{x.v}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Kisaran umum dari literatur budidaya; berbeda menurut strain, ketinggian, dan metode. Bukan pengganti pengukuran di kumbung Anda.</p>
      </Section>

      <Section title="Karakteristik fisik"><Card><p className="leading-relaxed">{s.physical}</p></Card></Section>
      <Section title="Habitat & media tumbuh"><Card><p className="leading-relaxed">{s.habitat}</p></Card></Section>

      <Section title="Kondisi lingkungan">
        <Card className="py-1">
          <div className="divide-y divide-line/70">
            <Param icon={<Info size={18} />} label="Lingkungan">{s.environment}</Param>
            <Param icon={<Thermometer size={18} />} label={`Suhu: inkubasi ${rng(s.incubationTemp, ' °C')}, produksi ${rng(s.fruitingTemp, ' °C')}`}>{s.tempNote}</Param>
            <Param icon={<Droplets size={18} />} label={`Kelembapan: inkubasi ${rng(s.incubationRH, '%')}, produksi ${rng(s.fruitingRH, '%')}`}>{s.humidityNote}</Param>
            <Param icon={<Wind size={18} />} label="Sirkulasi udara">{s.air}</Param>
            <Param icon={<Sun size={18} />} label="Cahaya">{s.light}</Param>
            <Param icon={<Timer size={18} />} label="Lama inkubasi">{s.incubation}</Param>
            <Param icon={<Timer size={18} />} label="Perkiraan waktu produksi">{s.production}</Param>
          </div>
        </Card>
      </Section>

      <Section title="Metode budidaya"><Card><BulletList items={s.methods} /></Card></Section>
      <Section title="Peralatan yang diperlukan"><Card><BulletList items={s.equipment} tone="brown" /></Card></Section>
      <Section title="Potensi hasil produksi"><Card className="border-dashed"><p className="leading-relaxed">{s.yield}</p></Card></Section>
      <Section title="Tantangan budidaya"><Card><BulletList items={s.challenges} tone="danger" /></Card></Section>
      <Section title="Masalah yang sering ditemukan">
        <Card>
          <BulletList items={s.problems} tone="danger" />
          <Button size="sm" className="mt-3" onClick={() => nav('/belajar/masalah')}>Buka panduan masalah</Button>
        </Card>
      </Section>
      <Section title="Tips untuk pemula">
        <Card className="hero-soft"><div className="mb-2 flex items-center gap-2 text-brown-ink"><Lightbulb size={18} /><span className="text-sm font-semibold">Tips</span></div><BulletList items={s.tips} tone="brown" /></Card>
      </Section>
    </Page>
  )
}

import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { AppMark, Illustration, MushroomArt } from '../../components/art'
import { Button, Input } from '../../components/ui'
import { cx } from '../../lib/util'
import { setPrefs } from '../../services/store'

const SLIDES = [
  { title: 'Selamat Datang di Budidaya Jamur Konsumsi', text: 'Mulai perjalanan budidaya jamur dan temukan peluang usaha dari rumah.', art: <MushroomArt kind="tiram" colors={['#F4EFE6', '#C9BCA4']} label="Ilustrasi jamur tiram pada baglog" /> },
  { title: 'Belajar dan Kembangkan', text: 'Pelajari teknik budidaya, kenali jenis jamur, dan pahami proses produksinya.', art: <Illustration kind="inkubasi" label="Ilustrasi rak baglog" /> },
  { title: 'Kelola Budidaya Anda', text: 'Pantau baglog, catat hasil panen, dan kelola usaha jamur dengan lebih mudah.', art: <Illustration kind="panen" label="Ilustrasi keranjang panen" /> },
]

export default function Onboarding() {
  const [i, setI] = useState(0)
  const [name, setName] = useState('')
  const last = i === SLIDES.length
  const finish = () => setPrefs({ onboarded: true, name: name.trim() })
  return (
    <div className="pt-safe pb-safe fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-bg" role="dialog" aria-modal="true" aria-label="Pengenalan aplikasi">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <AppMark size={32} />
          <span className="text-sm font-semibold text-accent-strong">Budidaya Jamur</span>
        </div>
        {!last && (
          <Button variant="ghost" size="sm" onClick={() => setI(SLIDES.length)}>
            Lewati
          </Button>
        )}
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6">
        {!last ? (
          <div key={i} className="anim-page flex flex-1 flex-col justify-center py-4">
            <div className="overflow-hidden rounded-[28px] card-shadow">{SLIDES[i].art}</div>
            <h1 className="mt-8 font-display text-[1.75rem] font-semibold leading-tight text-accent-strong">{SLIDES[i].title}</h1>
            <p className="mt-3 text-base leading-relaxed text-muted">{SLIDES[i].text}</p>
          </div>
        ) : (
          <div className="anim-page flex flex-1 flex-col justify-center py-4">
            <AppMark size={72} />
            <h1 className="mt-6 font-display text-[1.75rem] font-semibold leading-tight text-accent-strong">Siapa nama Anda?</h1>
            <p className="mt-2 text-muted">Opsional, untuk sapaan di beranda. Tanpa akun dan tanpa internet: semua data tersimpan di perangkat ini.</p>
            <label className="mt-6 block">
              <span className="mb-1.5 block text-sm font-medium">Nama panggilan</span>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Pak Budi" maxLength={40} autoComplete="given-name" enterKeyHint="done" onKeyDown={(e) => e.key === 'Enter' && finish()} />
            </label>
          </div>
        )}
        <div className="flex items-center justify-between gap-3 py-6">
          <div className="flex gap-1.5" aria-hidden="true">
            {[...SLIDES, null].map((_, k) => (
              <span key={k} className={cx('h-2 rounded-full transition-all', k === i ? 'w-6 bg-accent' : 'w-2 bg-line')} />
            ))}
          </div>
          {last ? (
            <Button variant="primary" size="lg" onClick={finish}>
              {name.trim() ? 'Mulai' : 'Lewati & mulai'}
            </Button>
          ) : (
            <Button variant="primary" size="lg" onClick={() => setI(i + 1)} icon={<ChevronRight size={20} />}>
              Lanjut
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

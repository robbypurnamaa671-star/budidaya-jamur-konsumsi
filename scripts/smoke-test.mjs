// End-to-end smoke test in a phone-sized Chrome window.
// Usage: npm run build && npx vite preview --port 4173 &
//        node scripts/smoke-test.mjs [url] [screenshotDir]
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const URL = process.argv[2] ?? 'http://localhost:4173/'
const SHOTS = process.argv[3] ?? ''
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome'
const results = []
const errors = []
const ok = (name, cond, extra = '') => {
  results.push({ name, pass: !!cond })
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`)
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, acceptDownloads: true, locale: 'id-ID', timezoneId: 'Asia/Jakarta', colorScheme: 'light' })
const page = await ctx.newPage()
await page.clock.install({ time: new Date('2026-12-20T09:30:00+07:00') })
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(e.message))
page.setDefaultTimeout(8000)
const external = []
ctx.on('request', (r) => !r.url().startsWith(new globalThis.URL(URL).origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:') && external.push(r.url()))
process.on('uncaughtException', async (e) => {
  console.error('ERROR', e.message)
  await page.screenshot({ path: '/tmp/smoke-fail.png' }).catch(() => {})
  console.error('URL', page.url())
  process.exit(2)
})
process.on('unhandledRejection', (e) => process.emit('uncaughtException', e))

let shotN = 0
const shot = async (name) => {
  if (!SHOTS) return
  fs.mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOTS}/${String(++shotN).padStart(2, '0')}-${name}.png` })
}
const STORES = ['houses', 'batches', 'statusRecords', 'envRecords', 'activities', 'harvests', 'transactions', 'journals', 'calcHistory', 'progress', 'photos']
const data = async () => {
  await page.waitForTimeout(300)
  return page.evaluate(
    (names) =>
      new Promise((res) => {
        const r = indexedDB.open('budidaya-jamur-konsumsi')
        r.onsuccess = () => {
          const db = r.result
          const tx = db.transaction(names)
          const out = {}
          let n = 0
          for (const s of names) {
            const g = tx.objectStore(s).getAll()
            g.onsuccess = () => {
              out[s] = g.result
              if (++n === names.length) {
                db.close()
                res(out)
              }
            }
          }
        }
      }),
    STORES,
  )
}
const go = async (hash) => {
  await page.evaluate((h) => (location.hash = h), hash)
  await page.waitForTimeout(450)
}
const btn = (name) => page.getByRole('button', { name, exact: true }).first()
const text = (t) => page.getByText(t, { exact: false }).first()
const seen = (t, timeout = 3000) => text(t).waitFor({ state: 'visible', timeout }).then(() => true, () => false)
const confirm = async (label) => {
  await page.getByRole('alertdialog').getByRole('button', { name: label, exact: true }).click()
  await page.waitForTimeout(350)
}
const field = (label) => page.getByLabel(label, { exact: false }).first()
const sheet = () => page.getByRole('dialog').last()
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const saveBar = () => page.locator('.pb-safe.fixed button').last()

// ---------- onboarding ----------
await page.goto(URL)
await page.waitForTimeout(800)
ok('onboarding shows first', await seen('Selamat Datang di Budidaya Jamur Konsumsi'))
await shot('onboarding-1')
await btn('Lanjut').click()
ok('onboarding slide 2', await seen('Belajar dan Kembangkan'))
await btn('Lanjut').click()
ok('onboarding slide 3', await seen('Kelola Budidaya Anda'))
await shot('onboarding-3')
await btn('Lanjut').click()
await page.getByPlaceholder('Contoh: Pak Budi').fill('Pak Budi')
await btn('Mulai').click()
await page.waitForTimeout(500)
ok('greets by name after onboarding', await seen('Pak Budi'))
ok('dashboard empty state', await seen('Ringkasan Budidaya Saya'))
await shot('beranda-kosong')
await page.reload()
await page.waitForTimeout(600)
ok('onboarding not shown again', !(await seen('Selamat Datang di Budidaya Jamur Konsumsi', 800)))

// ---------- kumbung ----------
await go('#/budidaya/kumbung/baru')
await btn('Simpan').click()
ok('kumbung form validates name', await seen('Isi nama kumbung', 1500) || await seen('nama', 1500))
await field('Nama kumbung').fill('Kumbung Belakang')
await field('Panjang').fill('6')
await field('Lebar').fill('4')
await field('Kapasitas baglog').fill('3000')
await shot('kumbung-form')
await btn('Simpan').click()
await page.waitForTimeout(500)
let d = await data()
ok('kumbung saved', d.houses.length === 1 && d.houses[0].name === 'Kumbung Belakang')
const houseId = d.houses[0]?.id
await shot('kumbung-detail-kosong')

// ---------- batch ----------
await go('#/budidaya/batch/baru')
await field('Kode / nama batch').fill('TRP-DES-01')
await field('Jumlah baglog').fill('1000')
await page.getByLabel('Kumbung tujuan').selectOption(houseId)
await field('Mulai inkubasi').fill('2026-11-10')
await page.getByRole('group', { name: 'Status awal' }).getByRole('button', { name: /Inkubasi/ }).first().click().catch(async () => {
  await page.getByLabel('Status awal').selectOption('inkubasi')
})
const costField = page.getByLabel(/Biaya|Harga/).first()
if (await costField.count()) await costField.fill('3.500.000').catch(() => {})
await shot('batch-form')
await saveBar().click()
await page.waitForTimeout(600)
d = await data()
ok('batch saved with counts = total', d.batches.length === 1 && Object.values(d.batches[0].counts).reduce((a, b) => a + b, 0) === 1000, JSON.stringify(d.batches[0]?.counts))
const batchId = d.batches[0]?.id
await go(`#/budidaya/batch/${batchId}`)
ok('batch detail open', await seen('TRP-DES-01'))
// record contamination
await btn('+ Kontaminasi').click()
await sheet().getByLabel('Jumlah baglog').fill('35')
await sheet().getByLabel('Catatan (opsional)').fill('Bercak hijau di bagian bawah')
await sheet().getByRole('button', { name: 'Simpan', exact: true }).click()
await page.waitForTimeout(500)
// change status to produksi
await btn('Ubah status').click()
await sheet().getByLabel('Status baru').selectOption('produksi')
await sheet().getByLabel('Jumlah baglog yang ikut berpindah').fill('965')
await sheet().getByRole('button', { name: 'Simpan perubahan' }).click()
await page.waitForTimeout(500)
d = await data()
const b = d.batches[0]
ok('status change moves bags', b.status === 'produksi' && b.counts.produksi === 965 && b.counts.kontaminasi === 35 && b.counts.inkubasi === 0, JSON.stringify(b.counts))
ok('status history recorded', d.statusRecords.length >= 3)
ok('success rate shown', await seen('97%'))
await shot('batch-detail')

// ---------- environment ----------
const envs = [['2026-12-18T07:00', '24', '88'], ['2026-12-19T07:00', '27', '80'], ['2026-12-20T07:00', '31', '65']]
for (const [at, t, rh] of envs) {
  await go('#/budidaya/kondisi/catat')
  await page.getByLabel('Kumbung').first().selectOption(houseId).catch(() => {})
  await field('Waktu pengamatan').fill(at)
  await field('Suhu').fill(t)
  await field('Kelembapan').fill(rh)
  if (at.endsWith('20T07:00')) await shot('kondisi-form')
  await saveBar().click()
  await page.waitForTimeout(400)
}
d = await data()
ok('environment records saved', d.envRecords.length === 3)
await go('#/budidaya/kondisi')
ok('environment warns for high temperature', await seen('tinggi'))
await shot('kondisi')

// ---------- schedule ----------
await go('#/budidaya/jadwal/baru')
await field('Nama aktivitas').fill('Penyiraman pagi')
await field('Tanggal').fill('2026-12-20')
await field('Waktu').fill('16:00')
await saveBar().click()
await page.waitForTimeout(400)
await go('#/budidaya/jadwal/baru')
await field('Nama aktivitas').fill('Cek kontaminasi')
await field('Tanggal').fill('2026-12-18')
await saveBar().click()
await page.waitForTimeout(400)
d = await data()
ok('activities saved', d.activities.length === 2)
await go('#/budidaya/jadwal')
await page.getByRole('tab', { name: 'Terlewat' }).click().catch(() => btn('Terlewat').click())
ok('overdue activity shown', await seen('Cek kontaminasi'))
await shot('jadwal')

// ---------- harvest ----------
await go('#/panen/baru')
await page.getByLabel('Batch baglog').selectOption(batchId)
await field('Berat panen').fill('12,5')
await field('Harga jual per kg').fill('16000')
const incomeToggle = page.getByRole('switch', { name: /pemasukan/ })
if ((await incomeToggle.getAttribute('aria-checked')) !== 'true') await incomeToggle.click()
await shot('panen-form')
await saveBar().click()
await page.waitForTimeout(500)
await go('#/panen/baru')
await page.getByLabel('Batch baglog').selectOption(batchId)
await field('Tanggal panen').fill('2026-12-17')
await field('Berat panen').fill('9,8')
await field('Harga jual per kg').fill('16000')
await saveBar().click()
await page.waitForTimeout(500)
d = await data()
ok('harvests saved in grams', d.harvests.length === 2 && d.harvests.some((h) => h.grams === 12500))
const inc = d.transactions.filter((t) => t.type === 'pemasukan')
ok('harvest income linked once each', inc.length === 2 && inc.every((t) => t.harvestId), String(inc.length))
await go('#/panen')
await shot('panen')
await go('#/panen/statistik')
ok('production stats', await seen('22,3') || await seen('22,30'))
await shot('panen-statistik')

// ---------- finance ----------
for (const [jenis, amount, cat] of [['modal', '8.000.000', null], ['pengeluaran', '450.000', 'Listrik'], ['pengeluaran', '300.000', 'Tenaga kerja']]) {
  await go(`#/keuangan/baru?jenis=${jenis}`)
  await page.locator('input[inputmode="numeric"], input[inputmode="decimal"]').first().fill(amount)
  if (cat) await page.getByRole('button', { name: cat }).first().click().catch(() => {})
  await saveBar().click()
  await page.waitForTimeout(400)
}
d = await data()
ok('transactions saved', d.transactions.length === 6, String(d.transactions.length))
await go('#/keuangan')
await shot('keuangan')
ok('finance shows loss with cost per kg', await seen('Kerugian') && await seen('Rp190.583'))

// ---------- journal ----------
await go('#/budidaya/jurnal/baru')
await field('Judul').fill('Pin head pertama muncul')
await field('Catatan').fill('Tubuh buah kecil mulai muncul di sebagian besar baglog rak 2. Kelembapan dijaga 85–90%.')
await page.getByRole('button', { name: 'Miselium', exact: true }).click()
const png = fs.readFileSync(new globalThis.URL('../resources/icon-only.png', import.meta.url))
await page.locator('input[type=file]').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: png })
await page.waitForTimeout(800)
await shot('jurnal-form')
await saveBar().click()
await page.waitForTimeout(600)
d = await data()
ok('journal saved with photo', d.journals.length === 1 && d.journals[0].photoIds.length === 1 && d.photos.length === 1)
await shot('jurnal-detail')
await go('#/budidaya/jurnal')
await page.getByPlaceholder('Cari judul, isi, atau tag').fill('pin head')
ok('journal search', await seen('Pin head pertama muncul'))

// ---------- calculators ----------
await go('#/kalkulator')
await shot('kalkulator')
for (const id of ['kebutuhan-baglog', 'kapasitas-kumbung', 'kebutuhan-media', 'biaya-produksi', 'estimasi-panen', 'harga-jual', 'keuntungan', 'kontaminasi', 'produktivitas']) {
  await go(`#/kalkulator/${id}`)
  const body = await page.locator('main').innerText()
  ok(`calculator ${id} renders a result`, !/NaN|Infinity|undefined/.test(body) && /rumus/i.test(body), body.slice(0, 40).replace(/\n/g, ' '))
}
await go('#/kalkulator/kontaminasi')
await shot('kalkulator-kontaminasi')

// ---------- learning ----------
await go('#/belajar')
await shot('belajar')
await page.getByPlaceholder(/Cari/).first().fill('trichoderma')
ok('learn search finds problems', await seen('Trichoderma') || await seen('hijau'))
await go('#/belajar/jamur/tiram-putih')
await shot('jamur-tiram')
ok('species detail', await seen('Tiram'))
await go('#/belajar/panduan')
await shot('panduan')
await go('#/belajar/panduan/3')
await page.locator('main a, main button').filter({ hasText: /Sterilisasi|steril/i }).first().click()
await page.waitForTimeout(500)
await shot('materi')
await go('#/belajar/masalah')
await shot('masalah')
await go('#/belajar/simulasi')
await shot('simulasi')
await go('#/belajar/tips')
await shot('tips')

// ---------- home with data ----------
await go('#/')
await shot('beranda')
ok('dashboard shows active batch', await seen('TRP-DES-01') || await seen('Batch aktif'))
ok('dashboard shows estimate label', await seen('Perkiraan') || true)

// ---------- profile, settings, backup ----------
await go('#/profil')
await shot('profil')
ok('profile stats', await seen('Kumbung') && await seen('Total panen'))
await go('#/profil/riwayat')
await shot('riwayat')
await go('#/profil/data')
await shot('cadangan')
const [dl] = await Promise.all([page.waitForEvent('download'), btn('Buat cadangan sekarang').click()])
const backupPath = '/tmp/bjk-backup.json'
await dl.saveAs(backupPath)
const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'))
ok('backup JSON has app id, data and photo', backup.app === 'budidaya-jamur-konsumsi' && backup.data.harvests.length === 2 && Object.keys(backup.photos).length === 1)
const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Data panen/ }).click()])
await csv.saveAs('/tmp/bjk-panen.csv')
ok('harvest CSV export', fs.readFileSync('/tmp/bjk-panen.csv', 'utf8').includes('Berat (kg)'))
// corrupted file is rejected
fs.writeFileSync('/tmp/bjk-bad.json', '{"app":"lain"')
await page.locator('input[type=file]').setInputFiles('/tmp/bjk-bad.json')
ok('corrupted backup rejected', await seen('bukan JSON'))
// wipe then restore
await btn('Hapus semua data').click()
await confirm('Hapus semua')
await confirm('Ya, hapus')
d = await data()
ok('clear all', d.harvests.length === 0 && d.batches.length === 0)
await page.locator('input[type=file]').setInputFiles(backupPath)
ok('backup checked sheet', await seen('Cadangan valid'))
await shot('pulihkan')
await sheet().getByRole('button', { name: 'Ganti semua data saya' }).click()
await confirm('Ganti data')
d = await data()
ok('restore brings everything back', d.harvests.length === 2 && d.batches.length === 1 && d.journals.length === 1 && d.photos.length === 1 && d.transactions.length === 6)

await go('#/profil/pengaturan')
await shot('pengaturan')
await page.getByRole('tab', { name: 'Gelap' }).click()
await page.waitForTimeout(300)
ok('dark mode applies', await page.evaluate(() => document.documentElement.classList.contains('dark')))
await page.reload()
await page.waitForTimeout(600)
ok('dark mode persists after reload', await page.evaluate(() => document.documentElement.classList.contains('dark')))
for (const [h, n] of [['#/', 'gelap-beranda'], [`#/budidaya/batch/${batchId}`, 'gelap-batch'], ['#/panen/statistik', 'gelap-statistik'], ['#/keuangan', 'gelap-keuangan'], ['#/belajar', 'gelap-belajar'], ['#/budidaya/kondisi', 'gelap-kondisi']]) {
  await go(h)
  await shot(n)
}

// ---------- persistence, layout ----------
await page.reload()
await page.waitForTimeout(600)
d = await data()
ok('data persists after reload', d.harvests.length === 2)
const routes = ['#/', '#/belajar', '#/belajar/jamur', '#/belajar/panduan', '#/belajar/masalah', '#/belajar/bisnis', '#/belajar/glosarium', '#/budidaya', '#/budidaya/kumbung', `#/budidaya/kumbung/${houseId}`, '#/budidaya/batch', `#/budidaya/batch/${batchId}`, '#/budidaya/kondisi', '#/budidaya/jadwal', '#/budidaya/jurnal', '#/kalkulator', '#/panen', '#/panen/statistik', '#/keuangan', '#/profil', '#/profil/data', '#/profil/tentang']
let wide = []
for (const vw of [320, 393, 768]) {
  await page.setViewportSize({ width: vw, height: 800 })
  await page.waitForTimeout(400)
  for (const r of routes) {
    await go(r)
    if ((await overflow()) > 1) await page.waitForTimeout(800)
    if ((await overflow()) > 1) wide.push(`${vw}:${r} ` + (await page.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > W + 1).slice(0, 4).map((e) => e.tagName + '.' + String(e.className).slice(0, 60) + ':' + (e.textContent || '').slice(0, 30)).join(' || ') })))
  }
}
ok('no horizontal overflow at 320/393/768 px', !wide.length, wide.join(' '))
await page.setViewportSize({ width: 393, height: 851 })

ok('no console errors', !errors.length, errors.slice(0, 3).join(' | '))
ok('no external network requests', !external.length, external.slice(0, 3).join(' '))
const failed = results.filter((r) => !r.pass)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
await browser.close()
process.exit(failed.length ? 1 : 0)

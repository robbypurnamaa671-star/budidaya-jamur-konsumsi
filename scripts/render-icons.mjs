import { chromium } from 'playwright-core'
import fs from 'node:fs'
const dir = process.argv[2]
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.svg'))) {
  const svg = fs.readFileSync(`${dir}/${f}`, 'utf8')
  const w = Number(svg.match(/width="(\d+)"/)[1])
  const p = await b.newPage({ viewport: { width: w, height: w } })
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)
  await p.screenshot({ path: `${dir}/${f.replace('.svg', '.png')}`, omitBackground: true })
  await p.close()
}
await b.close()

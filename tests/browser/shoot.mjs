// Photograph a page's film at chosen moments, into tests/browser/shots/.
//
//   node tests/browser/shoot.mjs <url> <name> <WxH> [--phone] [--each] <t> [<t> ...]
//
// `t` is how far the page is scrolled, in screens: the height of the stage that stays on the screen. The
// pictures are laid on one sheet, <name>.jpg, each marked with its moment. With --each every moment is also
// kept at full size, as <name>-<t>.jpg. With --phone the window is a phone's: touch, and two pixels to the point.
//
//   node tests/browser/shoot.mjs http://localhost:3000/ home 1440x900 0 1 2.3 5 7.8
//   node tests/browser/shoot.mjs http://localhost:3000/on-everything/ dishes 390x760 --phone 0 2 4.3
//
// Needs Google Chrome on the machine.
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const args = process.argv.slice(2)
const phone = args.includes('--phone')
const each = args.includes('--each')
const [url, name, size, ...ts] = args.filter((a) => !a.startsWith('--'))
if (!url || !name || !/^\d+x\d+$/.test(size ?? '') || ts.length === 0) {
  console.error('usage: node tests/browser/shoot.mjs <url> <name> <WxH> [--phone] [--each] <t> [<t> ...]')
  process.exit(1)
}
const [width, height] = size.split('x').map(Number)
const shotsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'shots')
await mkdir(shotsDir, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.goto(url, { waitUntil: 'load', timeout: 30000 })
await page.waitForTimeout(1200)
// the development server's own badge is not part of the page
await page.addStyleTag({ content: 'nextjs-portal{display:none!important} html{scroll-behavior:auto!important}' })
await page.evaluate(() => document.fonts.ready)

const shots = []
for (const t of ts.map(Number)) {
  await page.evaluate(async (to) => {
    const stage = document.querySelector('[data-stage]')
    const film = stage.parentElement
    const top = film.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0)
    scrollTo({ top: top + to * stage.clientHeight, behavior: 'instant' })
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    // only pictures that have begun to load: decode() on a picture far down the page never settles
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    await Promise.race([wait(4000), Promise.all([...document.images].filter((i) => i.currentSrc && i.getBoundingClientRect().width > 0).map((i) => i.decode().catch(() => {})))])
  }, t)
  await page.waitForTimeout(250)
  shots.push({ t, png: await page.screenshot({ animations: 'disabled' }) })
}
await browser.close()

if (each) for (const { t, png } of shots) await sharp(png).jpeg({ quality: 86 }).toFile(path.join(shotsDir, `${name}-${String(t).replace('.', '_')}.jpg`))
const cols = Math.min(phone ? 6 : 3, shots.length)
const cellW = phone ? 250 : 620
const cellH = Math.round((cellW * height) / width)
const rows = Math.ceil(shots.length / cols)
const mark = (t) => Buffer.from(`<svg width="${cellW}" height="26"><rect width="76" height="26" fill="#000"/><text x="6" y="19" font-size="16" fill="#fff" font-family="monospace">t=${t}</text></svg>`)
const tiles = await Promise.all(
  shots.map(async ({ t, png }, i) => ({
    input: await sharp(png).resize(cellW, cellH).composite([{ input: mark(t), left: 0, top: 0 }]).jpeg().toBuffer(),
    left: (i % cols) * (cellW + 6),
    top: Math.floor(i / cols) * (cellH + 6),
  })),
)
const sheet = path.join(shotsDir, `${name}.jpg`)
await sharp({ create: { width: cols * (cellW + 6), height: rows * (cellH + 6), channels: 3, background: '#888' } }).composite(tiles).jpeg({ quality: 80 }).toFile(sheet)
console.log(sheet, errors.length ? `errors on the page: ${errors.slice(0, 5).join(' | ')}` : 'no errors on the page')

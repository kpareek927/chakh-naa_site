// Take screenshots of the site at set window sizes, into tests/browser/shots/.
//
//   node tests/browser/shoot.mjs [base url] [size ...] [--states] [--review]
//
// For each size it shoots both pages whole, from the menu to the hem, and the first screen on its own.
// With --states it also shoots what a visitor can change: the phone's menu, the other two flavours, the
// procession travelled along, the open enquiries, and the slip with corrections, turned to a shop, and with its
// receipt. The slip only pretends on the development server and in a review build, so --states wants one of those.
// With --review the Founders page is asked for as founders.html, which is how a review build keeps it.
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const args = process.argv.slice(2)
const states = args.includes('--states')
const review = args.includes('--review')
const [given = 'http://localhost:3000/', ...wanted] = args.filter((a) => !a.startsWith('--'))
const base = given.endsWith('/') ? given : `${given}/`
const phone = { deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const SIZES = {
  'laptop-1440x900': { width: 1440, height: 900 },
  'laptop-1366x650': { width: 1366, height: 650 }, // a 1366 x 768 laptop, less the browser's own bars
  'laptop-1280x720': { width: 1280, height: 720 },
  'screen-1920x1080': { width: 1920, height: 1080 },
  'window-1024x768': { width: 1024, height: 768 }, // the menu is folded from here down
  'tablet-768x1024': { width: 768, height: 1024, ...phone },
  'phone-390x844': { width: 390, height: 844, ...phone },
  'phone-320x640': { width: 320, height: 640, ...phone },
  'reduced-1440x900': { width: 1440, height: 900, reducedMotion: 'reduce' },
  'noscript-390x844': { width: 390, height: 844, ...phone, javaScriptEnabled: false },
}
const PAGES = { home: '', founders: review ? 'founders.html' : 'founders/' }
const dir = 'tests/browser/shots'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })

for (const [name, size] of Object.entries(SIZES)) {
  if (wanted.length && !wanted.some((w) => name.includes(w))) continue
  const { width, height, ...rest } = size
  const context = await browser.newContext({ viewport: { width, height }, ...rest })
  const scripted = rest.javaScriptEnabled !== false
  const errors = []

  /** Opens a page, and walks down it once so every picture that waits until it is near has loaded. */
  async function open(path) {
    const page = await context.newPage()
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
    await page.goto(base + path, { waitUntil: scripted ? 'networkidle' : 'load' })
    if (scripted) {
      // the development badge is not part of the site, and a picture should not be taken half way through a
      // glide. (With script off there is neither, and a style cannot be added to a page that runs no script.)
      await page.addStyleTag({ content: 'nextjs-portal{display:none!important} html{scroll-behavior:auto!important}' })
      await page.evaluate(() => document.fonts.ready)
      const total = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < total; y += Math.round(height * 0.8)) {
        await page.evaluate((to) => window.scrollTo(0, to), y)
        await page.waitForTimeout(150)
      }
      await page.evaluate(() => window.scrollTo(0, 0))
    }
    await page.waitForTimeout(scripted ? 2200 : 1500)
    return page
  }
  const shot = (page, label, options = {}) => page.screenshot({ path: `${dir}/${name}-${label}.png`, ...options })
  /** Brings a place to just under the menu. */
  const goTo = async (page, selector) => {
    await page.evaluate((sel) => {
      const menu = document.querySelector('.masthead')?.getBoundingClientRect().height ?? 0
      window.scrollTo(0, document.querySelector(sel).getBoundingClientRect().top + window.scrollY - menu)
    }, selector)
    await page.waitForTimeout(1900)
  }

  for (const [pageName, path] of Object.entries(PAGES)) {
    const page = await open(path)
    await shot(page, `${pageName}-first-screen`)
    await shot(page, pageName, { fullPage: true })
    await page.close()
  }

  if (states && scripted) {
    const page = await open('')
    if (await page.locator('.menu-toggle').isVisible()) {
      await page.locator('.menu-toggle').click()
      await page.waitForTimeout(300)
      await shot(page, 'state-menu')
      await page.keyboard.press('Escape')
    }
    for (const flavour of ['pudina', 'classic']) {
      await page.locator(`#tab-${flavour}`).click()
      await goTo(page, '#cans')
      await shot(page, `state-flavour-${flavour}`)
    }
    await page.locator('#sawari button', { hasText: 'On' }).click()
    await goTo(page, '#sawari [role=region]')
    await shot(page, 'state-procession-travelled')
    await page.locator('#last-stop summary').first().click()
    await page.locator('#shops .btn', { hasText: 'Stock it' }).click()
    const ticket = page.locator('#me-first')
    if ((await ticket.locator('button[type=submit]').count()) > 0) {
      await ticket.locator('button[type=submit]').click()
      await goTo(page, '#last-stop')
      await shot(page, 'state-slip-for-a-shop-with-corrections')
      await ticket.locator('input[name=name]').fill('Asha Verma')
      await ticket.locator('input[name=shop]').fill('Verma Stores')
      await ticket.locator('input[name=mobile]').fill('98765 43210')
      await ticket.locator('input[name=pin]').fill('400076')
      await ticket.locator('button[type=submit]').click()
      await page.waitForTimeout(900)
      await shot(page, 'state-slip-receipt')
    } else {
      await goTo(page, '#last-stop')
      await shot(page, 'state-slip-closed')
    }
    await page.close()
  }

  console.log(`${name}${errors.length ? `\n  ERRORS:\n  ${[...new Set(errors)].join('\n  ')}` : ': no errors'}`)
  await context.close()
}
await browser.close()

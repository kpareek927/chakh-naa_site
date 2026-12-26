// Take screenshots of the homepage at set window sizes, into tests/browser/shots/.
//
//   node tests/browser/shoot.mjs [base url] [size ...] [--states]
//
// On a wide window it shoots the stage at the start of each scene (what tapping a flag shows), at the end of
// the painting, and at the founders. On any other window it shoots the whole page from top to bottom.
// With --states it also shoots a tapped can, the map, and the ticket with corrections and with its receipt.
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const args = process.argv.slice(2)
const states = args.includes('--states')
const [base = 'http://localhost:3000', ...wanted] = args.filter((a) => !a.startsWith('--'))
const phone = { deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const SIZES = {
  'laptop-1440x900': { width: 1440, height: 900 },
  'laptop-1366x650': { width: 1366, height: 650 }, // a 1366 x 768 laptop, less the browser's own bars
  'laptop-1280x720': { width: 1280, height: 720 },
  'short-1280x640': { width: 1280, height: 640 }, // below this the words start to come down in size with the picture
  'short-1366x595': { width: 1366, height: 595 }, // a 1366 x 768 laptop with one more bar above the page
  'shortest-1280x540': { width: 1280, height: 540 }, // the shortest window the wide layout takes
  'smallest-700x540': { width: 700, height: 540 }, // and the smallest
  'tablet-1024x768': { width: 1024, height: 768 },
  'phone-390x844': { width: 390, height: 844, ...phone },
  'phone-320x640': { width: 320, height: 640, ...phone },
  'tablet-768x1024': { width: 768, height: 1024, ...phone }, // upright: the downward layout at its widest picture
  'reduced-1440x900': { width: 1440, height: 900, reducedMotion: 'reduce' }, // motion switched off: downward layout on a desktop
  'noscript-390x844': { width: 390, height: 844, ...phone, javaScriptEnabled: false },
  'noscript-1440x900': { width: 1440, height: 900, javaScriptEnabled: false },
}
const dir = 'tests/browser/shots'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })

for (const [name, size] of Object.entries(SIZES)) {
  if (wanted.length && !wanted.some((w) => name.includes(w))) continue
  const { width, height, ...rest } = size
  const context = await browser.newContext({ viewport: { width, height }, ...rest })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
  const scripted = rest.javaScriptEnabled !== false
  await page.goto(base, { waitUntil: scripted ? 'networkidle' : 'load' })
  if (scripted) {
    // Next.js's development badge is not part of the site
    await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
    await page.evaluate(() => document.fonts.ready)
  } else await page.waitForTimeout(1500)
  const wide = scripted && (await page.evaluate(() => document.documentElement.classList.contains('wide')))
  const shot = (label, options = {}) => page.screenshot({ path: `${dir}/${name}${label ? '-' + label : ''}.png`, ...options })
  const settle = (ms = 500) => page.waitForTimeout(ms)
  const scrollTo = async (y) => {
    await page.evaluate((to) => window.scrollTo(0, to), y)
    await settle(700)
  }

  if (wide) {
    const stops = await page.evaluate(() => {
      const strip = document.querySelector('.strip')
      const stage = document.querySelector('.stage')
      const travel = strip.scrollWidth - stage.clientWidth
      const scenes = [...strip.querySelectorAll('[data-scene]')].map((s) => ({ id: s.id, y: Math.min(travel, s.offsetLeft) }))
      const founders = document.querySelector('[aria-labelledby="founders-title"]')
      return { scenes, travel, founders: founders.offsetTop, end: document.documentElement.scrollHeight }
    })
    for (const [i, stop] of stops.scenes.entries()) {
      await scrollTo(stop.y)
      await shot(`${i + 1}-${stop.id}`)
    }
    await scrollTo(stops.travel)
    await shot('6-end-of-painting')
    await scrollTo(stops.founders)
    await shot('7-founders')
    await scrollTo(stops.end)
    await shot('8-hem')
    if (states) {
      const rain = stops.scenes.find((s) => s.id === 'rain').y
      await scrollTo(rain)
      await page.locator('#rain button.can').nth(1).click()
      // the click can nudge the page while it brings the can under the pointer: stand at the scene's start again
      await scrollTo(rain)
      await shot('state-can-tapped')
      await scrollTo(stops.travel)
      await page.locator('#me-first button[type=submit]').click()
      await settle()
      await shot('state-ticket-corrections')
      await page.locator('#me-first input[name=name]').fill('Asha Verma')
      await page.locator('#me-first input[name=mobile]').fill('98765 43210')
      await page.locator('#me-first input[name=pin]').fill('400076')
      await page.locator('#me-first button[type=submit]').click()
      await settle(900)
      await shot('state-ticket-receipt')
    }
  } else {
    // let every lazy picture load before the long shot
    for (let i = 0; i < 40; i++) {
      await page.mouse.wheel(0, height)
      await page.waitForTimeout(120)
    }
    await page.mouse.wheel(0, -1e6)
    await settle(600)
    // the border is fixed to the window, so in a picture of the whole page it would sit across the middle
    const hidden = scripted ? await page.addStyleTag({ content: '.border{visibility:hidden}' }) : null
    await shot('', { fullPage: true })
    await hidden?.evaluate((style) => style.remove())
    await shot('first-screen')
    if (states && scripted && width < 700) {
      await page.locator('.border-compact button.map').click()
      await settle()
      await shot('state-map')
      await page.keyboard.press('Escape')
      await page.locator('#rain button.can').first().scrollIntoViewIfNeeded()
      await page.locator('#rain button.can').first().click()
      await settle()
      await page.locator('#rain .can-slip').scrollIntoViewIfNeeded()
      await settle()
      await shot('state-can-tapped')
      await page.locator('#me-first').scrollIntoViewIfNeeded()
      await page.locator('#me-first button[type=submit]').click()
      await settle()
      await page.locator('#me-first').scrollIntoViewIfNeeded()
      await shot('state-ticket-corrections')
      await page.locator('#me-first input[name=name]').fill('Asha Verma')
      await page.locator('#me-first input[name=mobile]').fill('98765 43210')
      await page.locator('#me-first input[name=pin]').fill('400076')
      await page.locator('#me-first button[type=submit]').click()
      await settle(900)
      await shot('state-ticket-receipt')
    }
  }
  console.log(name, wide ? 'wide' : 'downward', errors.length ? `ERRORS: ${[...new Set(errors)].slice(0, 5).join(' | ')}` : 'no errors')
  await context.close()
}
await browser.close()

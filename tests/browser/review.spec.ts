import { expect, test, type Page } from '@playwright/test'
import { REVIEW } from '../../playwright.config.ts'

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const LAPTOP = { viewport: { width: 1440, height: 900 } }
const FOLDER = new URL(REVIEW).pathname
/** A review build keeps its pages side by side in one folder. */
const PAGES = [['the homepage', 'index.html'], ['the Founders page', 'founders.html']] as const

/**
 * Opens a page of the review build where it is kept: in a folder two levels below the root of the address.
 * Whatever the page asks for from the root is not there, and is caught as a missing file.
 */
async function open(page: Page, file = '') {
  const asked: string[] = []
  const missing: string[] = []
  const errors: string[] = []
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname
    asked.push(path)
    if (response.status() >= 400) missing.push(`${response.status()} ${path}`)
  })
  page.on('requestfailed', (request) => {
    // a picture still on its way when the page moves on is dropped by the browser: that is not a missing file
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') missing.push(`failed ${new URL(request.url()).pathname}`)
  })
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(REVIEW + file, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  return { asked, missing, errors }
}

/** Goes down the whole page in steps, so that every picture that waits until it is near gets asked for. */
async function travelToTheEnd(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= height; y += 500) {
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y)
    await page.waitForTimeout(50)
  }
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
}

for (const [name, device] of [['a laptop', LAPTOP], ['a phone', PHONE]] as const) {
  test.describe(`the review build in a folder, on ${name}`, () => {
    test.use(device)

    for (const [which, file] of PAGES) {
      test(`${which} finds every one of its own files, from the first screen to the hem`, async ({ page }) => {
        const { asked, missing, errors } = await open(page, file)
        await expect(page).toHaveTitle(/\(review build\)$/)
        await travelToTheEnd(page)

        expect(missing).toEqual([])
        expect(errors).toEqual([])
        // the scripts and stylesheets, the pictures, the typefaces, a pattern and the grain all came from the folder
        for (const kind of ['next/static/chunks/', 'pictures/', 'fonts/', 'patterns/', 'textures/grain.png']) {
          expect(asked.filter((path) => path.startsWith(FOLDER + kind)).length, kind).toBeGreaterThan(0)
        }
        // on the homepage, so did the texture the names are made of
        if (file === 'index.html') expect(asked).toContain(`${FOLDER}textures/bhujia.webp`)
        expect(asked.filter((path) => !path.startsWith(FOLDER))).toEqual([])
        // nothing is asked for under a name some places refuse to serve, and no AVIF picture
        expect(asked.filter((path) => /\/[_.]/.test(path) || path.endsWith('.avif'))).toEqual([])
        // no picture came back broken, and no typeface failed
        expect(await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc))).toEqual([])
        expect(await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth > 0).length)).toBeGreaterThan(6)
        const faces = await page.evaluate(() => [...document.fonts].map((face) => face.status))
        expect(faces.filter((status) => status === 'error')).toEqual([])
        expect(faces.filter((status) => status === 'loaded').length).toBeGreaterThanOrEqual(4)
        // the address is still the one that was opened: nothing has rewritten it to the root
        expect(new URL(page.url()).pathname).toBe(FOLDER + file)
      })
    }

    test('its two pages lead to each other without leaving the folder', async ({ page }) => {
      const { missing, errors } = await open(page)
      const founders = page.locator('.hem-nav a', { hasText: 'Founders' })
      await expect(founders).toHaveAttribute('href', './founders.html')
      await founders.click()
      await expect(page).toHaveURL(new RegExp(`${FOLDER}founders\\.html$`))
      await expect(page.locator('h1')).toHaveText(/The three of us\./)
      const cans = page.locator('.hem-nav a', { hasText: 'The cans' })
      await expect(cans).toHaveAttribute('href', './index.html#cans')
      await cans.click()
      await expect(page).toHaveURL(new RegExp(`${FOLDER}index\\.html#cans$`))
      await expect(page.locator('#peri-peri h2')).toBeInViewport({ timeout: 5000 })
      // on the homepage a place on the homepage is a plain #, so going there never reloads the page
      await expect(page.locator('.hem-nav a', { hasText: 'Bikaner' })).toHaveAttribute('href', '#bikaner')
      expect(missing).toEqual([])
      expect(errors).toEqual([])
    })

    test('its buttons open WhatsApp on the number, the same as the real site, and it has no form', async ({ page }) => {
      for (const [, file] of PAGES) {
        await open(page, file)
        const links = await page.locator('a[data-whatsapp]').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))
        expect(links.length, file).toBeGreaterThanOrEqual(5)
        for (const link of links) expect(link, file).toMatch(/^https:\/\/wa\.me\/919251211854\?text=Hi%20Chakh-Naa!/)
        expect(await page.locator('form, input, textarea, select').count(), file).toBe(0)
      }
    })
  })
}

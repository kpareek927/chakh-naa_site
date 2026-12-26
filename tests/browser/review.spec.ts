import { expect, test, type Page } from '@playwright/test'
import { REVIEW } from '../../playwright.config.ts'

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const LAPTOP = { viewport: { width: 1440, height: 900 } }
const FOLDER = new URL(REVIEW).pathname

/**
 * Opens the review build where it is kept: in a folder two levels below the root of the address. Whatever the
 * page asks for from the root is not there, and is caught as a missing file.
 */
async function open(page: Page) {
  const asked: string[] = []
  const missing: string[] = []
  const errors: string[] = []
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname
    asked.push(path)
    if (response.status() >= 400) missing.push(`${response.status()} ${path}`)
  })
  page.on('requestfailed', (request) => missing.push(`failed ${new URL(request.url()).pathname}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(REVIEW, { waitUntil: 'networkidle' })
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

for (const [name, device, wide] of [['a laptop', LAPTOP, true], ['a phone', PHONE, false]] as const) {
  test.describe(`the review build in a folder, on ${name}`, () => {
    test.use(device)

    test('finds every one of its own files, from the first screen to the hem', async ({ page }) => {
      const { asked, missing, errors } = await open(page)
      await expect(page).toHaveTitle(/\(review build\)$/)
      if (wide) await expect(page.locator('html')).toHaveClass(/wide/)
      else await expect(page.locator('html')).not.toHaveClass(/wide/)
      await travelToTheEnd(page)

      expect(missing).toEqual([])
      expect(errors).toEqual([])
      // the scripts and stylesheets, the pictures, the typefaces, a pattern and the grain all came from the folder
      for (const kind of ['next/static/chunks/', 'pictures/', 'fonts/', 'patterns/', 'textures/grain.png']) {
        expect(asked.filter((path) => path.startsWith(FOLDER + kind)).length, kind).toBeGreaterThan(0)
      }
      expect(asked.filter((path) => !path.startsWith(FOLDER))).toEqual([])
      // nothing is asked for under a name some places refuse to serve, and no AVIF picture
      expect(asked.filter((path) => /\/[_.]/.test(path) || path.endsWith('.avif'))).toEqual([])
      // no picture came back broken, and no typeface failed
      expect(await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc))).toEqual([])
      expect(await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth > 0).length)).toBeGreaterThan(20)
      const faces = await page.evaluate(() => [...document.fonts].map((face) => face.status))
      expect(faces.filter((status) => status === 'error')).toEqual([])
      expect(faces.filter((status) => status === 'loaded').length).toBeGreaterThanOrEqual(4)
    })

    test('its ticket can be tried, and says that nothing was sent', async ({ page }) => {
      const { missing, errors } = await open(page)
      const main = page.locator(wide ? '.border-roomy .btn.main' : '.border-compact .btn.main')
      await main.click()
      const ticket = page.locator('#me-first')
      await expect(ticket.locator('.ticket-title')).toBeInViewport({ timeout: 4000 })
      expect(new URL(page.url()).pathname).toBe(FOLDER)
      await ticket.locator('button[type=submit]').click()
      await expect(ticket.locator('.note-err')).toHaveCount(3)
      await ticket.locator('input[name=name]').fill('Asha Verma')
      await ticket.locator('input[name=mobile]').fill('98765 43210')
      await ticket.locator('input[name=pin]').fill('400076')
      await ticket.locator('button[type=submit]').click()
      await expect(ticket.locator('.receipt')).toContainText('Test only. Nothing was sent.')
      expect(missing).toEqual([])
      expect(errors).toEqual([])
    })
  })
}

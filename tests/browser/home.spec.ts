import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { DEV } from '../../playwright.config.ts'

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const SMALL_PHONE = { viewport: { width: 320, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const LAPTOP = { viewport: { width: 1440, height: 900 } }
const SMALL_LAPTOP = { viewport: { width: 1366, height: 650 } }
// a 1366 by 768 screen with the browser's bars and one more bar above the page, the shortest window that still
// gets the sideways painting, and the smallest one: all have the compact border, with the flags folded into the map
const SHORT_LAPTOP = { viewport: { width: 1366, height: 595 } }
const SHORTEST = { viewport: { width: 1280, height: 540 } }
const SMALLEST = { viewport: { width: 700, height: 540 } }
const SHORT = [['a 1366 by 595 window', SHORT_LAPTOP], ['a 1280 by 540 window', SHORTEST], ['a 700 by 540 window', SMALLEST]] as const

async function open(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
}

/**
 * Everything on the page that reaches past the window's right edge and is not cut off by its own picture.
 * The page as a whole is clipped as a safety net, so this looks inside that net: a tag or a slip that hangs
 * off the screen is a fault even though it cannot make the page scroll.
 */
function spills(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const found: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const box = el.getBoundingClientRect()
      if (!box.width || box.right <= width + 0.5) continue
      let cut = false
      for (let up = el.parentElement; up && up.tagName !== 'MAIN' && up !== document.body; up = up.parentElement) {
        if (getComputedStyle(up).overflowX !== 'visible') cut = true
      }
      if (!cut) found.push(`${el.tagName.toLowerCase()}.${el.className}`)
    }
    return found
  })
}

for (const [name, device] of [['a 320 px phone', SMALL_PHONE], ['a 390 px phone', PHONE]] as const) {
  test.describe(`on ${name}`, () => {
    test.use(device)

    test('the page never scrolls sideways', async ({ page }) => {
      await open(page)
      const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))
      expect(scroll).toBe(client)
      expect(await spills(page)).toEqual([])
    })

    test('the layout runs downward, and both border buttons are on the screen', async ({ page }) => {
      await open(page)
      await expect(page.locator('html')).not.toHaveClass(/wide/)
      for (const button of [page.locator('.border-compact .btn.main'), page.locator('.border-compact .btn.map')]) {
        await expect(button).toBeInViewport({ ratio: 1 })
      }
    })

    test('the three flavour names stand in a row without covering one another', async ({ page }) => {
      await open(page)
      const names = page.locator('#rain button.tag')
      await expect(names).toHaveCount(3)
      await names.first().scrollIntoViewIfNeeded()
      const boxes = await names.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect))
      const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
      expect(overlap(boxes[0]!, boxes[1]!) || overlap(boxes[1]!, boxes[2]!) || overlap(boxes[0]!, boxes[2]!)).toBe(false)
    })
  })
}

test.describe('on a phone', () => {
  test.use(PHONE)

  test('the main button goes to the ticket', async ({ page }) => {
    await open(page)
    await page.locator('.border-compact .btn.main').click()
    await expect(page.locator('#me-first .ticket-title')).toBeInViewport()
  })

  test('the map opens, lists the three flags, and a flag goes to its scene', async ({ page }) => {
    await open(page)
    await page.locator('.border-compact .btn.map').click()
    const rows = page.locator('.map-sheet .map-row')
    await expect(rows).toHaveCount(3)
    await expect(page.locator('.map-sheet .map-row .fish:visible')).toHaveCount(1) // the fish marks where you are
    await rows.nth(1).click()
    await expect(page.locator('.map-sheet')).toHaveCount(0)
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('bikaner')!.getBoundingClientRect().top))).toBeLessThan(4)
  })

  test('tapping a can pins its slip, and tapping it again takes the slip away', async ({ page }) => {
    await open(page)
    const can = page.locator('#rain button.can').nth(1)
    await can.scrollIntoViewIfNeeded()
    await can.click()
    await expect(page.locator('#rain .can-slip')).toContainText('Pudina')
    await expect(page.locator('#rain .can-slip')).toContainText('200')
    await expect(can).toHaveAttribute('aria-pressed', 'true')
    await can.click()
    await expect(page.locator('#rain .can-slip')).toHaveCount(0)
  })

})

test.describe('the ticket, on the development server where it may pretend to send', () => {
  test.use({ baseURL: DEV })

  test.describe('on a phone', () => {
    test.use(PHONE)
    test('it asks again for what is missing, and takes a number written with spaces and +91', async ({ page }) => {
      await open(page)
      const ticket = page.locator('#me-first')
      await ticket.scrollIntoViewIfNeeded()
      await ticket.locator('button[type=submit]').click()
      await expect(ticket.locator('.note-err')).toHaveCount(3)
      await expect(ticket.locator('input[name=name]')).toBeFocused()
      await ticket.locator('input[name=name]').fill('Asha Verma')
      await ticket.locator('input[name=mobile]').fill('+91 98765 43210')
      await ticket.locator('input[name=pin]').fill('400 076')
      await ticket.locator('button[type=submit]').click()
      await expect(ticket.locator('.note-err')).toHaveCount(0)
      // there is no address to send to here: the receipt has to say so
      await expect(ticket.locator('.receipt')).toContainText('Test only. Nothing was sent.')
    })
  })

  for (const [name, device] of [['a 1440 by 900 laptop', LAPTOP], ['a 1366 by 650 laptop', SMALL_LAPTOP]] as const) {
    test.describe(`on ${name}`, () => {
      test.use(device)
      test('it fits on the stage with every correction showing', async ({ page }) => {
        await open(page, '/#me-first')
        const ticket = page.locator('#me-first')
        await ticket.locator('button[type=submit]').click()
        await expect(ticket.locator('.note-err')).toHaveCount(3)
        const box = (await ticket.boundingBox())!
        const stage = (await page.locator('.stage').boundingBox())!
        expect(box.y).toBeGreaterThanOrEqual(stage.y)
        expect(box.y + box.height).toBeLessThanOrEqual(stage.y + stage.height)
      })

      test('the keyboard reaches everything, and the painting follows it', async ({ page }) => {
        await open(page)
        const reached: string[] = []
        // the skip link, the wordmark, three flags, the main button, the pointer, three cans, three names,
        // three fields and the ticket's button
        for (let i = 0; i < 17; i++) {
          await page.keyboard.press('Tab')
          const focused = page.locator(':focus')
          await expect(focused).toBeInViewport({ ratio: 0.99 })
          reached.push(await focused.evaluate((el) => (el.textContent || el.getAttribute('aria-label') || el.getAttribute('name') || '').trim()))
        }
        // the flags come before the painting, and the keyboard gets as far as the ticket
        expect(reached.indexOf('बीकानेर Bikaner')).toBeLessThan(reached.indexOf('आगे चलो Keep going'))
        expect(reached).toContain('Peri Peri, 200 g can')
        expect(reached).toContain('mobile')
        expect(reached.at(-1)).toBe('भेजो Send it')
      })
    })
  }

  for (const [name, device] of SHORT) {
    test.describe(`in ${name}`, () => {
      test.use(device)
      test('it fits on the stage with every correction showing, and so does the receipt', async ({ page }) => {
        await open(page, '/#me-first')
        await expect(page.locator('html')).toHaveClass(/wide/)
        const ticket = page.locator('#me-first')
        const fits = async () => {
          const box = (await ticket.boundingBox())!
          const stage = (await page.locator('.stage').boundingBox())!
          expect(box.y).toBeGreaterThanOrEqual(stage.y)
          expect(box.y + box.height).toBeLessThanOrEqual(stage.y + stage.height)
        }
        await ticket.locator('button[type=submit]').click()
        await expect(ticket.locator('.note-err')).toHaveCount(3)
        await fits()
        await ticket.locator('input[name=name]').fill('Asha Verma')
        await ticket.locator('input[name=mobile]').fill('98765 43210')
        await ticket.locator('input[name=pin]').fill('400076')
        await ticket.locator('button[type=submit]').click()
        await expect(ticket.locator('.receipt')).toContainText('Test only. Nothing was sent.')
        await fits()
      })
    })
  }
})

for (const [name, device] of SHORT) {
  test.describe(`in ${name}`, () => {
    test.use(device)

    test('the painting still travels sideways, one pixel for one pixel', async ({ page }) => {
      await open(page)
      await expect(page.locator('html')).toHaveClass(/wide/)
      const before = await page.locator('#bikaner').boundingBox()
      await page.evaluate(() => window.scrollTo(0, 600))
      await expect.poll(async () => Math.round((await page.locator('#bikaner').boundingBox())!.x - before!.x)).toBe(-600)
      expect((await page.locator('#bikaner').boundingBox())!.y).toBe(before!.y)
    })

    test('no slip, tag or banner is cut off by the top or the foot of the stage', async ({ page }) => {
      await open(page)
      const stage = (await page.locator('.stage').boundingBox())!
      const cut = await page.locator('.stage :is(.slip, .tag, .banner)').evaluateAll(
        (els, [top, bottom]) =>
          els
            .filter((el) => (el as HTMLElement).offsetParent !== null)
            .map((el) => ({ what: `${el.className}`.slice(0, 40), box: el.getBoundingClientRect() }))
            .filter(({ box }) => box.height > 0 && (box.top < top! - 0.5 || box.bottom > bottom! + 0.5))
            .map(({ what, box }) => `${what}: ${Math.round(box.top)} to ${Math.round(box.bottom)}`),
        [stage.y, stage.y + stage.height] as const,
      )
      expect(cut).toEqual([])
    })

    test('the map carries you to a scene, and the main button brings the whole ticket onto the stage', async ({ page }) => {
      await open(page)
      await page.locator('.border-compact .btn.map').click()
      await page.locator('.map-sheet .map-row').nth(2).click()
      await expect.poll(async () => Math.round((await page.locator('#rain').boundingBox())!.x), { timeout: 4000 }).toBe(0)
      await page.locator('.border-compact .btn.main').click()
      await expect(page.locator('#me-first')).toBeInViewport({ ratio: 0.99, timeout: 4000 })
      await expect(page.locator('.border-compact .btn.main')).toBeHidden()
    })

    test('nothing an accessibility scan can find is wrong', async ({ page }) => {
      await open(page)
      const results = await new AxeBuilder({ page }).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  })
}

for (const [name, viewport] of [
  ['one pixel shorter than the shortest', { width: 1280, height: 539 }],
  ['one pixel narrower than the narrowest', { width: 699, height: 540 }],
  ['as tall as it is wide', { width: 800, height: 800 }],
] as const) {
  test.describe(`in a window ${name}`, () => {
    test.use({ viewport })
    test('the painting does not travel: the layout runs downward', async ({ page }) => {
      await open(page)
      await expect(page.locator('html')).not.toHaveClass(/wide/)
      expect(await spills(page)).toEqual([])
    })
  })
}

for (const [name, device] of [['a 1440 by 900 laptop', LAPTOP], ['a 1366 by 650 laptop', SMALL_LAPTOP]] as const) {
  test.describe(`on ${name}`, () => {
    test.use(device)

    test('scrolling down carries the painting sideways, one pixel for one pixel', async ({ page }) => {
      await open(page)
      await expect(page.locator('html')).toHaveClass(/wide/)
      const before = await page.locator('#bikaner').boundingBox()
      await page.evaluate(() => window.scrollTo(0, 600))
      await expect.poll(async () => Math.round((await page.locator('#bikaner').boundingBox())!.x - before!.x)).toBe(-600)
      expect((await page.locator('#bikaner').boundingBox())!.y).toBe(before!.y)
      await expect(page.locator('html')).toHaveAttribute('data-scene', /pour|bikaner/)
    })

    test('a flag carries you to the start of its scene', async ({ page }) => {
      await open(page)
      await page.locator('.border-roomy .flag[data-flag=rain]').click()
      await expect.poll(async () => Math.round((await page.locator('#rain').boundingBox())!.x), { timeout: 4000 }).toBe(0)
      await expect(page).toHaveURL(/#rain$/)
      await expect(page.locator('html')).toHaveAttribute('data-scene', 'rain')
    })

    test('the main button brings the whole ticket onto the stage, then steps aside', async ({ page }) => {
      await open(page)
      await page.locator('.border-roomy .btn.main').click()
      await expect(page.locator('#me-first')).toBeInViewport({ ratio: 0.99, timeout: 4000 })
      await expect(page.locator('.border-roomy .btn.main')).toBeHidden()
    })

    test('nothing an accessibility scan can find is wrong', async ({ page }) => {
      await open(page)
      const results = await new AxeBuilder({ page }).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  })
}

test.describe('on a phone, scanned', () => {
  test.use(PHONE)
  test('nothing an accessibility scan can find is wrong', async ({ page }) => {
    await open(page)
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  })
})

test.describe('with motion switched off on a laptop', () => {
  test.use({ ...LAPTOP, reducedMotion: 'reduce' })
  test('the painting does not travel: the layout runs downward', async ({ page }) => {
    await open(page)
    await expect(page.locator('html')).not.toHaveClass(/wide/)
    expect(await spills(page)).toEqual([])
  })
})

test.describe('with scripts switched off', () => {
  test.use({ ...PHONE, javaScriptEnabled: false })
  test('every scene, the founders and the hem can still be read', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' })
    for (const words of ['Bhujia that pours.', 'Made in Bikaner.', 'Leave it in.', 'Peri Peri', 'The three of us', 'Koustubh']) {
      await expect(page.locator('main').getByText(words).first()).toBeVisible()
    }
    await expect(page.locator('#me-first .ticket-title')).toBeVisible()
    await expect(page.locator('footer')).toContainText('Made in Bikaner')
    // the two things that need script are not offered
    await expect(page.locator('.border-compact .btn.map')).toBeHidden()
    await expect(page.getByText('Tap a can')).toBeHidden()
  })
})

test.describe('the built site, with no sign-up address set', () => {
  test.use(PHONE)
  test('the ticket offers nothing to fill in, and says sign-ups open soon', async ({ page }) => {
    await open(page)
    const ticket = page.locator('#me-first')
    await ticket.scrollIntoViewIfNeeded()
    await expect(ticket).toContainText('Sign-ups open soon.')
    await expect(ticket.locator('input, button')).toHaveCount(0)
    await expect(ticket.locator('.receipt')).toHaveCount(0)
  })
})

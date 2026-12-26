import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { DEV } from '../../playwright.config.ts'

const phone = { deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const SMALL_PHONE = { viewport: { width: 320, height: 640 }, ...phone }
const PHONE = { viewport: { width: 390, height: 844 }, ...phone }
const TABLET = { viewport: { width: 768, height: 1024 }, ...phone }
const MID = { viewport: { width: 1024, height: 768 } }
const SMALL_LAPTOP = { viewport: { width: 1366, height: 650 } }
const LAPTOP = { viewport: { width: 1440, height: 900 } }
const BIG = { viewport: { width: 1920, height: 1080 } }
const EVERY = [
  ['a 320 px phone', SMALL_PHONE], ['a 390 px phone', PHONE], ['an upright tablet', TABLET], ['a 1024 px window', MID],
  ['a 1366 by 650 laptop', SMALL_LAPTOP], ['a 1440 by 900 laptop', LAPTOP], ['a 1920 px screen', BIG],
] as const

/** The pages of the built site, as the built site addresses them. */
const HOME = '/'
const FOUNDERS = '/founders/'
const PAGES = [['the homepage', HOME], ['the Founders page', FOUNDERS]] as const
const NAMES = /Koustubh|Sameer|Deepanshu/

async function open(page: Page, path = HOME) {
  await page.goto(path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
}

/** Goes down the whole page in steps, so that every picture that waits until it is near gets asked for. */
async function travelToTheEnd(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= height; y += 600) {
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y)
    await page.waitForTimeout(40)
  }
  await page.waitForLoadState('networkidle')
}

/**
 * Everything on the page that reaches past the window's right edge and is not cut off by the picture or the
 * strip it belongs to. The page as a whole is clipped as a safety net, so this looks inside that net: a tag or
 * a sheet that hangs off the screen is a fault even though it cannot make the page scroll.
 */
function spills(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const found: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height || box.right <= width + 0.5) continue
      let cut = false
      for (let up = el.parentElement; up && up.tagName !== 'MAIN' && up !== document.body; up = up.parentElement) {
        if (getComputedStyle(up).overflowX !== 'visible') cut = true
      }
      if (!cut) found.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`)
    }
    return found
  })
}

/** How far below the foot of the menu the top of a place is. */
function belowMenu(page: Page, id: string) {
  return page.evaluate((target) => {
    const menu = document.querySelector('.masthead')!.getBoundingClientRect().bottom
    return Math.round(document.getElementById(target)!.getBoundingClientRect().top - menu)
  }, id)
}

// ------------------------------------------------------------------------------------------- every size

for (const [name, device] of EVERY) {
  test.describe(`on ${name}`, () => {
    test.use(device)

    for (const [which, path] of PAGES) {
      test(`${which} never scrolls sideways, and nothing hangs off its right edge`, async ({ page }) => {
        await open(page, path)
        const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))
        expect(scroll).toBe(client)
        expect(await spills(page)).toEqual([])
      })

      test(`${which} loads every picture and typeface, and reports no error`, async ({ page }) => {
        const errors: string[] = []
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
        page.on('pageerror', (error) => errors.push(String(error)))
        page.on('response', (response) => response.status() >= 400 && errors.push(`${response.status()} ${response.url()}`))
        await open(page, path)
        await travelToTheEnd(page)
        expect(await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc))).toEqual([])
        const faces = await page.evaluate(() => [...document.fonts].map((face) => face.status))
        expect(faces.filter((status) => status === 'error')).toEqual([])
        expect(errors).toEqual([])
      })
    }

    test('the first screen shows the title, the buttons and the menu, and the menu stays when the page moves', async ({ page }) => {
      await open(page)
      await expect(page.locator('#hero-title')).toBeInViewport({ ratio: 1 })
      await expect(page.locator('#top .btn.main')).toBeInViewport({ ratio: 1 })
      // On a 320 by 640 phone the second button starts on the first screen and finishes under it. Everywhere
      // else it is whole.
      await expect(page.locator('#top .btn.second')).toBeInViewport({ ratio: device.viewport.width < 360 ? 0.3 : 1 })
      await expect(page.locator('.masthead .cta')).toBeInViewport({ ratio: 1 })
      await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }))
      await expect(page.locator('.masthead .wm')).toBeInViewport({ ratio: 1 })
      await expect(page.locator('.masthead .cta')).toBeInViewport({ ratio: 1 })
    })

    test('the three flavour names stand in a row without covering one another', async ({ page }) => {
      await open(page)
      const names = page.locator('#cans [role=tab]')
      await expect(names).toHaveCount(3)
      await names.first().scrollIntoViewIfNeeded()
      const boxes = await names.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect))
      const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
      expect(overlap(boxes[0]!, boxes[1]!) || overlap(boxes[1]!, boxes[2]!) || overlap(boxes[0]!, boxes[2]!)).toBe(false)
      expect(Math.max(...boxes.map((box) => box.top)) - Math.min(...boxes.map((box) => box.top))).toBeLessThan(8)
    })
  })
}

// ------------------------------------------------------------------------------------------- what Diksha asked for

for (const [name, device] of [['a phone', PHONE], ['a laptop', LAPTOP]] as const) {
  test.describe(`on ${name}`, () => {
    test.use(device)

    test('the homepage names no founder, and the Founders page names all three', async ({ page }) => {
      await open(page)
      expect((await page.locator('body').innerText()).match(NAMES)).toBeNull()
      expect((await page.content()).match(NAMES)).toBeNull()
      await open(page, FOUNDERS)
      const words = await page.locator('main').innerText()
      for (const founder of ['Koustubh', 'Sameer', 'Deepanshu']) expect(words).toContain(founder)
    })

    for (const [which, path] of PAGES) {
      test(`nothing on ${which} is set in italics, and no face is faked`, async ({ page }) => {
        await open(page, path)
        const slanted = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('body *')]
            .filter((el) => getComputedStyle(el).fontStyle !== 'normal' || getComputedStyle(el).fontSynthesis !== 'none')
            .map((el) => el.tagName),
        )
        expect(slanted).toEqual([])
      })

      test(`${which} has nothing an accessibility check objects to`, async ({ page }) => {
        await open(page, path)
        await travelToTheEnd(page)
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
      })
    }

    test('no text on the page is smaller than 16 px', async ({ page }) => {
      await open(page)
      const small = await page.evaluate(() => {
        const found = new Set<string>()
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const el = node.parentElement
          if (!el || !node.textContent?.trim() || el.closest('svg, script, style, .sr-only')) continue
          const size = Number.parseFloat(getComputedStyle(el).fontSize)
          if (size < 16) found.add(`${size}px ${node.textContent.trim().slice(0, 30)}`)
        }
        return [...found]
      })
      expect(small).toEqual([])
    })
  })
}

// ------------------------------------------------------------------------------------------- the menu

test.describe('the menu on a laptop', () => {
  test.use(LAPTOP)

  test('is written out, each row goes to its place, and the row for the place you are at is marked', async ({ page }) => {
    await open(page)
    await expect(page.locator('.masthead .menu-toggle')).toBeHidden()
    for (const [label, id] of [['The cans', 'cans'], ['Bikaner', 'bikaner'], ['The sawari', 'sawari'], ['For shops', 'shops']] as const) {
      const row = page.locator('.masthead .menu a', { hasText: label })
      await row.click()
      await expect.poll(() => belowMenu(page, id), { timeout: 5000 }).toBeLessThan(30)
      expect(await belowMenu(page, id)).toBeGreaterThanOrEqual(0)
      await expect(row).toHaveAttribute('data-current', '')
      await expect(page.locator('.masthead .menu a[data-current]')).toHaveCount(1)
    }
  })

  test('the main button goes to the slip, and the wordmark goes back to the top', async ({ page }) => {
    await open(page)
    await page.locator('.masthead .cta').click()
    await expect(page.locator('#me-first')).toBeInViewport({ ratio: 0.5, timeout: 5000 })
    await page.locator('.masthead .wm').click()
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0)
  })

  test('Founders is a page of its own, marked in the menu, with a way back to every place on the homepage', async ({ page }) => {
    await open(page)
    await page.locator('.masthead .menu a', { hasText: 'Founders' }).click()
    await expect(page).toHaveURL(/\/founders\/$/)
    await expect(page.locator('h1')).toHaveText(/The three of us\./)
    await expect(page.locator('.masthead .menu a[aria-current=page]')).toHaveText(/Founders/)
    await page.locator('.masthead .menu a', { hasText: 'The cans' }).click()
    await expect(page).toHaveURL(/\/#cans$/)
    await expect.poll(() => belowMenu(page, 'cans'), { timeout: 5000 }).toBeLessThan(30)
  })

  test('the hem repeats the whole menu, on both pages', async ({ page }) => {
    for (const [, path] of PAGES) {
      await open(page, path)
      await expect(page.locator('.hem-nav a')).toHaveCount(7)
      const dead = await page.locator('.hem-nav a').evaluateAll((links) => links.filter((a) => !(a as HTMLAnchorElement).getAttribute('href')).length)
      expect(dead).toBe(0)
    }
  })
})

test.describe('the menu on a phone', () => {
  test.use(PHONE)

  test('folds into a sheet that opens, takes the keyboard, and gives it back on Escape', async ({ page }) => {
    await open(page)
    await expect(page.locator('.masthead .menu')).toBeHidden()
    const toggle = page.locator('.masthead .menu-toggle')
    await toggle.click()
    const sheet = page.locator('#menu-sheet')
    await expect(sheet).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(sheet.locator('a.row')).toHaveCount(5)
    await expect(sheet.locator('a.row').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
    await expect(toggle).toBeFocused()
  })

  test('a row of the sheet closes it and goes to its place', async ({ page }) => {
    await open(page)
    await page.locator('.masthead .menu-toggle').click()
    await page.locator('#menu-sheet a.row', { hasText: 'Bikaner' }).click()
    await expect(page.locator('#menu-sheet')).toHaveCount(0)
    await expect.poll(() => belowMenu(page, 'bikaner'), { timeout: 5000 }).toBeLessThan(30)
    expect(await page.evaluate(() => document.documentElement.dataset.menu)).toBeUndefined()
  })
})

// ------------------------------------------------------------------------------------------- the flavours

for (const [name, device] of [['a phone', PHONE], ['a laptop', LAPTOP]] as const) {
  test.describe(`the flavours on ${name}`, () => {
    test.use(device)

    test('choosing a flavour changes the cans, the sheet and the ground', async ({ page }) => {
      await open(page)
      const section = page.locator('#cans')
      await section.scrollIntoViewIfNeeded()
      const ground = () => section.evaluate((el) => getComputedStyle(el).backgroundColor)
      const shown = () => section.locator('[data-shown] img').evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).alt))
      await expect(section).toHaveAttribute('data-flavour', 'peri-peri')
      const first = await ground()
      expect(await shown()).toEqual(['A can of Chakh-Naa Peri Peri, 200 g', 'A can of Chakh-Naa Peri Peri, 100 g'])

      await section.getByRole('tab', { name: /Pudina/ }).click()
      await expect(section).toHaveAttribute('data-flavour', 'pudina')
      await expect(section.getByRole('tabpanel')).toHaveCount(1)
      await expect(section.getByRole('tabpanel')).toContainText('Mint, with a cool edge')
      expect(await shown()).toEqual(['A can of Chakh-Naa Pudina, 200 g', 'A can of Chakh-Naa Pudina, 100 g'])
      expect(await ground()).not.toBe(first)
      // the two cans that show are on the screen with the sheet's first lines
      await expect(section.locator('[data-shown] img').first()).toBeVisible()
    })

    test('the arrow keys move between the three names, and wrap round', async ({ page }) => {
      await open(page)
      const section = page.locator('#cans')
      await section.getByRole('tab', { name: /Peri Peri/ }).focus()
      await page.keyboard.press('ArrowRight')
      await expect(section.getByRole('tab', { name: /Pudina/ })).toBeFocused()
      await expect(section.getByRole('tab', { name: /Pudina/ })).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('End')
      await expect(section.getByRole('tab', { name: /Classic/ })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(section.getByRole('tab', { name: /Peri Peri/ })).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('ArrowLeft')
      await expect(section).toHaveAttribute('data-flavour', 'classic')
    })
  })
}

// ------------------------------------------------------------------------------------------- the procession

for (const [name, device] of [['a phone', PHONE], ['a laptop', LAPTOP]] as const) {
  test.describe(`the procession on ${name}`, () => {
    test.use(device)

    test('travels sideways by its two buttons, entry by entry, and each button stops at its end', async ({ page }) => {
      await open(page)
      const strip = page.getByRole('region', { name: 'The procession, member by member' })
      await strip.scrollIntoViewIfNeeded()
      const back = page.locator('#sawari button', { hasText: 'Back' })
      const on = page.locator('#sawari button', { hasText: 'On' })
      const at = () => strip.evaluate((el) => Math.round(el.scrollLeft))
      await expect(back).toBeDisabled()
      await expect(on).toBeEnabled()
      expect(await strip.evaluate((el) => el.scrollWidth > el.clientWidth + 200)).toBe(true)

      await on.click()
      await expect.poll(at, { timeout: 4000 }).toBeGreaterThan(100)
      await expect(back).toBeEnabled()
      // the second entry now starts where the first did: at the page's margin
      const margin = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.querySelector('#sawari .inner')!).paddingLeft))
      await expect.poll(() => strip.locator('[data-stop]').nth(1).evaluate((el) => Math.round(el.getBoundingClientRect().left)), { timeout: 4000 }).toBe(Math.round(margin))

      for (let i = 0; i < 6 && (await on.isEnabled()); i++) {
        const before = await at()
        await on.click()
        await expect.poll(async () => (await at()) > before || !(await on.isEnabled()), { timeout: 4000 }).toBe(true)
        await page.waitForTimeout(450)
      }
      await expect(on).toBeDisabled()
      await expect(page.locator('#sawari [data-stop]').last()).toBeInViewport({ ratio: 0.9 })
      await back.click()
      await expect(on).toBeEnabled()
    })

    test('can be reached and travelled with the keyboard alone', async ({ page }) => {
      await open(page)
      const strip = page.getByRole('region', { name: 'The procession, member by member' })
      await expect(strip).toHaveAttribute('tabindex', '0')
      await strip.focus()
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('ArrowRight')
      await expect.poll(() => strip.evaluate((el) => el.scrollLeft), { timeout: 3000 }).toBeGreaterThan(0)
    })
  })
}

// ------------------------------------------------------------------------------------------- the slip

test.describe('the slip, where it may pretend', () => {
  // The built site has no address to send a sign-up to, so its slip is closed. The development server's slip
  // pretends, and says so, which is what lets these checks fill it in.
  for (const [name, device] of [['a phone', PHONE], ['a small laptop', SMALL_LAPTOP]] as const) {
    test.describe(`on ${name}`, () => {
      test.use(device)

      test('says what to correct, keeps what was written, and gives a receipt', async ({ page }) => {
        await open(page, `${DEV}/`)
        const ticket = page.locator('#me-first')
        await ticket.scrollIntoViewIfNeeded()
        await expect(ticket.getByRole('radio', { name: /My table/ })).toBeChecked()
        await expect(ticket.locator('input[name=shop]')).toHaveCount(0)
        await ticket.locator('button[type=submit]').click()
        await expect(ticket.locator('.note-err')).toHaveCount(3)
        await expect(ticket.locator('input[name=name]')).toBeFocused()
        await ticket.locator('input[name=name]').fill('Asha Verma')
        await ticket.locator('input[name=mobile]').fill('12345')
        await ticket.locator('input[name=pin]').fill('400076')
        await ticket.locator('button[type=submit]').click()
        await expect(ticket.locator('.note-err')).toHaveCount(1)
        await expect(ticket.locator('.note-err')).toContainText('ten digits')
        await expect(ticket.locator('input[name=name]')).toHaveValue('Asha Verma')
        await ticket.locator('input[name=mobile]').fill('98765 43210')
        await ticket.locator('button[type=submit]').click()
        await expect(ticket.locator('.receipt')).toContainText('Test only. Nothing was sent.')
        await expect(ticket.locator('button[type=submit]')).toHaveCount(0)
      })

      test('Stock it turns the slip to a shop, which is asked one more thing', async ({ page }) => {
        await open(page, `${DEV}/`)
        await page.locator('#shops .btn', { hasText: 'Stock it' }).scrollIntoViewIfNeeded()
        await page.locator('#shops .btn', { hasText: 'Stock it' }).click()
        const ticket = page.locator('#me-first')
        await expect(ticket).toBeInViewport({ ratio: 0.3, timeout: 5000 })
        await expect(ticket.getByRole('radio', { name: /My shop/ })).toBeChecked()
        await expect(ticket.locator('input[name=shop]')).toBeVisible()
        await expect(ticket).toContainText('send you the price list')
        await ticket.locator('button[type=submit]').click()
        await expect(ticket.locator('.note-err')).toHaveCount(4)
        // turning it back to a table takes the shop's line away again
        await ticket.getByText('My table').click()
        await expect(ticket.locator('input[name=shop]')).toHaveCount(0)
      })
    })
  }

  test.describe('from the Founders page', () => {
    test.use(LAPTOP)
    test('Stock it arrives at the homepage with the slip already turned to a shop', async ({ page }) => {
      await open(page, `${DEV}/founders/`)
      await page.locator('main .btn', { hasText: 'Stock it' }).click()
      await expect(page).toHaveURL(/\?for=shop#me-first$/)
      const ticket = page.locator('#me-first')
      await expect(ticket.getByRole('radio', { name: /My shop/ })).toBeChecked()
      await expect(ticket).toBeInViewport({ ratio: 0.3, timeout: 5000 })
    })
  })
})

test.describe('the slip on the built site', () => {
  test.use(LAPTOP)
  test('is closed while there is no address to send a sign-up to, and offers no fields', async ({ page }) => {
    await open(page)
    const ticket = page.locator('#me-first')
    await expect(ticket).toContainText('Sign-ups open soon.')
    await expect(ticket.locator('input')).toHaveCount(0)
  })
})

// ------------------------------------------------------------------------------------------- without motion, without script

test.describe('with motion turned down', () => {
  test.use({ ...LAPTOP, reducedMotion: 'reduce' })
  test('the board stays on its first stop and no puppet moves', async ({ page }) => {
    await open(page)
    const board = page.locator('#top [class*=flap]')
    const first = await board.innerText()
    await page.waitForTimeout(4600)
    expect(await board.innerText()).toBe(first)
    const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
    expect(moving).toBe(0)
  })
})

test.describe('with motion allowed', () => {
  test.use(LAPTOP)
  test('the board turns to its next stop', async ({ page }) => {
    await open(page)
    const board = page.locator('#top [class*=flap]')
    const first = await board.innerText()
    await expect.poll(() => board.innerText(), { timeout: 6000 }).not.toBe(first)
  })
})

for (const [name, device] of [['a phone', PHONE], ['a laptop', LAPTOP]] as const) {
  test.describe(`with script switched off, on ${name}`, () => {
    test.use({ ...device, javaScriptEnabled: false })

    test('everything can still be read, and nothing that needs script is offered', async ({ page }) => {
      await page.goto(HOME)
      await expect(page.locator('#hero-title')).toBeVisible()
      await expect(page.locator('.menu-toggle')).toBeHidden()
      await expect(page.locator('#cans [role=tablist]')).toBeHidden()
      // all three flavours' sheets show, one under another
      for (const flavour of ['The hot one.', 'Mint, with a cool edge', 'The plain one']) await expect(page.locator('#cans').getByText(flavour)).toBeVisible()
      await expect(page.locator('#sawari button')).toHaveCount(2)
      for (const button of await page.locator('#sawari button').all()) await expect(button).toBeHidden()
      // the hem's menu is the way round the site
      await expect(page.locator('.hem-nav a', { hasText: 'Founders' })).toBeVisible()
    })
  })
}

import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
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
      // under 360 px the bar has room for the wordmark and the menu only
      const barButton = device.viewport.width < 360 ? '.masthead .menu-toggle' : '.masthead .cta'
      await expect(page.locator(barButton)).toBeInViewport({ ratio: 1 })
      await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }))
      await expect(page.locator('.masthead .wm')).toBeInViewport({ ratio: 1 })
      await expect(page.locator(barButton)).toBeInViewport({ ratio: 1 })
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

// ------------------------------------------------------------------------- what Diksha asked for on 29 December

/** Anything that tells a visitor the cans cannot be bought yet. The site says they are on their way and no more. */
const NOT_YET = /\bnot (?:on sale|out|packed|fixed|available)\b|\bnot yet\b|\bfirst lot\b|\breview copy\b|\bcoming soon\b|\bnothing to buy\b/i

/** The words a visitor can see in one part of a page. Words that are only read out are left out. */
function wordsSeen(page: Page, selector: string) {
  return page.evaluate((within) => {
    const copy = document.querySelector(within)!.cloneNode(true) as HTMLElement
    copy.querySelectorAll('.sr-only, svg, script, style').forEach((node) => node.remove())
    // innerText only knows what is drawn while the copy is in the page
    copy.style.cssText = 'position:absolute;left:-99999px;top:0;width:1200px'
    document.body.append(copy)
    const words = copy.innerText.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word))
    copy.remove()
    return words
  }, selector)
}

test.describe('what was asked for on 29 December', () => {
  test.use(LAPTOP)

  for (const [name, path] of [...PAGES, ['the page for a wrong address', '/404.html']] as const) {
    test(`${name} nowhere says that the cans cannot be bought yet`, async ({ page }) => {
      await open(page, path)
      // every answer unfolded, so that what is folded away is read too
      await page.evaluate(() => document.querySelectorAll('details').forEach((each) => (each.open = true)))
      expect((await page.locator('body').innerText()).match(NOT_YET)).toBeNull()
      // and the last line of the page says the one thing that is said about when
      await expect(page.locator('.hem-small')).toHaveText(/सवारी आ रही है\. The sawari is on its way\./)
    })
  }

  test('the first screen prints the word and its four meanings, and the sections answer to them', async ({ page }) => {
    await open(page)
    await expect(page.locator('#top [lang=hi]', { hasText: /^सवारी$/ })).toBeVisible()
    await expect(page.locator('#top ol > li')).toHaveCount(4)
    await expect(page.locator('#top ol > li').nth(2)).toHaveText('everyone who comes along')
    await expect(page.locator('#sawari-title')).toContainText('Everyone who comes along.')
    await expect(page.locator('#top ol > li').nth(3)).toContainText('it is on its way')
    await expect(page.locator('#last-stop .lead')).toContainText('It is on its way.')
  })

  test('every member of the procession is entered the same way, and nobody has a band to himself', async ({ page }) => {
    await open(page)
    const strip = page.getByRole('region', { name: 'The procession, member by member' })
    await strip.scrollIntoViewIfNeeded()
    const entries = await strip.locator('[data-stop]').evaluateAll((items) =>
      items.map((item) => ({
        id: (item as HTMLElement).dataset.member,
        // what an entry is made of, in order: the same list for every member
        parts: [...item.children].map((part) => part.tagName),
        name: [...item.querySelectorAll('h3 .h, h3 .e')].map((el) => getComputedStyle(el).font),
        post: item.querySelectorAll('p:nth-of-type(1) .tag .h, p:nth-of-type(1) .tag .e').length,
        line: getComputedStyle(item.querySelector('p:last-of-type')!).font,
        sentences: (item.querySelector('p:last-of-type')!.textContent ?? '').split(/\.\s|\.$/).filter(Boolean).length,
      })),
    )
    expect(entries.map((entry) => entry.id)).toEqual(['tiger', 'umbrella', 'camel', 'moustache', 'fish', 'sun'])
    for (const entry of entries) {
      expect(entry.parts, entry.id).toEqual(['H3', 'P', 'P'])
      expect(entry.name, entry.id).toEqual(entries[0]!.name)
      expect(entry.post, entry.id).toBe(2)
      expect(entry.line, entry.id).toBe(entries[0]!.line)
      expect(entry.sentences, entry.id).toBe(2)
    }
    // every figure of the section is on the one strip: none is drawn anywhere else in it
    expect(await page.locator('#sawari .piece:not(.banner)').count()).toBe(await strip.locator('.piece').count())
    // and the three who are on the labels are drawn to one height, within a tenth
    const heights = await strip.locator('.piece img').evaluateAll((imgs) =>
      Object.fromEntries(
        imgs
          .map((img) => [(img as HTMLImageElement).currentSrc.match(/pictures\/([a-z-]+?)-\d+\./)?.[1] ?? '', img.getBoundingClientRect().height] as const)
          .filter(([name]) => ['tiger', 'umbrella-man', 'moustache-man'].includes(name)),
      ),
    )
    expect(Object.keys(heights).sort()).toEqual(['moustache-man', 'tiger', 'umbrella-man'])
    const tallest = Math.max(...Object.values(heights))
    for (const [figure, height] of Object.entries(heights)) expect(height / tallest, figure).toBeGreaterThan(0.9)
  })

  for (const [size, device] of [['a 320 px phone', SMALL_PHONE], ['a phone', PHONE], ['an upright tablet', TABLET], ['a 1024 px window', MID], ['a laptop', LAPTOP], ['a 1920 px screen', BIG]] as const) {
    test.describe(`on ${size}`, () => {
      test.use(device)
      test('the three founders are pictured at one size, in three shapes', async ({ page }) => {
        await open(page, FOUNDERS)
        const windows = await page.locator('main li [class*=window]').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((box) => ({ area: box.width * box.height, shape: box.width / box.height })))
        expect(windows).toHaveLength(3)
        const largest = Math.max(...windows.map((each) => each.area))
        for (const each of windows) expect(each.area / largest).toBeGreaterThan(0.97)
        // three shapes: no two windows are within a tenth of each other's proportions
        const shapes = windows.map((each) => each.shape).sort((a, b) => a - b)
        expect(shapes[1]! / shapes[0]!).toBeGreaterThan(1.1)
        expect(shapes[2]! / shapes[1]!).toBeGreaterThan(1.1)
        // and the three names are set the same
        const names = await page.locator('main li h2').evaluateAll((els) => els.map((el) => getComputedStyle(el).font))
        expect(new Set(names).size).toBe(1)
      })
    })
  }

  test('the pages say it in few words', async ({ page }) => {
    // On 26 December the homepage ran to 786 words a visitor could see, and its reading, the slip aside, to 727.
    // The ceilings are a little above what the pages hold now, so a sentence can be mended without the check
    // failing, and a paragraph cannot come back without it.
    await open(page)
    const all = (await wordsSeen(page, 'main')).length
    const slip = (await wordsSeen(page, '[data-ticket]')).length
    expect(all - slip).toBeLessThanOrEqual(470)
    // no section but the procession, which has six entries, and the last, which has the slip, runs past sixty
    for (const id of ['top', 'the-can', 'cans', 'bikaner', 'shops']) expect((await wordsSeen(page, `#${id}`)).length, id).toBeLessThanOrEqual(60)
    await open(page, FOUNDERS)
    expect((await wordsSeen(page, 'main')).length).toBeLessThanOrEqual(140)
  })
})

// ------------------------------------------------------------------------- pictures and the reading

/**
 * The loose things of a picture: pieces, stars and the strings of tags. A banner is a piece too, but it is the
 * paper its own words are printed on, so it is not loose.
 */
const LOOSE = '.piece:not(.banner), .star, .string'
/** Widths for the check below. A piece is placed in units of the window's width and the reading in ems, so
 *  whether the two meet depends on the width, and a meeting can come and go between two of the usual sizes. */
const WIDTHS = [320, 360, 390, 430, 480, 600, 768, 899, 900, 1024, 1120, 1180, 1280, 1366, 1440, 1600, 1920]
/** The height of the window the check below looks through. */
const TALL = 1600

/** Every line of words a visitor can see, as a box on the whole page. A stamp is left out: it is printed over
 *  its picture on purpose. So are a banner's words, which are drawn along a curve on their own cloth. */
function linesOfReading(page: Page) {
  return page.evaluate(() => {
    const lines: { x: number; y: number; w: number; h: number; words: string }[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const words = node.nodeValue?.trim()
      const parent = node.parentElement
      if (!words || !parent || parent.closest('svg, script, style, noscript, .sr-only, .stamp, .skip, .masthead')) continue
      // an answer that is folded away has a place on the page and nothing drawn in it
      if (!parent.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) continue
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) {
        if (box.width < 2 || box.height < 2) continue
        // The box of a line is taller than its letters, and the box of a tilted line is taller still. What is
        // looked at is the band the letters stand in: the middle three fifths of the box.
        const trim = box.height * 0.2
        lines.push({ x: box.left + scrollX, y: box.top + scrollY + trim, w: box.width, h: box.height - 2 * trim, words: words.slice(0, 48) })
      }
    }
    return lines
  })
}

/** A photograph of the page as plain pixels: four numbers to each, red, green, blue and how solid. */
async function pixels(png: Buffer) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}
/** Whether one number of one pixel is plainly not the same in two photographs. */
const apart = (a: Buffer, b: Buffer, i: number) => Math.abs((a[i] ?? 0) - (b[i] ?? 0)) > 32

/**
 * The lines of reading that a loose piece of a picture shares pixels with, on the whole page or in one part of
 * it. The window is taken down the page a screen at a time, and each screen is photographed twice, the second
 * time with every loose piece hidden. Wherever the two differ inside a line of words, something loose was drawn
 * over the words or under them. Words on their own paper (a sheet, a tag, a button) do not differ, whatever is
 * behind the paper. The menu's bar is left out: it is solid, and it marks the place you are at a moment after
 * you arrive there, which would look like a difference.
 *
 * Each photograph is of the window as it stands. A photograph of the whole page at once asks the browser to
 * pretend to a window as tall as the page, and now and then it never answers.
 */
async function meetings(page: Page, within?: string): Promise<string[]> {
  const where = await page.evaluate((selector) => {
    const bar = document.querySelector('.masthead')?.getBoundingClientRect().bottom ?? 0
    const box = selector ? document.querySelector(selector)?.getBoundingClientRect() : undefined
    return {
      bar: Math.ceil(bar),
      top: box ? Math.floor(box.top + scrollY) : 0,
      bottom: box ? Math.ceil(box.bottom + scrollY) : document.documentElement.scrollHeight,
      screen: innerHeight,
      width: innerWidth,
    }
  }, within)
  const lines = (await linesOfReading(page)).filter((line) => line.y >= where.top && line.y + line.h <= where.bottom && line.x < where.width && line.x + line.w > 0)
  // The pointer is parked on the menu's bar, which is not looked at. Left where it last clicked, it comes to
  // rest over whatever the page brings under it, and a button lifts when a pointer is over it. The browser
  // notices that a moment after the page has moved, which can fall between the two photographs.
  await page.mouse.move(2, 2)
  const photograph = async () => {
    // with a limit and a second try, so that a photograph that cannot be taken is reported and not waited for
    const take = () => page.screenshot({ animations: 'disabled', timeout: 15_000 })
    return pixels(await take().catch(take))
  }
  const found = new Map<string, string>()
  const looked = new Set<number>()
  // each screen starts a little above where the last one ended, so that a line cut by one is whole in the next
  const step = where.screen - where.bar - 160
  for (let to = Math.max(0, where.top - where.bar); to < where.bottom; to += step) {
    const at = await page.evaluate(async (y) => {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      return scrollY
    }, to)
    const whole = lines.map((line, i) => ({ line, i })).filter(({ line }) => line.y >= at + where.bar && line.y + line.h <= at + where.screen)
    if (whole.every(({ i }) => looked.has(i))) continue
    const a = await photograph()
    const hide = await page.addStyleTag({ content: `${LOOSE} { visibility: hidden !important }` })
    const b = await photograph()
    await hide.evaluate((el) => (el as HTMLStyleElement).remove())
    expect([b.width, b.height], 'the two photographs are the same size').toEqual([a.width, a.height])
    for (const { line, i } of whole) {
      looked.add(i)
      const x0 = Math.max(0, Math.ceil(line.x)), x1 = Math.min(a.width, Math.floor(line.x + line.w))
      const y0 = Math.max(0, Math.ceil(line.y - at)), y1 = Math.min(a.height, Math.floor(line.y + line.h - at))
      let changed = 0
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const p = (y * a.width + x) * 4
          if (apart(a.data, b.data, p) || apart(a.data, b.data, p + 1) || apart(a.data, b.data, p + 2)) changed += 1
        }
      }
      // a handful of pixels is the soft edge of something that stops short of the line
      if (changed > 5 && !found.has(line.words)) found.set(line.words, `"${line.words}" at ${Math.round(line.x)}, ${Math.round(line.y)} (${changed} px)`)
    }
  }
  // every line was in some photograph whole, or the check has looked at less than it says
  const missed = lines.filter((_, i) => !looked.has(i))
  expect(missed.map((line) => `${line.words} at ${Math.round(line.x)}, ${Math.round(line.y)}`), 'lines of reading that no photograph took in').toEqual([])
  return [...found.values()]
}

/** Every picture that has arrived is drawn before the page is photographed. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    // a picture that is kept back until it is near, and never came near, would be waited for for ever
    const arrived = [...document.images].filter((img) => img.complete && img.naturalWidth > 0)
    await Promise.all(arrived.map((img) => img.decode().catch(() => undefined)))
  })
}

for (const [name, path] of [...PAGES, ['the page for a wrong address', '/404.html']] as const) {
  test(`no loose piece of a picture shares a pixel with a line of reading on ${name}, at ${WIDTHS.length} widths`, async ({ browser }) => {
    test.setTimeout(300_000)
    // Still, so that the two photographs differ only in what was hidden between them. And a tall window, so
    // that there are fewer screens to photograph: nothing on the site is laid out by the window's height.
    const context = await browser.newContext({ viewport: { width: 320, height: TALL }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await open(page, path)
    const faults: string[] = []
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: TALL })
      await travelToTheEnd(page)
      await settle(page)
      for (const fault of await meetings(page)) faults.push(`${width} px: ${fault}`)
      if (path !== HOME) continue
      // the shop window has a sky for each flavour, and only the chosen one's is shown
      for (const flavour of ['pudina', 'classic', 'peri-peri']) {
        await page.locator(`#tab-${flavour}`).click()
        if (flavour === 'peri-peri') break
        await settle(page)
        for (const fault of await meetings(page, '#cans')) faults.push(`${width} px, ${flavour}: ${fault}`)
      }
    }
    await context.close()
    expect(faults).toEqual([])
  })
}

// ------------------------------------------------------------------------------------------- the menu

for (const [name, path] of PAGES) {
  test(`at every width from 320 to 1920 px the menu's bar on ${name} holds its own things whole, side by side`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width: 320, height: 700 })
    await open(page, path)
    const faults: string[] = []
    // one pixel at a time: the bar is tightest just above each width where it changes, and those widths move
    // whenever a word in it does
    for (let width = 320; width <= 1920; width += 1) {
      await page.setViewportSize({ width, height: 700 })
      const found = await page.evaluate(() => {
        const bar = document.querySelector('.masthead')!
        const style = getComputedStyle(bar)
        const left = bar.getBoundingClientRect().left + Number.parseFloat(style.paddingLeft)
        const right = bar.getBoundingClientRect().right - Number.parseFloat(style.paddingRight)
        const things = [...bar.children].filter((el) => getComputedStyle(el).display !== 'none' && !el.classList.contains('seam')) as HTMLElement[]
        const found: string[] = []
        if (things.length < 2) found.push('the bar has lost its menu')
        things.forEach((el, i) => {
          const box = el.getBoundingClientRect()
          if (el.scrollWidth > el.clientWidth + 1) found.push(`${el.className} is squeezed`)
          if (box.left < left - 1 || box.right > right + 1) found.push(`${el.className} is outside the bar`)
          const next = things[i + 1]?.getBoundingClientRect()
          if (next && box.right > next.left + 1) found.push(`${el.className} overlaps the next thing`)
        })
        if (document.documentElement.scrollWidth > window.innerWidth) found.push('the page scrolls sideways')
        return found
      })
      for (const fault of found) faults.push(`${width} px: ${fault}`)
    }
    expect(faults.slice(0, 20)).toEqual([])
  })
}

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
    await expect(ticket).toContainText('The list opens soon.')
    await expect(ticket.locator('input')).toHaveCount(0)
  })
})

// ------------------------------------------------------------------------------------------- without motion, without script

test.describe('with motion turned down', () => {
  test.use({ ...LAPTOP, reducedMotion: 'reduce' })
  test('the board stays on its first line and no puppet moves', async ({ page }) => {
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
  test('the board turns to its next line', async ({ page }) => {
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
      for (const flavour of ['The hot one.', 'Mint, with a cool edge', 'the way Bikaner fries it']) await expect(page.locator('#cans').getByText(flavour)).toBeVisible()
      await expect(page.locator('#sawari button')).toHaveCount(2)
      for (const button of await page.locator('#sawari button').all()) await expect(button).toBeHidden()
      // the hem's menu is the way round the site
      await expect(page.locator('.hem-nav a', { hasText: 'Founders' })).toBeVisible()
    })
  })
}

// ------------------------------------------------------------------------------------------- an address that is not there

test.describe('an address that is not there', () => {
  test.use(LAPTOP)
  test('gets a page with the menu, one plain sentence and the way home', async ({ page }) => {
    const response = await page.goto('/no-such-page/')
    expect(response?.status()).toBe(404)
    await expect(page.locator('h1')).toHaveText(/The sawari did not come this way\./)
    await expect(page.locator('.masthead .menu a')).toHaveCount(5)
    await expect(page.locator('.masthead .menu a', { hasText: 'The cans' })).toHaveAttribute('href', '/#cans')
    await page.locator('main .btn', { hasText: 'Home' }).click()
    await expect(page.locator('#hero-title')).toBeVisible()
    expect(new URL(page.url()).pathname).toBe('/')
  })
})

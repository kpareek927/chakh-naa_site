import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'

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
const LOST = '/404.html'
const PAGES = [['the homepage', HOME], ['the Founders page', FOUNDERS]] as const
const ALL_PAGES = [...PAGES, ['the page for a wrong address', LOST]] as const
const NAMES = /Koustubh|Sameer|Deepanshu/

/** The number Diksha gave on 30 December 2026, and the three messages the buttons write. */
const NUMBER = '919251211854'
const GET_IT = 'Hi Chakh-Naa! I want the bhujia that pours. My PIN code is '
const STOCK_IT = "Hi Chakh-Naa! I'd like to stock your cans. My shop is in "
const flavourMessage = (name: string) => `Hi Chakh-Naa! I'd like the ${name} can. My PIN code is `
const FLAVOURS = [['peri-peri', 'Peri Peri'], ['pudina', 'Pudina'], ['classic', 'Classic']] as const

async function open(page: Page, path: string = HOME) {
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
 * section it belongs to. The page as a whole is clipped as a safety net, so this looks inside that net: a line
 * of words that hangs off the screen is a fault even though it cannot make the page scroll. A painting, or the
 * shelf of cans, is meant to run past the edge, and is cut there by its own section.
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

/** Every link on the page that leaves for WhatsApp: where it is, where it goes, and the message it writes. */
function whatsappLinks(page: Page) {
  return page.locator('a[data-whatsapp]').evaluateAll((links) =>
    links.map((link) => {
      const a = link as HTMLAnchorElement
      const url = new URL(a.href)
      return {
        where: a.closest('.masthead') ? 'menu' : a.closest('footer') ? 'hem' : (a.closest('section')?.id ?? ''),
        origin: url.origin,
        number: url.pathname.slice(1),
        message: url.searchParams.get('text'),
        target: a.target,
        rel: a.rel,
        // what is shown: its own words and those of its parts, without the part that is only read out
        seen: [...a.childNodes]
          .map((part) => (part instanceof HTMLElement ? (part.classList.contains('sr-only') ? '' : part.innerText) : (part.textContent ?? '')))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim(),
        said: a.querySelector('.sr-only')?.textContent?.trim() ?? '',
      }
    }),
  )
}

// ------------------------------------------------------------------------------------------- every size

for (const [name, device] of EVERY) {
  test.describe(`on ${name}`, () => {
    test.use(device)
    const wide = device.viewport.width >= 900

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
        const faces = await page.evaluate(() => [...document.fonts].map((face) => `${face.family} ${face.status}`))
        expect(faces.filter((face) => face.endsWith('error'))).toEqual([])
        // three faces and no more: the handwriting face that leaned like an italic is gone
        expect(faces.filter((face) => /kalam/i.test(face))).toEqual([])
        expect(errors).toEqual([])
      })
    }

    test('the first screen shows the title, the main button and the menu, and the menu stays when the page moves', async ({ page }) => {
      await open(page)
      await expect(page.locator('#hero-title')).toBeInViewport({ ratio: 1 })
      await expect(page.locator('#top a.btn')).toBeInViewport({ ratio: 1 })
      // under 360 px the bar has room for the wordmark and the menu only
      const barButton = device.viewport.width < 360 ? '.masthead .menu-toggle' : '.masthead .cta'
      await expect(page.locator(barButton)).toBeInViewport({ ratio: 1 })
      await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }))
      await expect(page.locator('.masthead .wm')).toBeInViewport({ ratio: 1 })
      await expect(page.locator(barButton)).toBeInViewport({ ratio: 1 })
    })

    test('the cans are the largest thing on the first screen', async ({ page }) => {
      await open(page)
      const { cans, title, screen } = await page.evaluate(() => ({
        cans: [...document.querySelectorAll('#top [class*=cans] img')].map((img) => img.getBoundingClientRect().toJSON() as DOMRect),
        title: document.querySelector('#hero-title')!.getBoundingClientRect().height,
        screen: { width: innerWidth, height: innerHeight },
      }))
      expect(cans).toHaveLength(3)
      const tallest = Math.max(...cans.map((can) => can.height))
      // taller than the title, on every screen
      expect(tallest).toBeGreaterThan(title)
      if (wide) {
        // on a wide window: at least half the window's height, and every can whole on the first screen
        expect(tallest / screen.height).toBeGreaterThanOrEqual(0.5)
        for (const can of cans) {
          expect(can.top).toBeGreaterThanOrEqual(0)
          expect(can.bottom).toBeLessThanOrEqual(screen.height + 1)
        }
      } else {
        // on a phone they stand under the words: two fifths of the window's height, and already showing
        expect(tallest / screen.height).toBeGreaterThanOrEqual(0.4)
        expect(Math.min(...cans.map((can) => can.top))).toBeLessThan(screen.height)
      }
    })

    test('each of the three cans has a scene of its own, set the same way and shown as wide as the window', async ({ page }) => {
      await open(page)
      await travelToTheEnd(page)
      const scenes = await page.locator('#cans > section').evaluateAll((sections) =>
        sections.map((section) => {
          const font = (selector: string) => getComputedStyle(section.querySelector(selector)!).font
          const cans = [...section.querySelectorAll<HTMLImageElement>('.piece.real img')]
          const painting = section.querySelector<HTMLElement>('[class*=painting]')!.getBoundingClientRect()
          return {
            id: section.id,
            parts: [...section.querySelector('[class*=words]')!.children].map((part) => part.tagName),
            name: [font('h2 [lang=hi]'), font('h2 [class*=en]')],
            line: font('[class*=line]'),
            note: font('[class*=note]'),
            cans: cans.map((can) => can.alt),
            canWidths: cans.map((can) => Math.round(can.getBoundingClientRect().width)),
            buttons: section.querySelectorAll('a.btn[data-whatsapp]').length,
            painting: painting.width,
          }
        }),
      )
      expect(scenes.map((scene) => scene.id)).toEqual(['peri-peri', 'pudina', 'classic'])
      for (const scene of scenes) {
        // the same four things, in the same order, in the same faces and sizes
        expect(scene.parts, scene.id).toEqual(['H2', 'P', 'P', 'A'])
        expect(scene.name, scene.id).toEqual(scenes[0]!.name)
        expect(scene.line, scene.id).toBe(scenes[0]!.line)
        expect(scene.note, scene.id).toBe(scenes[0]!.note)
        expect(scene.buttons, scene.id).toBe(1)
        // both of its cans, named for someone who cannot see them
        expect(scene.cans, scene.id).toHaveLength(2)
        expect(scene.cans.join(' | '), scene.id).toMatch(/200 g.*100 g/)
        // and its painting from edge to edge
        expect(scene.painting, scene.id).toBeGreaterThanOrEqual(device.viewport.width - 1)
      }
      // no flavour's cans are drawn larger than another's: every can in the three scenes is within a tenth
      const widths = scenes.flatMap((scene) => scene.canWidths)
      expect(Math.min(...widths) / Math.max(...widths)).toBeGreaterThan(0.9)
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

    for (const [which, path] of ALL_PAGES) {
      test(`nothing on ${which} is set in italics, in a face that leans, or in a faked face`, async ({ page }) => {
        await open(page, path)
        const faults = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('body *')]
            .filter((el) => {
              const style = getComputedStyle(el)
              return style.fontStyle !== 'normal' || style.fontSynthesis !== 'none' || /kalam|cursive|segoe print|bradley/i.test(style.fontFamily)
            })
            .map((el) => el.tagName),
        )
        expect(faults).toEqual([])
      })
    }

    for (const [which, path] of PAGES) {
      test(`${which} has nothing an accessibility check objects to`, async ({ page }) => {
        await open(page, path)
        await travelToTheEnd(page)
        // the names that turn to bhujia have finished turning before their contrast is measured
        await page.waitForTimeout(1500)
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
      })
    }

    test('no text on the page is smaller than 16 px', async ({ page }) => {
      for (const [, path] of ALL_PAGES) {
        await open(page, path)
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
        expect(small, path).toEqual([])
      }
    })
  })
}

// ------------------------------------------------------------------------- what Diksha asked for on 29 December

/** Anything that tells a visitor the cans cannot be bought yet. */
const NOT_YET = /\bnot (?:on sale|out|packed|fixed|available)\b|\bnot yet\b|\bfirst lot\b|\breview copy\b|\bcoming soon\b|\bnothing to buy\b|\bon its way\b|\bwaiting list\b/i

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

  for (const [name, path] of ALL_PAGES) {
    test(`${name} nowhere says that the cans cannot be bought yet`, async ({ page }) => {
      await open(page, path)
      expect((await page.locator('body').innerText()).match(NOT_YET)).toBeNull()
    })
  }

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
    // On 26 December the homepage ran to 786 words a visitor could see, on 29 December to under 470, and on
    // 30 December to 278. The ceilings are a little above what the pages hold now, so a sentence can be mended
    // without the check failing, and a paragraph cannot come back without it.
    await open(page)
    expect((await wordsSeen(page, 'main')).length).toBeLessThanOrEqual(300)
    // no section runs past fifty words, and a scene has about twenty
    for (const id of ['top', 'the-can', 'on-everything', 'bikaner', 'shops', 'get-it']) expect((await wordsSeen(page, `#${id}`)).length, id).toBeLessThanOrEqual(50)
    for (const [id] of FLAVOURS) expect((await wordsSeen(page, `#${id}`)).length, id).toBeLessThanOrEqual(22)
    await open(page, FOUNDERS)
    expect((await wordsSeen(page, 'main')).length).toBeLessThanOrEqual(140)
  })
})

// ------------------------------------------------------------------------- what Diksha asked for on 30 December

/** The story that was taken out: the procession, its riders, its stops, and the word itself in both scripts. */
const SAWARI = /sawari|सवारी|procession|retinue|\bherald\b|\brides?\b|\briding\b|\baboard\b|last stop|sets out|\bhalts?\b/i
/** What a flavour used to say under its note, and what the main button used to say. */
const GOES_ON = /goes on|travels with/i
const ME_FIRST = /me first|पहले मैं/i

/**
 * The boxed things on a page: whatever has words in it, a ground of its own, and an outline or a shadow round
 * it. A card, a tag, a panel, a slip and a boxed tab are all of these. A button is one too, and is the only kind
 * the site keeps, so buttons are counted apart. On 29 December the homepage had 41 that were not buttons.
 */
function boxes(page: Page) {
  return page.evaluate(() => {
    const drawn = (el: Element) => {
      const style = getComputedStyle(el)
      const box = el.getBoundingClientRect()
      return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 20 && box.height > 14
    }
    const boxed = (el: HTMLElement) => {
      const style = getComputedStyle(el)
      const outlined = ['Top', 'Right', 'Bottom', 'Left'].some((side) => Number.parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 && style.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none')
      const shadowed = style.boxShadow !== 'none'
      const grounded = style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.backgroundImage !== 'none'
      // a drawing inside an SVG has no words of its own to ask for
      return (el.innerText ?? '').trim().length > 0 && grounded && (outlined || shadowed)
    }
    const all = [...document.querySelectorAll<HTMLElement>('main *, footer *, .masthead *')].filter((el) => drawn(el) && boxed(el))
    const label = (el: HTMLElement) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}: ${(el.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}`
    return { buttons: all.filter((el) => el.matches('a.btn, button.btn')).map(label), others: all.filter((el) => !el.matches('a.btn, button.btn')).map(label) }
  })
}

test.describe('what was asked for on 30 December', () => {
  test.use(LAPTOP)

  for (const [name, path] of ALL_PAGES) {
    test(`the sawari story is gone from ${name}: nothing seen, read out or written in the page mentions it`, async ({ page }) => {
      await open(page, path)
      // every word a visitor can meet, shown or only read out
      const words = await page.evaluate(() => [document.title, ...[...document.querySelectorAll('body *')].flatMap((el) => [el.getAttribute('alt'), el.getAttribute('aria-label'), el.getAttribute('title')])].filter(Boolean).join(' \n ') + ' \n ' + document.body.innerText)
      expect(words.match(SAWARI)).toBeNull()
      // and the page as it is sent: no place, link or name left over from it
      expect((await page.content()).match(/sawari|सवारी|last-stop|me-first/i)).toBeNull()
    })
  }

  test('no flavour says what it goes on, and nothing on the site says "Me first"', async ({ page }) => {
    for (const [, path] of ALL_PAGES) {
      await open(page, path)
      const words = await page.locator('body').innerText()
      expect(words.match(GOES_ON), path).toBeNull()
      expect(words.match(ME_FIRST), path).toBeNull()
    }
    await open(page)
    // what it goes on has a section of its own instead, with the order and every name on the wall
    await expect(page.locator('#on-everything h2')).toContainText('Put it on everything.')
    expect(await page.locator('#on-everything li').count()).toBeGreaterThanOrEqual(8)
  })

  test('the main button reads Get it, and every Get it and Stock it opens WhatsApp on the number with its message written', async ({ page }) => {
    await open(page)
    const links = await whatsappLinks(page)
    for (const link of links) {
      expect(link.origin, link.where).toBe('https://wa.me')
      expect(link.number, link.where).toBe(NUMBER)
      // beside the site, so the page is still there afterwards, and without handing the new tab a way back
      expect(link.target, link.where).toBe('_blank')
      expect(link.rel, link.where).toContain('noopener')
      // someone who cannot see the page is told where it goes
      expect(link.said, link.where).toBe('(opens WhatsApp)')
    }
    const by = (where: string) => links.filter((link) => link.where === where)
    // the main button, in the menu and on the first screen
    expect(by('menu').map((link) => [link.seen, link.message])).toEqual([['मँगाओ GET IT', GET_IT]])
    expect(by('top').map((link) => [link.seen, link.message])).toEqual([['मँगाओ GET IT', GET_IT]])
    // each flavour's own button names the flavour
    for (const [id, flavour] of FLAVOURS) expect(by(id).map((link) => [link.seen, link.message]), id).toEqual([['मँगाओ GET IT', flavourMessage(flavour)]])
    // a shop's button writes a shop's message
    expect(by('shops').map((link) => [link.seen, link.message])).toEqual([['दुकान में रखो STOCK IT', STOCK_IT]])
    // the last section: the button, the number written out, and the way in for a shop
    expect(by('get-it').map((link) => [link.seen, link.message])).toEqual([['मँगाओ GET IT', GET_IT], ['+91 92512 11854', GET_IT], ['दुकान में रखो STOCK IT', STOCK_IT]])
    expect(by('hem').map((link) => link.message)).toEqual([GET_IT, STOCK_IT])
    // and nothing on the page is a button that goes anywhere else to get it
    expect(links).toHaveLength(11)
  })

  test('pressing Get it opens WhatsApp in a tab of its own and leaves the site where it was', async ({ page, context }) => {
    // WhatsApp itself is not visited: whatever asks for it is answered here
    await context.route('https://wa.me/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>WhatsApp</title>' }))
    await open(page)
    const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('#top a.btn').click()])
    await tab.waitForLoadState()
    const went = new URL(tab.url())
    expect(went.origin + went.pathname).toBe(`https://wa.me/${NUMBER}`)
    expect(went.searchParams.get('text')).toBe(GET_IT)
    expect(new URL(page.url()).pathname).toBe('/')
    await expect(page.locator('#hero-title')).toBeVisible()
  })

  test('there is no form anywhere on the site, and nothing to fill in', async ({ page }) => {
    for (const [, path] of ALL_PAGES) {
      await open(page, path)
      expect(await page.locator('form, input, textarea, select, [contenteditable]').count(), path).toBe(0)
    }
  })

  for (const [size, device] of [['a phone', PHONE], ['a laptop', LAPTOP]] as const) {
    test.describe(`on ${size}`, () => {
      test.use(device)
      test('the only outlined shapes on the homepage are its buttons, and there are few of them', async ({ page }) => {
        await open(page)
        await travelToTheEnd(page)
        const found = await boxes(page)
        expect(found.others).toEqual([])
        // one in the menu (two on a phone, with the menu's own), one on the first screen, one to a flavour,
        // one for shops and one at the end
        expect(found.buttons.length).toBeLessThanOrEqual(8)
        expect(found.buttons.length).toBeGreaterThanOrEqual(7)
        // no ribbon, tag, sheet or slip is left in the page at all
        expect(await page.locator('.banner, .cloth-title, .tag, .sheet, .ticket, [role=tab], details').count()).toBe(0)
      })

      test('the other pages keep to the same rule', async ({ page }) => {
        for (const path of [FOUNDERS, LOST]) {
          await open(page, path)
          expect((await boxes(page)).others, path).toEqual([])
        }
      })
    })
  }

  for (const width of [900, 1024, 1180, 1280, 1440, 1920]) {
    test(`at the foot of a ${width} px window the wordmark and the list stand well apart`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const [, path] of PAGES) {
        await open(page, path)
        const { mark, list } = await page.evaluate(() => {
          const range = document.createRange()
          range.selectNodeContents(document.querySelector('.hem .wm.big')!)
          return { mark: range.getBoundingClientRect().toJSON() as DOMRect, list: document.querySelector('.hem-nav')!.getBoundingClientRect().toJSON() as DOMRect }
        })
        // side by side, with at least 100 px of the hem between the last letter and the list: on 29 December it was 65
        expect(list.left - mark.right, path).toBeGreaterThanOrEqual(100)
        expect(list.top, path).toBeLessThan(mark.bottom)
      }
    })
  }

  test('at the foot of a phone the list starts well under the wordmark and what is written beneath it', async ({ page }) => {
    await page.setViewportSize(PHONE.viewport)
    await open(page)
    const { read, list } = await page.evaluate(() => ({
      read: document.querySelector('.hem-read')!.getBoundingClientRect().bottom,
      list: document.querySelector('.hem-nav')!.getBoundingClientRect().top,
    }))
    expect(list - read).toBeGreaterThanOrEqual(48)
  })

  test('the names of what it goes on turn to bhujia when they come onto the screen, and stay so', async ({ page }) => {
    await open(page)
    const wall = page.locator('#on-everything ul')
    const sheet = () => wall.locator('li [lang=hi]').evaluateAll((names) => names.map((name) => getComputedStyle(name).backgroundSize.split(',')[0]!.trim()))
    // before the wall is seen every name is covered by its sheet of plain kagaz
    expect(new Set(await sheet())).toEqual(new Set(['100% 100%']))
    await expect(wall).not.toHaveAttribute('data-seen', '')
    await wall.scrollIntoViewIfNeeded()
    await expect(wall).toHaveAttribute('data-seen', '')
    // and afterwards the sheet has been drawn off every one of them
    await expect.poll(async () => [...new Set(await sheet())], { timeout: 6000 }).toEqual(['100% 0%'])
    // the letters themselves are cut from the texture of the label's moustache
    const texture = await wall.locator('li [lang=hi]').first().evaluate((name) => getComputedStyle(name).backgroundImage)
    expect(texture).toContain('textures/bhujia.webp')
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(400)
    expect([...new Set(await sheet())]).toEqual(['100% 0%'])
  })
})

// ------------------------------------------------------------------------- pictures and the reading

/**
 * The loose things of a picture: every piece of a scene, and every can that stands beside lettering. A painting
 * is a piece too. Words may stand in the corner of a painting where nothing is painted, and that is found by
 * looking at the pixels, not at the painting's box.
 */
const LOOSE = '.piece, .pic.real'
/** Widths for the check below. A piece is placed in units of the window's width and the reading in ems, so
 *  whether the two meet depends on the width, and a meeting can come and go between two of the usual sizes. */
const WIDTHS = [320, 360, 390, 430, 480, 600, 768, 899, 900, 1024, 1120, 1180, 1280, 1366, 1440, 1600, 1920]
/** The height of the window the check below looks through. */
const TALL = 1600

/** Every line of words a visitor can see, as a box on the whole page. A stamp is left out: it is printed over
 *  its picture on purpose. */
function linesOfReading(page: Page) {
  return page.evaluate(() => {
    const lines: { x: number; y: number; w: number; h: number; words: string }[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const words = node.nodeValue?.trim()
      const parent = node.parentElement
      if (!words || !parent || parent.closest('svg, script, style, noscript, .sr-only, .stamp, .skip, .masthead')) continue
      if (!parent.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) continue
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) {
        if (box.width < 2 || box.height < 2) continue
        // The box of a line is taller than its letters. What is looked at is the band the letters stand in:
        // the middle three fifths of the box.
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
 * The lines of reading that a loose piece of a picture shares pixels with. The window is taken down the page a
 * screen at a time, and each screen is photographed twice, the second time with every loose piece hidden.
 * Wherever the two differ inside a line of words, something loose was drawn over the words or under them. The
 * menu's bar is left out: it is solid, and it marks the place you are at a moment after you arrive there, which
 * would look like a difference.
 *
 * Each photograph is of the window as it stands. A photograph of the whole page at once asks the browser to
 * pretend to a window as tall as the page, and now and then it never answers.
 */
async function meetings(page: Page): Promise<string[]> {
  const where = await page.evaluate(() => ({
    bar: Math.ceil(document.querySelector('.masthead')?.getBoundingClientRect().bottom ?? 0),
    bottom: document.documentElement.scrollHeight,
    screen: innerHeight,
    width: innerWidth,
  }))
  const lines = (await linesOfReading(page)).filter((line) => line.x < where.width && line.x + line.w > 0)
  // The pointer is parked on the menu's bar, which is not looked at. Left where it last clicked, it comes to
  // rest over whatever the page brings under it, and a button lifts when a pointer is over it.
  await page.mouse.move(2, 2)
  const photograph = async () => {
    // with a limit and a second try, so that a photograph that cannot be taken is reported and not waited for
    const take = () => page.screenshot({ animations: 'disabled', timeout: 15_000 })
    return pixels(await take().catch(take))
  }
  const found = new Map<string, string>()
  const looked = new Set<number>()
  // each screen starts a little above where the last one ended, so that a line cut by one is whole in the next
  const step = where.screen - where.bar - 420
  for (let to = 0; to < where.bottom; to += step) {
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

for (const [name, path] of ALL_PAGES) {
  test(`no piece of a picture, and no can, shares a pixel with a line of reading on ${name}, at ${WIDTHS.length} widths`, async ({ browser }) => {
    test.setTimeout(420_000)
    // Still, so that the two photographs differ only in what was hidden between them. And a tall window, so
    // that there are fewer screens to photograph.
    const context = await browser.newContext({ viewport: { width: 320, height: TALL }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await open(page, path)
    const faults: string[] = []
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: TALL })
      await travelToTheEnd(page)
      await settle(page)
      for (const fault of await meetings(page)) faults.push(`${width} px: ${fault}`)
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
    for (const [label, id] of [['The cans', 'cans'], ['On everything', 'on-everything'], ['Bikaner', 'bikaner'], ['For shops', 'shops']] as const) {
      const row = page.locator('.masthead .menu a', { hasText: label })
      await row.click()
      // a section starts flush under the menu: no strip of the one before it shows above it
      await expect.poll(() => belowMenu(page, id), { timeout: 5000 }).toBeLessThan(4)
      expect(await belowMenu(page, id)).toBeGreaterThanOrEqual(-1)
      await expect(row).toHaveAttribute('data-current', '')
      await expect(page.locator('.masthead .menu a[data-current]')).toHaveCount(1)
    }
  })

  test('the wordmark goes back to the top, and See the cans goes to the first scene', async ({ page }) => {
    await open(page)
    await page.locator('#top a.link').click()
    await expect.poll(() => belowMenu(page, 'cans'), { timeout: 5000 }).toBeLessThan(4)
    await expect(page.locator('#peri-peri h2')).toBeInViewport()
    await page.locator('.masthead .wm').click()
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0)
  })

  test('Founders is a page of its own, marked in the menu, with a way back to every place on the homepage', async ({ page }) => {
    await open(page)
    await page.locator('.masthead .menu a', { hasText: 'Founders' }).click()
    await expect(page).toHaveURL(/\/founders\/$/)
    await expect(page.locator('h1')).toHaveText(/The three of us\./)
    await expect(page.locator('.masthead .menu a[aria-current=page]')).toHaveText(/Founders/)
    // its two buttons message us, the same way the homepage's do
    const out = (await whatsappLinks(page)).filter((link) => link.where !== 'menu' && link.where !== 'hem')
    expect(out.map((link) => link.message)).toEqual([GET_IT, STOCK_IT])
    await page.locator('.masthead .menu a', { hasText: 'The cans' }).click()
    await expect(page).toHaveURL(/\/#cans$/)
    await expect.poll(() => belowMenu(page, 'cans'), { timeout: 5000 }).toBeLessThan(4)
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
    // under the rows, the two things the site is for, each leaving for WhatsApp
    expect((await whatsappLinks(page)).filter((link) => link.where === '').map((link) => link.message)).toEqual([GET_IT, STOCK_IT])
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
    await expect(toggle).toBeFocused()
  })

  test('a row of the sheet closes it and goes to its place', async ({ page }) => {
    await open(page)
    await page.locator('.masthead .menu-toggle').click()
    await page.locator('#menu-sheet a.row', { hasText: 'Bikaner' }).click()
    await expect(page.locator('#menu-sheet')).toHaveCount(0)
    await expect.poll(() => belowMenu(page, 'bikaner'), { timeout: 5000 }).toBeLessThan(4)
    expect(await page.evaluate(() => document.documentElement.dataset.menu)).toBeUndefined()
  })
})

// ------------------------------------------------------------------------------------------- without motion, without script

test.describe('with motion turned down', () => {
  test.use({ ...LAPTOP, reducedMotion: 'reduce' })
  test('nothing moves by itself, and the names are made of bhujia as soon as they are seen', async ({ page }) => {
    await open(page)
    await travelToTheEnd(page)
    const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
    expect(moving).toBe(0)
    const wall = page.locator('#on-everything ul')
    await wall.scrollIntoViewIfNeeded()
    await expect(wall).toHaveAttribute('data-seen', '')
    const sheets = await wall.locator('li [lang=hi]').evaluateAll((names) => names.map((name) => getComputedStyle(name).backgroundSize.split(',')[0]!.trim()))
    expect([...new Set(sheets)]).toEqual(['100% 0%'])
  })
})

for (const [name, device] of [['a phone', PHONE], ['a laptop', LAPTOP]] as const) {
  test.describe(`with script switched off, on ${name}`, () => {
    test.use({ ...device, javaScriptEnabled: false })

    test('everything can still be read and every button still works, and nothing that needs script is offered', async ({ page }) => {
      await page.goto(HOME)
      await expect(page.locator('#hero-title')).toBeVisible()
      await expect(page.locator('.menu-toggle')).toBeHidden()
      // all three scenes are there, one under another
      for (const [id] of FLAVOURS) await expect(page.locator(`#${id} h2`)).toBeVisible()
      // the names are made of bhujia without waiting to be seen
      const sheets = await page.locator('#on-everything li [lang=hi]').evaluateAll((names) => names.map((el) => getComputedStyle(el).backgroundSize.split(',')[0]!.trim()))
      expect([...new Set(sheets)]).toEqual(['100% 0%'])
      // Get it is a plain link, so it needs no script
      await expect(page.locator('#top a.btn')).toHaveAttribute('href', new RegExp(`^https://wa\\.me/${NUMBER}\\?text=`))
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
    await expect(page.locator('h1')).toHaveText(/No bhujia here\./)
    await expect(page.locator('.masthead .menu a')).toHaveCount(5)
    await expect(page.locator('.masthead .menu a', { hasText: 'The cans' })).toHaveAttribute('href', '/#cans')
    await page.locator('main .btn', { hasText: 'Home' }).click()
    await expect(page.locator('#hero-title')).toBeVisible()
    expect(new URL(page.url()).pathname).toBe('/')
  })
})

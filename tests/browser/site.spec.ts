import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { share, site } from '../../content/site.ts'

/**
 * The browser checks for the fifth version: six pages, each opening with a pour. They run against the built
 * site in out/.
 *
 * `t` is how far the page has been scrolled, in screens: the height of the stage that stays on the screen.
 */
const phone = { deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const SMALL_PHONE = { viewport: { width: 360, height: 640 }, ...phone }
const PHONE = { viewport: { width: 390, height: 844 }, ...phone }
const TABLET = { viewport: { width: 768, height: 1024 }, ...phone }
const MID = { viewport: { width: 1024, height: 768 } }
const SMALL_LAPTOP = { viewport: { width: 1366, height: 650 } }
const LAPTOP = { viewport: { width: 1440, height: 900 } }
const BIG = { viewport: { width: 1920, height: 1080 } }
const EVERY = [
  ['a 360 px phone', SMALL_PHONE], ['a 390 px phone', PHONE], ['an upright tablet', TABLET], ['a 1024 px window', MID],
  ['a 1366 by 650 laptop', SMALL_LAPTOP], ['a 1440 by 900 laptop', LAPTOP], ['a 1920 px screen', BIG],
] as const
const BOTH = [['a phone', PHONE], ['a laptop', LAPTOP]] as const

/** The pages, in the menu's order after the homepage: what the menu calls each, its address and its title. */
const PAGES = [
  { name: 'the homepage', row: '', path: '/', h1: 'Bhujia that pours.', tab: 'Chakh-Naa: bhujia that pours' },
  { name: 'The cans', row: 'The cans', path: '/cans/', h1: 'The can lives on the table.', tab: 'The cans: Chakh-Naa' },
  { name: 'On everything', row: 'On everything', path: '/on-everything/', h1: 'Put it on everything.', tab: 'On everything: Chakh-Naa' },
  { name: 'Bikaner', row: 'Bikaner', path: '/bikaner/', h1: 'Fried in the town that fried it first.', tab: 'Bikaner: Chakh-Naa' },
  { name: 'Founders', row: 'Founders', path: '/founders/', h1: 'The three of us.', tab: 'Founders: Chakh-Naa' },
  { name: 'For shops', row: 'For shops', path: '/shops/', h1: 'For shops and distributors.', tab: 'For shops: Chakh-Naa' },
] as const
/** The pages whose pour settles into pictures. On everything is the one that works another way. */
const TAKES = PAGES.filter((p) => p.path !== '/on-everything/')
const LOST = '/404.html'

const NUMBER = '919251211854'
const GET_IT = 'Hi Chakh-Naa! I want the bhujia that pours. My PIN code is '
const STOCK_IT = "Hi Chakh-Naa! I'd like to stock your cans. My shop is in "
const flavourMessage = (name: string) => `Hi Chakh-Naa! I'd like the ${name} can. My PIN code is `
const FLAVOURS = [
  { id: 'peri-peri', hi: 'पेरी पेरी', en: 'Peri Peri', lore: 'He was asked to trim it once.', note: 'The hot one.' },
  { id: 'pudina', hi: 'पुदीना', en: 'Pudina', lore: 'He was offered a spoon once.', note: 'Mint, with a cool edge.' },
  { id: 'classic', hi: 'क्लासिक', en: 'Classic', lore: 'He was told it never rains in Bikaner.', note: 'The way Bikaner fries it.' },
] as const
const FOUNDERS = [
  ['Koustubh', 'Insists it is not a likeness.'],
  ['Sameer', 'Lay down for the portrait and stayed.'],
  ['Deepanshu', 'Brought his own umbrella.'],
] as const
const DISHES = ['पोहा', 'चाट', 'भेल', 'खिचड़ी', 'दही-चावल', 'उपमा', 'दाल-चावल', 'सैंडविच'] as const

type Watch = { errors: string[]; missing: string[]; outside: string[] }
async function open(page: Page, path: string = '/'): Promise<Watch> {
  const watch: Watch = { errors: [], missing: [], outside: [] }
  const here = new URL(test.info().project.use.baseURL ?? 'http://localhost:4173').host
  page.on('pageerror', (error) => watch.errors.push(String(error)))
  page.on('console', (message) => message.type() === 'error' && watch.errors.push(message.text()))
  page.on('response', (response) => response.status() >= 400 && watch.missing.push(`${response.status()} ${new URL(response.url()).pathname}`))
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.host !== here) watch.outside.push(url.host)
  })
  await page.goto(path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  return watch
}

/** Scrolls the page's film to `t` screens and waits for it to be drawn. */
async function filmTo(page: Page, t: number) {
  await page.evaluate(async (to) => {
    const stage = document.querySelector<HTMLElement>('[data-stage]')!
    const film = stage.parentElement!
    const top = film.getBoundingClientRect().top + window.scrollY - (Number.parseFloat(getComputedStyle(stage).top) || 0)
    window.scrollTo({ top: top + to * stage.clientHeight, behavior: 'instant' })
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null))))
  }, t)
  await page.waitForTimeout(60)
}

/** Where each of the page's pours comes to rest, in screens. */
const rests = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-act]')].map((scene) => Number(scene.dataset.restAt)))

/** How many of the pixels looked at on a canvas have anything drawn on them. */
const drawnOn = (page: Page, selector: string) =>
  page.evaluate((which) => {
    const canvas = document.querySelector<HTMLCanvasElement>(which)!
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
    let n = 0
    for (let i = 3; i < data.length; i += 4 * 53) if (data[i]) n += 1
    return n
  }, selector)

/** Everything that reaches past the window's right edge and is not cut off by the stage or section it is in. */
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

/** Every link that leaves for WhatsApp: the number it opens and the message it writes. */
function whatsappLinks(page: Page, within = 'body') {
  return page.locator(`${within} a[data-whatsapp]`).evaluateAll((links) =>
    links.map((link) => {
      const url = new URL((link as HTMLAnchorElement).href)
      return { origin: url.origin, number: url.pathname.slice(1), message: url.searchParams.get('text'), target: (link as HTMLAnchorElement).target }
    }),
  )
}

/** The words a visitor can see or have read out on the page: what is written, and what pictures are called. */
const allWords = (page: Page) =>
  page.evaluate(() =>
    [document.body.innerText, ...[...document.querySelectorAll('[aria-label], img[alt]')].map((el) => el.getAttribute('aria-label') ?? el.getAttribute('alt') ?? ''), document.title].join('\n'),
  )

// ------------------------------------------------------------------------------------------- every page, every size

for (const [size, device] of EVERY) {
  test.describe(`on ${size}`, () => {
    test.use(device)
    for (const where of PAGES) {
      test(`${where.name} fits the window: it never scrolls sideways and nothing hangs off its right edge`, async ({ page }) => {
        await open(page, where.path)
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
        expect(await spills(page)).toEqual([])
        // and at the end of its film, where the last of it is on the screen
        await filmTo(page, 50)
        await filmTo(page, (await page.evaluate(() => Number.parseFloat(getComputedStyle(document.querySelector<HTMLElement>('[data-stage]')!.parentElement!).getPropertyValue('--screens')))) - 0.2)
        expect(await spills(page)).toEqual([])
      })
    }
  })
}

for (const [size, device] of BOTH) {
  test.describe(`on ${size}`, () => {
    test.use(device)

    for (const where of PAGES) {
      test(`${where.name} opens under its own name with one title, loads everything it asks for and reports no error`, async ({ page }) => {
        const watch = await open(page, where.path)
        await expect(page).toHaveTitle(where.tab)
        await expect(page.locator('h1')).toHaveCount(1)
        await expect(page.locator('h1')).toHaveText(where.h1)
        await expect(page.locator('h1')).toBeInViewport()
        // down the whole film, so that everything it shows has been asked for
        const screens = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.querySelector<HTMLElement>('[data-stage]')!.parentElement!).getPropertyValue('--screens')))
        for (let t = 0; t <= screens + 1.5; t += 0.4) await filmTo(page, t)
        await page.waitForLoadState('networkidle')
        expect(watch.errors).toEqual([])
        expect(watch.missing).toEqual([])
        expect([...new Set(watch.outside)]).toEqual([])
        expect(await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc))).toEqual([])
        const faces = await page.evaluate(() => [...document.fonts].map((face) => face.status))
        expect(faces.filter((status) => status === 'error')).toEqual([])
      })

      test(`${where.name} has nothing an accessibility check objects to`, async ({ page }) => {
        await open(page, where.path)
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
      })
    }

    for (const where of TAKES) {
      test(`${where.name}: each pour settles, the bhujia clears, and what is shown has its words`, async ({ page }) => {
        await open(page, where.path)
        const at = await rests(page)
        expect(at.length).toBeGreaterThan(0)
        for (const [k, t] of at.entries()) {
          await filmTo(page, t)
          const state = await page.evaluate((which) => {
            const stage = document.querySelector<HTMLElement>('[data-stage]')!.getBoundingClientRect()
            const scenes = [...document.querySelectorAll<HTMLElement>('[data-act]')]
            const scene = scenes[which]!
            const words = [...scene.querySelectorAll<HTMLElement>('[data-words]')]
            return {
              resting: scenes.map((one) => 'rest' in one.dataset && !('out' in one.dataset)),
              shown: Number(getComputedStyle(scene).opacity),
              words: words.map((el) => ({
                seen: Number(getComputedStyle(el).opacity) > 0.99 && getComputedStyle(el).visibility === 'visible',
                said: el.innerText.trim().length > 0 || el.querySelector('img, svg') !== null,
                inside: el.getBoundingClientRect().left >= stage.left - 1 && el.getBoundingClientRect().right <= stage.right + 1,
              })),
              pourer: getComputedStyle(document.querySelector<HTMLElement>('[data-pourer]')!).visibility,
            }
          }, k)
          expect(state.resting, `at ${t}`).toEqual(at.map((_, i) => i === k))
          expect(state.shown).toBe(1)
          // a page that brings things forward one at a time shows one set of words at a time; the others show all
          const seen = state.words.filter((w) => w.seen)
          expect(seen.length).toBeGreaterThan(0)
          for (const w of seen) expect(w).toEqual({ seen: true, said: true, inside: true })
          expect(state.pourer).toBe('hidden')
          expect(await drawnOn(page, '[data-pour]'), `bhujia still on the screen at ${t}`).toBe(0)
        }
        // and halfway into the first pour the screen is not clear: there is something to see being poured
        await filmTo(page, (at[0] ?? 2) - 1.4)
        expect(await drawnOn(page, '[data-pour]')).toBeGreaterThan(50)
      })
    }

    test('the homepage: each flavour comes to rest with its name, one line about its figure, its can beside the name and its own button', async ({ page }) => {
      await open(page)
      const at = await rests(page)
      expect(at).toHaveLength(3)
      for (const [k, flavour] of FLAVOURS.entries()) {
        await filmTo(page, at[k]!)
        const scene = page.locator(`#${flavour.id}`)
        await expect(scene.locator('h2')).toHaveText(new RegExp(`${flavour.hi}\\s*${flavour.en}`))
        await expect(scene.locator('[data-words] p')).toHaveText([flavour.lore])
        const button = scene.locator('a[data-whatsapp]')
        await expect(button).toBeInViewport({ ratio: 1 })
        expect(await whatsappLinks(page, `#${flavour.id}`)).toEqual([{ origin: 'https://wa.me', number: NUMBER, message: flavourMessage(flavour.en), target: '_blank' }])
        // the button is the thing under the pointer where it is drawn: nothing unseen lies over it
        expect(await button.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) })).toBe(true)
        // the can stands whole on the stage, beside the name: it shares its lockup with the words and is not laid on the painting
        const lockup = await scene.evaluate((el) => {
          const stage = document.querySelector<HTMLElement>('[data-stage]')!.getBoundingClientRect()
          const can = el.querySelector<HTMLElement>('[data-own]')!
          const box = can.getBoundingClientRect()
          const name = el.querySelector('h2')!.getBoundingClientRect()
          return {
            whole: box.left >= stage.left && box.right <= stage.right && box.top >= stage.top && box.bottom <= stage.bottom + 1,
            withWords: can.parentElement === el.querySelector('[data-words]'),
            beside: box.right <= name.left + 1 || box.left >= name.right - 1,
            loaded: (can.querySelector('img')?.naturalWidth ?? 0) > 0,
            settled: getComputedStyle(can).transform === 'none' || can.style.transform === '',
          }
        })
        expect(lockup).toEqual({ whole: true, withWords: true, beside: true, loaded: true, settled: true })
      }
    })

    test('The cans: six cans stand in the row, then each flavour is brought forward alone with its name, its note, both sizes and its button', async ({ page }) => {
      await open(page, '/cans/')
      const [rest] = await rests(page)
      await filmTo(page, rest!)
      const row = await page.evaluate(() => {
        const stage = document.querySelector<HTMLElement>('[data-stage]')!.getBoundingClientRect()
        const cans = [...document.querySelectorAll<HTMLElement>('[data-row] [data-shot]')].map((el) => el.getBoundingClientRect())
        const said = document.querySelector<HTMLElement>('[data-entry="-1"]')!
        // the lettering itself: its box is as wide as it may be, and wider than what is written in it
        const lines = [...said.querySelectorAll('h2, p')].flatMap((node) => {
          const range = document.createRange()
          range.selectNodeContents(node)
          return [...range.getClientRects()]
        })
        return {
          count: cans.length,
          whole: cans.every((box) => box.left >= stage.left && box.right <= stage.right && box.bottom <= stage.bottom && box.top >= stage.top),
          loaded: [...document.querySelectorAll<HTMLImageElement>('[data-row] img')].every((img) => img.naturalWidth > 0),
          clear: cans.every((box) => lines.every((line) => box.right <= line.left || box.left >= line.right || box.top >= line.bottom || box.bottom <= line.top)),
          said: said.innerText.replace(/\s+/g, ' ').trim(),
        }
      })
      expect(row).toEqual({ count: 6, whole: true, loaded: true, clear: true, said: 'Three flavours, two sizes. 200 g and 100 g.' })

      for (const [k, flavour] of FLAVOURS.entries()) {
        // the next flavour comes forward within the screen after the last has rested: find where it rests
        let found = -1
        for (let t = rest! + 0.2; t < rest! + 6; t += 0.05) {
          await filmTo(page, t)
          if ((await page.locator('[data-scene="line-up"]').getAttribute('data-said')) === String(k)) {
            found = t + 0.2
            break
          }
        }
        expect(found, `${flavour.en} never came forward`).toBeGreaterThan(0)
        await filmTo(page, found)
        const entry = page.locator(`[data-entry="${k}"]`)
        await expect(entry).toBeVisible()
        await expect(entry.locator('h2')).toHaveText(new RegExp(`${flavour.hi}\\s*${flavour.en}`))
        await expect(entry.locator('p')).toHaveText([flavour.note, '200 g and 100 g.'])
        expect(await whatsappLinks(page, `[data-entry="${k}"]`)).toEqual([{ origin: 'https://wa.me', number: NUMBER, message: flavourMessage(flavour.en), target: '_blank' }])
        const stageNow = await page.evaluate((which) => {
          const stage = document.querySelector<HTMLElement>('[data-stage]')!.getBoundingClientRect()
          const words = document.querySelector<HTMLElement>(`[data-entry="${which}"]`)!.getBoundingClientRect()
          const pairs = [...document.querySelectorAll<HTMLElement>('[data-pair]')].map((el) => el.getBoundingClientRect())
          const over = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
          return {
            forward: pairs.map((box) => box.left >= stage.left - 1 && box.right <= stage.right + 1),
            offStage: pairs.map((box) => box.right <= stage.left || box.left >= stage.right),
            overWords: pairs.map((box) => over(box, words)),
            seen: [...document.querySelectorAll<HTMLElement>('[data-entry]')].filter((el) => Number(getComputedStyle(el).opacity) > 0.99).map((el) => el.dataset.entry),
          }
        }, k)
        // only this flavour is on the stage, no can lies over its words, and only its words are shown
        expect(stageNow.forward).toEqual(FLAVOURS.map((_, i) => i === k))
        expect(stageNow.offStage).toEqual(FLAVOURS.map((_, i) => i !== k))
        expect(stageNow.overWords).toEqual([false, false, false])
        expect(stageNow.seen).toEqual([String(k)])
      }
    })

    test('what is poured comes out of the opening in the lid, on every page, and never lies on the lid that is shut', async ({ page }) => {
      for (const where of PAGES) {
        await open(page, where.path)
        await filmTo(page, 0)
        // a can that is standing is shut
        expect(await page.locator('[data-lid] > div > svg').evaluate((el) => getComputedStyle(el).display), where.name).toBe('none')
        await filmTo(page, 0.5)
        const seen = await page.evaluate(() => {
          const can = document.querySelector<HTMLElement>('[data-pourer]')!
          const canvas = document.querySelector<HTMLCanvasElement>('[data-pour]')!
          const m = new DOMMatrix(getComputedStyle(can).transform)
          const back = m.inverse()
          const unit = 733 / can.offsetWidth
          const dpr = canvas.width / canvas.clientWidth
          const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
          let through = 0
          let astray = 0
          // each drawn pixel, as a place on the picture of the can: the lid is its top 110 px, the opening 254 to 479 across
          for (let y = 0; y < canvas.height; y += 2) {
            for (let x = 0; x < canvas.width; x += 2) {
              if (!data[(y * canvas.width + x) * 4 + 3]) continue
              const p = back.transformPoint(new DOMPoint(x / dpr, y / dpr))
              const [cx, cy] = [p.x * unit, p.y * unit]
              if (cx < 0 || cx > 733 || cy < 0) continue
              if (cx > 240 && cx < 493 && cy > 50 && cy < 100) through += 1
              if (cy > 100) astray += 1
            }
          }
          return { open: can.dataset.lid, through: through > 20, astray }
        })
        expect(seen, where.name).toEqual({ open: '1.00', through: true, astray: 0 })
      }
    })

    test('On everything: the can stands beside the list, tops each dish in turn, never lies over a word, and is put back', async ({ page }) => {
      await open(page, '/on-everything/')
      const names = page.locator('[data-dish] [data-word]')
      await expect(names).toHaveText([...DISHES])
      // before anything is poured: the can is standing, nothing is topped, and what comes after the list is not shown
      expect(await page.locator('[data-dish][data-topped]').count()).toBe(0)
      expect(await drawnOn(page, '[data-heaps]')).toBe(0)
      expect(await page.locator('[data-last]').evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(0)
      const standing = await page.evaluate(() => {
        const can = document.querySelector<HTMLElement>('[data-pourer]')!
        const box = can.getBoundingClientRect()
        const list = document.querySelector<HTMLElement>('[data-dish]')!.parentElement!.getBoundingClientRect()
        return { upright: Math.abs(new DOMMatrix(getComputedStyle(can).transform).b) < 0.01, besideList: box.right < list.left, seen: getComputedStyle(can).visibility }
      })
      expect(standing).toEqual({ upright: true, besideList: true, seen: 'visible' })

      /** The can as it is drawn, and every word of the list and every topping it could lie over. */
      const overlaps = () =>
        page.evaluate(() => {
          const stage = document.querySelector<HTMLElement>('[data-stage]')!.getBoundingClientRect()
          const can = document.querySelector<HTMLElement>('[data-pourer]')!
          if (getComputedStyle(can).visibility !== 'visible') return []
          const m = new DOMMatrix(getComputedStyle(can).transform)
          const quad = [[0, 0], [can.offsetWidth, 0], [can.offsetWidth, can.offsetHeight], [0, can.offsetHeight]].map(([x, y]) => {
            const p = m.transformPoint(new DOMPoint(x, y))
            return [stage.left + p.x, stage.top + p.y] as const
          })
          // two shapes with straight sides are apart when some side of either has the other wholly beyond it
          const apart = (a: readonly (readonly [number, number])[], b: readonly (readonly [number, number])[]) =>
            [a, b].some((shape) =>
              shape.some((p, i) => {
                const q = shape[(i + 1) % shape.length]!
                const nx = q[1] - p[1]
                const ny = p[0] - q[0]
                const side = (pts: readonly (readonly [number, number])[]) => pts.map((pt) => (pt[0] - p[0]) * nx + (pt[1] - p[1]) * ny)
                const mine = side(a === shape ? a : b)
                const theirs = side(a === shape ? b : a)
                return Math.max(...mine) <= Math.min(...theirs) || Math.max(...theirs) <= Math.min(...mine)
              }),
            )
          const found: string[] = []
          for (const dish of document.querySelectorAll<HTMLElement>('[data-dish]')) {
            const word = dish.querySelector<HTMLElement>('[data-word]')!
            const em = Number.parseFloat(getComputedStyle(word).fontSize)
            const parts: [string, DOMRect | { left: number; right: number; top: number; bottom: number }][] = [...dish.children].map((el) => [el.textContent ?? '', el.getBoundingClientRect()])
            // its topping, if it has one: on the word's top line, over its first letter
            const box = word.getBoundingClientRect()
            if ('topped' in dish.dataset) parts.push([`topping of ${word.textContent}`, { left: box.left - em * 0.1, right: box.left + em * 1.3, top: box.top - em * 0.25, bottom: box.top + em * 0.2 }])
            for (const [what, r] of parts) {
              const rect = [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]] as const
              if (!apart(quad, rect)) found.push(what)
            }
          }
          return found
        })

      const film = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.querySelector<HTMLElement>('[data-stage]')!.parentElement!).getPropertyValue('--screens')))
      let topped = 0
      const order: string[] = []
      for (let t = 0; t <= film; t += 0.07) {
        await filmTo(page, t)
        expect(await overlaps(), `the can lies over part of the list at ${t.toFixed(2)}`).toEqual([])
        const now = await page.locator('[data-dish][data-topped] [data-word]').allTextContents()
        expect(now.length, 'a topping went away').toBeGreaterThanOrEqual(topped)
        // they are topped from the top of the list down, one at a time
        expect(now).toEqual(DISHES.slice(0, now.length))
        if (now.length > topped) order.push(...now.slice(topped))
        topped = now.length
      }
      expect(order).toEqual([...DISHES])

      // at the end: every dish has bhujia on it, lying under the letters, and the can is back where it stood
      await filmTo(page, film - 0.1)
      const end = await page.evaluate(() => {
        const heaps = document.querySelector<HTMLCanvasElement>('[data-heaps]')!
        const list = document.querySelector<HTMLElement>('[data-dish]')!.parentElement!
        const k = heaps.width / heaps.getBoundingClientRect().width
        const origin = heaps.getBoundingClientRect()
        const ctx = heaps.getContext('2d')!
        const on = [...document.querySelectorAll<HTMLElement>('[data-dish] [data-word]')].map((word) => {
          const em = Number.parseFloat(getComputedStyle(word).fontSize)
          const box = word.getBoundingClientRect()
          const data = ctx.getImageData(Math.round((box.left - origin.left) * k), Math.round((box.top - origin.top - em * 0.3) * k), Math.round(em * 1.2 * k), Math.round(em * 0.45 * k)).data
          let n = 0
          for (let i = 3; i < data.length; i += 4) if (data[i]) n += 1
          return n > 40
        })
        const lettersInFront = list.parentElement === heaps.parentElement && getComputedStyle(list).position !== 'static' && Number(getComputedStyle(list).zIndex) > Number(getComputedStyle(heaps).zIndex)
        const own = document.querySelector<HTMLElement>('[data-own]')!
        return { on, lettersInFront, canBack: getComputedStyle(own).visibility, carried: getComputedStyle(document.querySelector<HTMLElement>('[data-pourer]')!).visibility }
      })
      expect(end).toEqual({ on: DISHES.map(() => true), lettersInFront: true, canBack: 'visible', carried: 'hidden' })
      expect(await drawnOn(page, '[data-pour]')).toBe(0)
      // the last thing on the list gets none, and the page's one button is under it
      const last = page.locator('[data-last]')
      expect(await last.evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1)
      await expect(last).toContainText('सीधा मुँह में')
      await expect(last).toContainText('or straight into the mouth')
      expect(await whatsappLinks(page, '[data-last]')).toEqual([{ origin: 'https://wa.me', number: NUMBER, message: GET_IT, target: '_blank' }])
    })

    test('Bikaner: the bhujia settles into the year, with two sentences and the stamp, and the year is said once', async ({ page }) => {
      await open(page, '/bikaner/')
      const [rest] = await rests(page)
      await filmTo(page, rest!)
      const year = page.locator('[data-scene="year"]')
      await expect(year.locator('h2')).toBeVisible()
      expect(await year.locator('h2 img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
      await expect(year.locator('p')).toHaveText(['Bikaner says it fried the first bhujia in 1877, and nobody has argued.', 'Ours is fried there still. Only the can is new.'])
      await expect(year).toContainText('MADE IN BIKANER')
      const overlap = await year.evaluate((el) => {
        const boxes = [...el.querySelectorAll<HTMLElement>('h2, [data-words]')].map((part) => part.getBoundingClientRect())
        return boxes.some((a, i) => boxes.some((b, j) => i < j && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top))
      })
      expect(overlap, 'the year, the sentences and the stamp each have their own ground').toBe(false)
    })

    test('Founders: three portraits at one size, each with a name and one line, and nothing more', async ({ page }) => {
      await open(page, '/founders/')
      const [rest] = await rests(page)
      await filmTo(page, rest!)
      const panels = page.locator('[data-founder]')
      await expect(panels).toHaveCount(3)
      for (const [i, [name, lore]] of FOUNDERS.entries()) {
        await expect(panels.nth(i).locator('h2')).toHaveText(name)
        await expect(panels.nth(i).locator('p')).toHaveText([lore])
      }
      const sizes = await panels.evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] }))
      expect(new Set(sizes.map((s) => s.join('x'))).size).toBe(1)
      expect(await panels.locator('img').evaluateAll((imgs) => imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0))).toBe(true)
    })

    test('For shops: ten cans are stacked beside the words, and the button under the words is Stock it', async ({ page }) => {
      await open(page, '/shops/')
      const [rest] = await rests(page)
      await filmTo(page, rest!)
      const scene = page.locator('[data-act]')
      await expect(scene.locator('[data-shot]')).toHaveCount(10)
      const button = scene.locator('a[data-whatsapp]')
      await expect(button).toContainText('Stock it')
      await expect(button).toBeInViewport({ ratio: 1 })
      expect(await whatsappLinks(page, '[data-act]')).toEqual([{ origin: 'https://wa.me', number: NUMBER, message: STOCK_IT, target: '_blank' }])
      const clear = await scene.evaluate((el) => {
        const cans = [...el.querySelectorAll<HTMLElement>('[data-shot]')].map((can) => can.getBoundingClientRect())
        const reading = [...el.querySelectorAll<HTMLElement>('p, a[data-whatsapp]')].map((part) => part.getBoundingClientRect())
        return !cans.some((a) => reading.some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top))
      })
      expect(clear, 'a can lies over the words or the button').toBe(true)
    })

    for (const where of PAGES) {
      test(`${where.name}: the keyboard reaches every button, and each one is on the screen when it is reached`, async ({ page }) => {
        await open(page, where.path)
        const inFilm = await page.locator('[data-stage] a[data-whatsapp]').count()
        const reached: { seen: boolean; onTop: boolean }[] = []
        for (let i = 0; i < 60; i += 1) {
          await page.keyboard.press('Tab')
          await page.waitForTimeout(120)
          const state = await page.evaluate(() => {
            const el = document.activeElement
            if (!(el instanceof HTMLElement) || !el.closest('[data-stage]')) return null
            const r = el.getBoundingClientRect()
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
            return { seen: r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth && Number(getComputedStyle(el.closest('[data-scene]')!).opacity) === 1, onTop: el.contains(hit) }
          })
          if (state) reached.push(state)
          if (await page.evaluate(() => document.activeElement?.closest('footer') !== null && document.activeElement?.closest('footer') !== undefined)) break
        }
        expect(reached.length).toBe(inFilm)
        for (const state of reached) expect(state).toEqual({ seen: true, onTop: true })
      })
    }
  })
}

// ------------------------------------------------------------------------------------------- what Diksha asked for

// Koustubh, 30 December 2026, of a flavour's name and sentence on a desktop: "not very legible". They were small beside
// the painting in a wide window, and lay on it in a small or zoomed one that is wider than it is tall. So: windows
// of every shape, from a phone, upright and on its side, to a desktop zoomed to twice its size.
const WINDOWS = [
  [360, 640], [390, 760], [600, 800], [768, 1024], [1024, 1366],
  [740, 360], [720, 450], [600, 500], [768, 432], [820, 700], [899, 700],
  [900, 700], [1024, 768], [1280, 600], [1366, 650], [1536, 730], [1440, 900], [1920, 1080], [2560, 1300],
] as const

/** How much of a painting that is cut out of its ground there is behind the lines of some words. */
const drawnBehind = (words: Locator, picture: string) =>
  words.evaluate(async (el, which) => {
    const img = document.querySelector<HTMLImageElement>(which)!
    await img.decode()
    const box = img.getBoundingClientRect()
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(box.width / 2)
    canvas.height = Math.round(box.height / 2)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    let behind = 0
    for (const node of el.querySelectorAll('h2 > span, h2:not(:has(span)), p')) {
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const line of range.getClientRects()) {
        // the letters, without the empty space over and under them
        const [x, y, w, h] = [(line.x - box.x) / 2, (line.y + line.height * 0.12 - box.y) / 2, line.width / 2, (line.height * 0.76) / 2].map(Math.round) as [number, number, number, number]
        const { data } = ctx.getImageData(x, y, Math.max(1, w), Math.max(1, h))
        for (let i = 3; i < data.length; i += 4) if (data[i]! > 60) behind += 1
      }
    }
    return behind
  }, picture)

test.describe('the words can be read beside the paintings', () => {
  for (const [width, height] of WINDOWS) {
    test(`at ${width} by ${height}`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width, height } })
      await open(page, '/')
      const desktop = width >= 900 && width > height
      for (const [k, rest] of (await rests(page)).entries()) {
        await filmTo(page, rest)
        const flavour = FLAVOURS[k]!
        const words = page.locator(`#${flavour.id} [data-words]`)
        const seen = await words.evaluate((el, least) => {
          const size = (node: Element) => Number.parseFloat(getComputedStyle(node).fontSize)
          const [hindi, english] = [...el.querySelectorAll('h2 > span')]
          const lines = [...el.querySelectorAll('h2 > span, p')].flatMap((node) => {
            const range = document.createRange()
            range.selectNodeContents(node)
            return [...range.getClientRects()]
          })
          const stage = document.querySelector('[data-stage]')!.getBoundingClientRect()
          // the painting of the rain goes to its edges, so its figures are given here, in hundredths: the cloud, the heap,
          // the umbrella, the man and the peacock
          const rain = el.closest('#classic')?.querySelector('[data-cam] img')?.getBoundingClientRect()
          const figures = rain
            ? [[0, 0, 100, 26], [42, 51, 55, 56], [39, 56, 58, 64], [34, 59, 51, 90], [58, 66, 80, 95]].map(([l, t, r, b]) => ({ left: rain.x + (rain.width * l!) / 100, top: rain.y + (rain.height * t!) / 100, right: rain.x + (rain.width * r!) / 100, bottom: rain.y + (rain.height * b!) / 100 }))
            : []
          const room = (line: DOMRect) => line.height * 0.12
          return {
            sizes: [size(hindi!) >= least[0]!, size(english!) >= least[1]!, size(el.querySelector('p')!) >= least[2]!],
            onStage: lines.every((line) => line.left >= stage.left && line.right <= stage.right && line.top >= stage.top - room(line) && line.bottom <= stage.bottom),
            onFigure: figures.filter((f) => lines.some((line) => line.left < f.right && line.right > f.left && line.top + room(line) < f.bottom && line.bottom - room(line) > f.top)).length,
          }
        }, desktop ? [60, 26, 28] : [42, 19, 23])
        const behind = flavour.en === 'Classic' ? 0 : await drawnBehind(words, `#${flavour.id} [data-cam] img`)
        expect({ ...seen, behind }, flavour.en).toEqual({ sizes: [true, true, true], onStage: true, onFigure: 0, behind: 0 })
      }

      // The cans: each pair stands clear of the words, and whole
      await open(page, '/cans/')
      const [first] = await rests(page)
      for (let k = 0; k < FLAVOURS.length; k += 1) {
        let t = first! + 0.2
        while (t < first! + 6 && (await page.locator('[data-scene="line-up"]').getAttribute('data-said')) !== String(k)) await filmTo(page, (t += 0.1))
        await filmTo(page, t + 0.2)
        const stands = await page.evaluate((which) => {
          const stage = document.querySelector('[data-stage]')!.getBoundingClientRect()
          const cans = [...document.querySelectorAll('[data-pair]')[which]!.querySelectorAll('[data-shot]')].map((el) => el.getBoundingClientRect())
          const words = [...document.querySelectorAll(`[data-entry="${which}"] :is(span, p, a)`)].map((el) => el.getBoundingClientRect())
          return {
            whole: cans.every((box) => box.left >= stage.left && box.right <= stage.right && box.top >= stage.top && box.bottom <= stage.bottom),
            clear: cans.every((box) => words.every((word) => box.right <= word.left || box.left >= word.right || box.top >= word.bottom || box.bottom <= word.top)),
          }
        }, k)
        expect(stands, `The cans, ${FLAVOURS[k]!.en}`).toEqual({ whole: true, clear: true })
      }

      // Founders, and the list on On everything. An upright phone's bands are cut so that the figure stands beside its name
      if (width > height) {
        await open(page, '/founders/')
        await filmTo(page, (await rests(page))[0]!)
        for (const n of [1, 2]) {
          const panel = `[data-founder="${FOUNDERS[n - 1]![0]}"]`
          expect(await drawnBehind(page.locator(panel), `${panel} img`), FOUNDERS[n - 1]![0]).toBe(0)
        }
        await open(page, '/on-everything/')
        const list = await page.evaluate(() => {
          const title = document.querySelector('h1')!.getBoundingClientRect()
          const dishes = document.querySelector('[data-stage] ol')!.getBoundingClientRect()
          const stage = document.querySelector('[data-stage]')!.getBoundingClientRect()
          return { clear: title.bottom <= dishes.top || title.right <= dishes.left, onStage: dishes.bottom <= stage.bottom }
        })
        expect(list, 'On everything').toEqual({ clear: true, onStage: true })
      }
      await page.close()
    })
  }
})

test.describe('what was asked for on 30 December', () => {
  test.use(LAPTOP)

  test('nothing on the site says what a picture shows, and no line announces the idea', async ({ page }) => {
    for (const where of [...PAGES.map((p) => p.path), LOST]) {
      await open(page, where)
      const words = await allWords(page)
      // what is written for someone who cannot see a picture may describe it; what is on the screen may not
      const written = await page.evaluate(() => {
        const copy = document.body.cloneNode(true) as HTMLElement
        copy.querySelectorAll('.sr-only, script, style').forEach((node) => node.remove())
        copy.style.cssText = 'position:absolute;left:-99999px;top:0;width:1200px'
        document.documentElement.append(copy)
        const words = copy.innerText
        copy.remove()
        return words
      })
      for (const line of [/moustache is bhujia/i, /tiger drinks bhujia/i, /rain is bhujia/i, /everything is bhujia/i, /\bOn the .{3,20} can, as\b/i, /as the man with/i]) {
        expect(words, `${where} ${line}`).not.toMatch(line)
      }
      expect(written, where).not.toMatch(/moustache|tiger|umbrella man|peacock/i)
    }
  })

  test('the founders are named on their own page and nowhere else', async ({ page }) => {
    for (const where of PAGES) {
      await open(page, where.path)
      const words = await allWords(page)
      if (where.path === '/founders/') for (const [name] of FOUNDERS) expect(words).toContain(name)
      else expect(words, where.path).not.toMatch(/Koustubh|Sameer|Deepanshu/)
    }
  })

  test('every Get it and Stock it opens WhatsApp on the number with its message written, and there is no form anywhere', async ({ page }) => {
    for (const where of PAGES) {
      await open(page, where.path)
      const links = await whatsappLinks(page)
      expect(links.length, where.path).toBeGreaterThan(2)
      for (const link of links) {
        expect(link.origin).toBe('https://wa.me')
        expect(link.number).toBe(NUMBER)
        expect(link.target).toBe('_blank')
        expect([GET_IT, STOCK_IT, ...FLAVOURS.map((f) => flavourMessage(f.en))]).toContain(link.message)
      }
      expect(await page.locator('form, input, textarea, select').count(), where.path).toBe(0)
    }
  })

  test('nothing is set in italics or in a faked face, and no text is smaller than 16 px', async ({ page }) => {
    for (const where of [...PAGES.map((p) => p.path), LOST]) {
      await open(page, where)
      const faults = await page.evaluate(() => {
        const found = new Set<string>()
        for (const el of document.querySelectorAll<HTMLElement>('body *')) {
          const style = getComputedStyle(el)
          if (style.fontStyle !== 'normal' || style.fontSynthesis !== 'none' || /kalam|cursive|segoe print|bradley/i.test(style.fontFamily)) found.add(`leans: ${el.tagName}`)
        }
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const el = node.parentElement
          if (!el || !node.textContent?.trim() || el.closest('svg, script, style, .sr-only')) continue
          const size = Number.parseFloat(getComputedStyle(el).fontSize)
          if (size < 16) found.add(`${size}px ${node.textContent.trim().slice(0, 30)}`)
        }
        return [...found]
      })
      expect(faults, where).toEqual([])
    }
  })

  test('nowhere says that the cans cannot be bought yet', async ({ page }) => {
    for (const where of PAGES) {
      await open(page, where.path)
      expect(await allWords(page), where.path).not.toMatch(/\bnot (?:on sale|out|packed|fixed|available)\b|\bnot yet\b|\bfirst lot\b|\breview copy\b|\bcoming soon\b|\bnothing to buy\b|\bwaiting list\b/i)
    }
  })

  // A browser may keep a file for ten minutes where the review copy is served. The painting of the moustache
  // was redrawn and kept its address, and she was shown the old one under the new page.
  test('every picture is asked for at an address that changes when the picture does', async ({ page }) => {
    for (const where of [...PAGES.map((p) => p.path), LOST]) {
      await open(page, where)
      const asked = await page.evaluate(() =>
        [...document.querySelectorAll('img, source')].flatMap((el) => [el.getAttribute('src'), ...(el.getAttribute('srcset') ?? '').split(',')].map((part) => (part ?? '').trim().split(/\s+/)[0] ?? '').filter((address) => address.includes('/pictures/'))),
      )
      expect(asked.length, where).toBeGreaterThan(0)
      expect(asked.filter((address) => !/\/pictures\/[a-z0-9-]+-\d+\.[0-9a-f]{8}\.(?:webp|avif)$/.test(address)), where).toEqual([])
    }
  })
})

// ------------------------------------------------------------------------------------------- the menu

test.describe('the menu on a laptop', () => {
  test.use(LAPTOP)

  test('is written out on every page, each row is a page, and the row for the page you are on is marked', async ({ page }) => {
    for (const where of PAGES) {
      await open(page, where.path)
      const rows = page.locator('.masthead .menu a')
      await expect(rows).toHaveCount(5)
      expect(await rows.evaluateAll((links) => links.map((a) => new URL((a as HTMLAnchorElement).href).pathname))).toEqual(PAGES.slice(1).map((p) => p.path))
      expect(await rows.evaluateAll((links) => links.filter((a) => a.getAttribute('aria-current') === 'page').map((a) => new URL((a as HTMLAnchorElement).href).pathname))).toEqual(where.row ? [where.path] : [])
      // the hem repeats the menu
      expect(await page.locator('.hem-nav a:not([data-whatsapp])').evaluateAll((links) => links.map((a) => new URL((a as HTMLAnchorElement).href).pathname))).toEqual(expect.arrayContaining(PAGES.slice(1).map((p) => p.path)))
    }
  })

  test('each row leads to its page, and the wordmark leads home', async ({ page }) => {
    await open(page)
    for (const where of PAGES.slice(1)) {
      await page.locator('.masthead .menu a', { hasText: where.row }).click()
      await expect(page.locator('h1')).toHaveText(where.h1)
      expect(new URL(page.url()).pathname).toBe(where.path)
    }
    await page.locator('.masthead .wm').click()
    await expect(page.locator('h1')).toHaveText('Bhujia that pours.')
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
    expect((await whatsappLinks(page, '#menu-sheet')).map((link) => link.message)).toEqual([GET_IT, STOCK_IT])
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
    await expect(toggle).toBeFocused()
  })

  test('a row of the sheet goes to its page', async ({ page }) => {
    await open(page)
    await page.locator('.masthead .menu-toggle').click()
    await page.locator('#menu-sheet a.row', { hasText: 'Bikaner' }).click()
    await expect(page.locator('h1')).toHaveText('Fried in the town that fried it first.')
    await expect(page.locator('#menu-sheet')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.dataset.menu)).toBeUndefined()
  })
})

// ------------------------------------------------------------------------------------------- without motion, without script

for (const [name, use] of [['with motion turned down', { reducedMotion: 'reduce' as const }], ['with script switched off', { javaScriptEnabled: false }]] as const) {
  for (const [size, device] of BOTH) {
    test.describe(`${name}, on ${size}`, () => {
      test.use({ ...device, ...use })

      for (const where of PAGES) {
        test(`${where.name} is a plain page: nothing is pinned, nothing moves, and all of it can be read`, async ({ page }) => {
          await page.goto(where.path, { waitUntil: 'networkidle' })
          await expect(page.locator('h1')).toHaveText(where.h1)
          const state = await page.evaluate(() => {
            const stage = document.querySelector<HTMLElement>('[data-stage]')!
            /** How much of something is left once everything that holds it has cut it: 1 for all of it. */
            const share = (el: HTMLElement) => {
              const r = el.getBoundingClientRect()
              const box = { l: r.left, t: r.top, r: r.right, b: r.bottom }
              for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
                const style = getComputedStyle(up)
                if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
                const cut = up.getBoundingClientRect()
                box.l = Math.max(box.l, cut.left)
                box.t = Math.max(box.t, cut.top)
                box.r = Math.min(box.r, cut.right)
                box.b = Math.min(box.b, cut.bottom)
              }
              return r.width * r.height > 0 ? (Math.max(0, box.r - box.l) * Math.max(0, box.b - box.t)) / (r.width * r.height) : 0
            }
            const hidden = [...stage.querySelectorAll<HTMLElement>('h1, h2, p, a, li')].filter((el) => {
              if (el.closest('.sr-only')) return false
              const style = getComputedStyle(el)
              let opacity = 1
              for (let up: HTMLElement | null = el; up && up !== stage.parentElement; up = up.parentElement) opacity *= Number(getComputedStyle(up).opacity)
              return style.visibility !== 'visible' || style.display === 'none' || opacity < 0.99 || share(el) < 0.95
            })
            // a picture may run past the edge of what holds it, but some of every picture that is drawn has to show
            const pictures = [...stage.querySelectorAll<HTMLImageElement>('img')].filter((img) => img.getClientRects().length > 0 && img.closest('[data-pourer]') === null)
            return {
              pinned: getComputedStyle(stage).position,
              film: stage.parentElement!.dataset.film ?? null,
              hidden: hidden.map((el) => `${el.tagName} ${el.textContent?.trim().slice(0, 24)}`),
              cutAway: pictures.filter((img) => share(img) < 0.1).map((img) => img.alt || img.currentSrc.split('/').pop()),
              pictures: pictures.length,
              canvases: [...stage.querySelectorAll('canvas')].filter((c) => getComputedStyle(c).display !== 'none').length,
              moving: document.getAnimations().filter((a) => a.playState === 'running').length,
            }
          })
          // "Scroll to pour" is only said where scrolling pours
          expect(state.hidden.filter((line) => !line.includes('Scroll to pour'))).toEqual([])
          expect(state.cutAway).toEqual([])
          expect(state.pictures).toBeGreaterThan(0)
          // nothing is poured on a plain page. On everything is the one page that still draws: with script on and
          // motion turned down, every dish already has its topping, under the letters
          const topped = where.path === '/on-everything/' && !('javaScriptEnabled' in use)
          expect({ pinned: state.pinned, film: state.film, canvases: state.canvases, moving: state.moving }).toEqual({ pinned: 'static', film: null, canvases: topped ? 1 : 0, moving: 0 })
          if (where.path === '/on-everything/') {
            const dishes = await page.evaluate(() => {
              const heaps = document.querySelector<HTMLCanvasElement>('[data-heaps]')!
              const shown = getComputedStyle(heaps).display !== 'none' && heaps.width > 0
              const origin = heaps.getBoundingClientRect()
              const k = shown ? heaps.width / origin.width : 1
              return [...document.querySelectorAll<HTMLElement>('[data-dish] [data-word]')].map((word) => {
                if (!shown) return false
                const em = Number.parseFloat(getComputedStyle(word).fontSize)
                const box = word.getBoundingClientRect()
                const data = heaps.getContext('2d')!.getImageData(Math.round((box.left - origin.left) * k), Math.round((box.top - origin.top - em * 0.3) * k), Math.round(em * 1.2 * k), Math.round(em * 0.45 * k)).data
                let n = 0
                for (let i = 3; i < data.length; i += 4) if (data[i]) n += 1
                return n > 40
              })
            })
            expect(dishes).toEqual(DISHES.map(() => topped))
            // and the letters stand in front of them, as in the film: a topping never hides a vowel sign
            if (topped) {
              expect(
                await page.evaluate(() => {
                  const heaps = document.querySelector<HTMLElement>('[data-heaps]')!
                  const list = document.querySelector<HTMLElement>('[data-dish]')!.parentElement!
                  return list.parentElement === heaps.parentElement && getComputedStyle(list).position !== 'static' && Number(getComputedStyle(list).zIndex) > Number(getComputedStyle(heaps).zIndex)
                }),
              ).toBe(true)
            }
          }
          // every button is a plain link, and the hem's menu is the way round the site
          expect((await whatsappLinks(page)).every((link) => link.number === NUMBER)).toBe(true)
          await expect(page.locator('.hem-nav a', { hasText: 'Founders' })).toBeVisible()
          // the pictures are there: every can and painting the page shows
          const height = await page.evaluate(() => document.documentElement.scrollHeight)
          for (let y = 0; y <= height; y += 500) {
            await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y)
            await page.waitForTimeout(40)
          }
          await page.waitForLoadState('networkidle')
          expect(await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('[data-stage] img')].filter((img) => img.getClientRects().length > 0 && img.closest('[data-pourer]') === null && img.naturalWidth === 0).map((img) => img.alt))).toEqual([])
          expect(await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('[data-stage] img')].filter((img) => img.naturalWidth > 0).length)).toBeGreaterThan(0)
        })
      }
    })
  }
}

// ------------------------------------------------------------------------------------------- an address that is not there

// ------------------------------------------------------------------------------------------- the site's own address

test.describe('what search engines and shared links are given', () => {
  for (const where of PAGES) {
    test(site.url ? `${where.name} gives its own address, its own name and the picture` : `${where.name} asks not to be listed until the site has an address`, async ({ request }) => {
      const html = await (await request.get(where.path)).text()
      const said = (name: string) => [...html.matchAll(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`, 'g'))].map((found) => found[1])
      expect(said('og:title')).toEqual([where.tab])
      expect(said('og:description')).toEqual(said('description'))
      expect(html).not.toContain('localhost')
      if (!site.url) {
        expect(said('robots')).toEqual(['noindex, nofollow'])
        expect(said('og:image')).toEqual([])
        return
      }
      const whole = new URL(where.path, site.url).href
      expect(said('robots')).toEqual([])
      expect(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]).toBe(whole)
      expect(said('og:url')).toEqual([whole])
      expect(said('og:image')).toEqual([site.url + share.file])
      expect(said('twitter:card')).toEqual(['summary_large_image'])
    })
  }

  test('the list of pages names every page once the site has an address, and nothing before', async ({ request }) => {
    const listed = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>([^<]*)<\/loc>/g)].map((found) => found[1])
    expect(listed.sort()).toEqual(site.url ? PAGES.map((where) => site.url + where.path).sort() : [])
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).not.toContain('Disallow')
    expect(robots.includes(`Sitemap: ${site.url}/sitemap.xml`)).toBe(site.url !== '')
  })

  test('the picture sent with a link is there, at the size it is said to be', async ({ page }) => {
    await page.goto('/')
    const size = await page.evaluate(async (file) => {
      const picture = new Image()
      picture.src = file
      await picture.decode()
      return { width: picture.naturalWidth, height: picture.naturalHeight }
    }, share.file)
    expect(size).toEqual({ width: share.width, height: share.height })
  })
})

test.describe('an address that is not there', () => {
  test.use(LAPTOP)
  test('gets a page with the menu, one plain sentence and the way home', async ({ page }) => {
    const response = await page.goto('/no-such-page/')
    expect(response?.status()).toBe(404)
    await expect(page.locator('h1')).toHaveText(/No bhujia here\./)
    await expect(page.locator('.masthead .menu a')).toHaveCount(5)
    await expect(page.locator('.masthead .menu a', { hasText: 'The cans' })).toHaveAttribute('href', '/cans/')
    await page.locator('main .btn', { hasText: 'Home' }).click()
    await expect(page.locator('h1')).toHaveText('Bhujia that pours.')
    expect(new URL(page.url()).pathname).toBe('/')
  })
})

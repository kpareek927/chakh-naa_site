/**
 * On everything: the one page that does not open with a take. Its stage stays on the screen with a can standing
 * on it, and scrolling picks the can up and walks it down the list of dishes. It stops beside each one and
 * shakes a little out on it, and the bhujia stays where it landed: a topping on the top line of the word, over
 * its first letter. Then the can is put back where it stood, and the last thing on the list is shown, which
 * nothing is poured on.
 *
 * The can is held nearly level and to one side of the list, and what it shakes out comes down in an arc. It
 * stands far enough off that no part of it lies over a word or a topping.
 *
 * What the page's markup must hold, inside the element given to startSprinkle:
 *   [data-stage]   the frame that stays on the screen
 *   [data-dish]    one for each dish, in order, holding
 *     [data-word]  the word the bhujia lands on
 *   [data-last]    what is shown when the can has been down the whole list
 *   [data-own]     the can where it stands before and after
 *   [data-heaps]   a canvas under the words, for the toppings: the letters stand in front of them, so that a
 *                  vowel sign above a word's top line is never hidden
 *   [data-pour], [data-pourer]   as for a take
 *
 * The page's stylesheet says which side of the list the can is on (--side: -1 the left, 1 the right), how far
 * along a word its topping sits (--at, in ems from the word's start), how far down a word's box its top line is
 * (--head, in ems) and how long the can is (the height of [data-pourer]).
 */
import { mouthOf, openLid, type Pose } from './lid'
import { createPour } from './pour'
import { dishAt } from './sprinkle-time'
import { CAN, placed, strandFor } from './take'
import { clamp01, lerp, smooth } from './timeline'

/** In screens: the can comes in, spends this long on each dish, goes, and the page rests. */
export const SPRINKLE = { arrive: 0.3, each: 0.42, out: 0.3, rest: 0.45 } as const
export const sprinkleScreens = (dishes: number) => SPRINKLE.arrive + dishes * SPRINKLE.each + SPRINKLE.out + SPRINKLE.rest
/** The can is held with its lid end this many degrees below level. */
const LEVEL = 14
const RAD = Math.PI / 180
const SLOPE = Math.tan(LEVEL * RAD)
/** A topping, against the size of the letters it sits on. */
const HEAP = { w: 1.55, h: 0.46 }

/**
 * For a visitor who has asked for less motion. Nothing moves and nothing stays on the screen: the list is a
 * plain list, the can stands beside it, and every dish already has its topping.
 */
function still(root: HTMLElement): () => void {
  const under = root.querySelector<HTMLCanvasElement>('[data-heaps]')
  const dishes = [...root.querySelectorAll<HTMLElement>('[data-dish]')]
  const words = dishes.map((dish) => dish.querySelector<HTMLElement>('[data-word]'))
  if (!under || !dishes.length) return () => {}
  root.dataset.still = ''
  const heaps = createPour(under)
  let frame = 0
  const draw = () => {
    frame = 0
    const origin = under.getBoundingClientRect()
    if (!heaps || !origin.width || !origin.height) return
    const css = getComputedStyle(root)
    const num = (name: string, otherwise: number) => {
      const v = Number.parseFloat(css.getPropertyValue(name))
      return Number.isFinite(v) ? v : otherwise
    }
    const head = num('--head', 0.2)
    const along = num('--at', 0.6)
    const sizes = words.map((el) => (el ? Number.parseFloat(getComputedStyle(el).fontSize) || 40 : 40))
    heaps.resize(origin.width, origin.height, Math.max(1.1, Math.min(2.2, (sizes[0] ?? 40) / 27)))
    const mounds = words.map((el, i) => {
      const em = sizes[i] ?? 40
      const r = el?.getBoundingClientRect() ?? origin
      return { x: r.left - origin.left + along * em, y: r.top - origin.top + head * em, w: em * HEAP.w, h: el ? em * HEAP.h : 0 }
    })
    heaps.sprinkle({ lip: null, onto: { x: 0, y: 0 }, slope: SLOPE, flow: 0, mounds })
    for (const dish of dishes) dish.dataset.topped = ''
  }
  const ask = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  draw()
  // the list's letters are set in a face that may arrive after the first measure
  void document.fonts.ready.then(ask)
  window.addEventListener('resize', ask)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', ask)
    delete root.dataset.still
    for (const dish of dishes) delete dish.dataset.topped
  }
}

export function startSprinkle(root: HTMLElement): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return still(root)
  const stage = root.querySelector<HTMLElement>('[data-stage]')
  const canvas = root.querySelector<HTMLCanvasElement>('[data-pour]')
  const pourer = root.querySelector<HTMLElement>('[data-pourer]')
  const dishes = [...root.querySelectorAll<HTMLElement>('[data-dish]')]
  const words = dishes.map((dish) => dish.querySelector<HTMLElement>('[data-word]'))
  const last = root.querySelector<HTMLElement>('[data-last]')
  const own = root.querySelector<HTMLElement>('[data-own]')
  if (!stage || !canvas || !pourer || !dishes.length || words.some((el) => !el)) return () => {}
  const pour = createPour(canvas)
  const under = root.querySelector<HTMLCanvasElement>('[data-heaps]')
  const heaps = under ? createPour(under) : null
  const n = dishes.length
  const from = SPRINKLE.arrive
  const length = n * SPRINKLE.each
  const back = from + length + SPRINKLE.out
  const done = back - SPRINKLE.out * 0.15

  let W = 0
  let H = 0
  let canH = 0
  /** the can where it stands */
  let stand: Pose | null = null
  let side = -1
  /** how far to the side of a topping the opening in the lid is held, and how far above the word's top line */
  let reach = 0
  /** each word: where on its top line the topping sits, and its letters' size */
  let spots: { x: number; y: number; em: number }[] = []

  const measure = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    const origin = stage.getBoundingClientRect()
    const css = getComputedStyle(root)
    const num = (name: string, otherwise: number) => {
      const v = Number.parseFloat(css.getPropertyValue(name))
      return Number.isFinite(v) ? v : otherwise
    }
    canH = pourer.offsetHeight || H * 0.4
    side = num('--side', -1) < 0 ? -1 : 1
    const head = num('--head', 0.2)
    const along = num('--at', 0.6)
    spots = words.map((el) => {
      if (!el) return { x: 0, y: 0, em: 0 }
      const r = el.getBoundingClientRect()
      const em = Number.parseFloat(getComputedStyle(el).fontSize) || 40
      return { x: r.left - origin.left + along * em, y: r.top - origin.top + head * em, em }
    })
    // a strand is fine against the letters it lands on, as well as against the can
    const em = spots[0]?.em ?? 40
    const strandThick = Math.max(1.1, Math.min(strandFor(canH * CAN), em / 27))
    // the high corner of the lid is the part of the can nearest the list: it stays clear of a topping's loose edge
    reach = (HEAP.w / 2) * em + strandThick * 4 + 8 + 0.5 * canH * CAN * Math.sin(LEVEL * RAD)
    if (own) {
      const r = own.getBoundingClientRect()
      stand = { x: r.left - origin.left, y: r.top - origin.top, turn: 0, h: r.height }
    } else stand = null
    pour?.resize(W, H, strandThick)
    heaps?.resize(W, H, strandThick)
  }

  let frame = 0
  const flag = (el: HTMLElement, key: string, on: boolean) => {
    if (on === key in el.dataset) return
    if (on) el.dataset[key] = ''
    else delete el.dataset[key]
  }
  const startOfFilm = () => ({ bar: Number.parseFloat(getComputedStyle(stage).top) || 0, top: root.getBoundingClientRect().top })
  const draw = () => {
    frame = 0
    if (!W) measure()
    const where = startOfFilm()
    const t = (where.bar - where.top) / H
    const at = dishAt((t - from) / length, n)
    const begun = t >= from
    /** where the opening in the lid is held for a dish: to the side of its topping, and a little above the word */
    const beside = (i: number) => {
      const spot = spots[i] ?? { x: W / 2, y: H / 2, em: 40 }
      return { x: spot.x + side * reach, y: spot.y - spot.em }
    }
    // the image of the can stands upright with its lid at the top: turned this far, its lid end is the low end
    const held = (at: { x: number; y: number }, lift: number): Pose => {
      const turn = -side * (90 + LEVEL - lift)
      const mouth = mouthOf({ x: 0, y: 0, turn, h: canH })
      return { x: at.x - mouth.x, y: at.y - mouth.y, turn, h: canH }
    }
    // picked up from where it stands, or put back there: it comes up off the ground as it turns
    const carried = (a: Pose, b: Pose, e: number): Pose => ({
      x: lerp(a.x, b.x, e),
      y: lerp(a.y, b.y, e) - Math.sin(Math.PI * e) * H * 0.05,
      turn: lerp(a.turn, b.turn, e),
      h: lerp(a.h, b.h, e),
    })
    let opening = beside(0)
    let pose: Pose
    if (!begun) {
      const first = held(opening, 0)
      pose = carried(stand ?? first, first, smooth(clamp01(t / from)))
    } else if (t <= from + length) {
      const here = beside(at.dish)
      const before = at.dish > 0 ? beside(at.dish - 1) : here
      const e = smooth(at.travel)
      opening = { x: lerp(before.x, here.x, e), y: lerp(before.y, here.y, e) }
      // between one dish and the next the lid end comes up, and nothing falls out
      pose = held(opening, at.dish > 0 ? Math.sin(Math.PI * e) * 10 : 0)
    } else {
      const last = held(beside(n - 1), 0)
      pose = carried(last, stand ?? last, smooth(clamp01((t - from - length) / SPRINKLE.out)))
    }
    const shown = t < back
    pourer.style.visibility = shown ? 'visible' : 'hidden'
    if (shown) {
      pourer.style.transform = placed(pose, canH)
      // the flap opens as the can is carried to the list, and shuts as it is carried back
      openLid(pourer, clamp01((t - from * 0.6) / (from * 0.4)) * (1 - clamp01((t - from - length) / (SPRINKLE.out * 0.4))))
    }
    if (own) own.style.visibility = shown ? 'hidden' : 'visible'

    const mounds = spots.map((spot, i) => {
      const share = !begun ? 0 : i < at.dish ? 1 : i === at.dish ? at.share : 0
      const dish = dishes[i]
      if (dish) flag(dish, 'topped', share >= 1)
      return { x: spot.x, y: spot.y, w: spot.em * HEAP.w, h: spot.em * HEAP.h * share ** 0.75 }
    })
    const shaking = begun && t < from + length && at.travel >= 1 && at.share < 1
    const landing = mounds[at.dish] ?? { x: W / 2, y: H / 2, w: 0, h: 0 }
    const onto = { x: landing.x, y: landing.y - landing.h * 0.7 }
    // what is in the air is drawn over everything; what has landed lies under the letters
    pour?.sprinkle({ lip: shaking ? mouthOf(pose) : null, onto, slope: SLOPE, flow: t * 9, mounds: heaps ? [] : mounds })
    heaps?.sprinkle({ lip: null, onto, slope: SLOPE, flow: 0, mounds })

    flag(root, 'begun', t > 0.004)
    flag(root, 'done', t >= done)
  }
  const ask = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const again = () => {
    W = 0
    ask()
  }

  root.dataset.film = 'on'
  measure()
  draw()
  // the list's letters are set in a face that may arrive after the first measure
  void document.fonts.ready.then(again)
  // someone who tabs to what is shown at the end is taken to the end
  const follow = (event: FocusEvent) => {
    if (!(event.target instanceof Element) || !last?.contains(event.target) || 'done' in root.dataset) return
    const where = startOfFilm()
    window.scrollTo({ top: where.top + window.scrollY - where.bar + (back + 0.1) * H, behavior: 'instant' })
  }
  root.addEventListener('focusin', follow)
  window.addEventListener('scroll', ask, { passive: true })
  window.addEventListener('resize', again)
  return () => {
    cancelAnimationFrame(frame)
    root.removeEventListener('focusin', follow)
    window.removeEventListener('scroll', ask)
    window.removeEventListener('resize', again)
    delete root.dataset.film
  }
}

/**
 * A take: what every page of the site opens with. A can pours, the heap rises until the screen is all bhujia,
 * and the bhujia settles into the bhujia that is already in the pictures of the scene that follows. What it
 * turns into is the page: a flavour's painting, a year, three founders, a stack of cans.
 *
 * Everything that moves is a function of how far the page has been scrolled, so a take runs backwards as well as
 * forwards and stops when the finger stops. A page lays its scenes out at rest in its stylesheet, and this reads
 * what it finds there and does the moving.
 *
 * What a page's markup must hold, all inside the element given to startTake:
 *   [data-stage]              the frame that stays on the screen
 *   [data-scene="top"]        what the page opens on. A can marked [data-own] in it is the one that gets picked up
 *   [data-scene="<act id>"]   one for each pour, in order: what that pour turns into
 *     [data-shot="<shape>"]   a picture in it that holds bhujia: the box of the picture, named for its outline
 *     [data-clip]             a panel round a picture, if the picture is only seen through it
 *     [data-cam]              the picture's box again, where the camera starts close and draws back (one picture)
 *     [data-own]              a can set down in the scene once it is clear
 *   [data-pour]               the canvas everything poured is drawn on
 *   [data-pourer]             the can that pours, holding one label for each flavour that pours on the page
 */
import { coverReach, type Box } from './cover'
import { createPour, type Frame, type Mass, type Point, type Shape } from './pour'
import { AT, clamp01, clock, heapShare, lerp, restAt, seg, smooth, standOff } from './timeline'

export type Act = {
  id: string
  /** which of the pourer's labels the can wears for this pour */
  label: number
  /** how the mass closes in: higher spends longer near the paint (see standOff) */
  power?: number
  /** the camera starts close on the picture and draws back as the bhujia settles */
  camera?: boolean
}
export type Now = { t: number; W: number; H: number }
export type Take = {
  acts: readonly Act[]
  shapes: Record<string, Shape>
  /** puts back anything the page itself has moved, before the stage is measured */
  reset?: () => void
  /** told the size of the stage after each measure, and how to find where a thing stands on it */
  measured?: (stage: { W: number; H: number; rel: (el: Element) => Box }) => void
  /** the page's own motion, after the take has drawn a frame */
  extra?: (now: Now) => void
  /** where in the film, in screens, a thing that has taken the focus is seen: null to leave it to the take */
  seenAt?: (target: Element) => number | null
}

/** A tipped can: the angle it pours at, and which way its body then points on the stage. */
export const TIP = -125
export const BODY = { x: Math.sin((-TIP * Math.PI) / 180), y: Math.cos((-TIP * Math.PI) / 180) }
/** The can render is 733 by 2183. The stream leaves just inside the low end of its lid. */
export const CAN = 733 / 2183
const LIP = { x: 0.12 * CAN, y: 0.026 }
/** A strand of fine bhujia against the can it pours from: about a seventieth of the can's width. */
export const strandFor = (canWidth: number) => Math.max(2.2, Math.min(5, canWidth / 70))

/** A can on the stage: where the low corner of its lid is, how far it has turned, how tall it is. */
export type Pose = { x: number; y: number; turn: number; h: number }
/** Where the stream leaves a can. */
export const lipOf = (pose: Pose): Point => {
  const a = (pose.turn * Math.PI) / 180
  const x = LIP.x * pose.h
  const y = LIP.y * pose.h
  return { x: pose.x + x * Math.cos(a) - y * Math.sin(a), y: pose.y + x * Math.sin(a) + y * Math.cos(a) }
}
/** The can whose stream leaves from `lip`. */
export const poseAt = (lip: Point, turn: number, h: number): Pose => {
  const at = lipOf({ x: 0, y: 0, turn, h })
  return { x: lip.x - at.x, y: lip.y - at.y, turn, h }
}
/** How a can is placed: the pourer is turned and scaled about the low corner of its lid. */
export const placed = (pose: Pose, drawnAt: number) =>
  `translate(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px) rotate(${pose.turn.toFixed(2)}deg) scale(${(pose.h / drawnAt).toFixed(4)})`
type Shot = { el: HTMLElement; shape: Shape; box: Box; clip: Box | null }
type Camera = { el: HTMLElement; fx: number; fy: number; from: Point; macro: number }
type Scene = {
  shots: Shot[]
  cam: Camera | null
  /** how far the poured mass must stand off to cover the stage when the settling starts */
  reach: number
  can: HTMLElement | null
  /** how far above its place the can starts, to be out of sight */
  drop: number
}

export function startTake(root: HTMLElement, take: Take): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  const stage = root.querySelector<HTMLElement>('[data-stage]')
  const canvas = root.querySelector<HTMLCanvasElement>('[data-pour]')
  const pourer = root.querySelector<HTMLElement>('[data-pourer]')
  const top = root.querySelector<HTMLElement>('[data-scene="top"]')
  const scenes = take.acts.map((act) => root.querySelector<HTMLElement>(`[data-scene="${act.id}"]`))
  if (!stage || !canvas || !pourer || !top || scenes.some((el) => !el)) return () => {}
  const pour = createPour(canvas)

  let W = 0
  let H = 0
  let sets: (Scene | null)[] = []
  let stand: Pose | null = null
  let tipped: Pose = { x: 0, y: 0, turn: TIP, h: 0 }

  /** Where the camera has a picture, from its start (0) to its rest (1). */
  const frameOf = (box: Box, cam: Camera, z: number) => {
    const scale = cam.macro ** (1 - z)
    const move = 1 - z
    const restX = box.x + cam.fx * box.w
    const restY = box.y + cam.fy * box.h
    const dx = (cam.from.x - restX) * move
    const dy = (cam.from.y - restY) * move
    const w = box.w * scale
    const h = box.h * scale
    return { scale, dx, dy, box: { x: restX + dx - cam.fx * w, y: restY + dy - cam.fy * h, w, h } }
  }

  /** The stylesheet lays every scene out at rest. This reads what it decided. */
  const measure = () => {
    take.reset?.()
    W = stage.clientWidth
    H = stage.clientHeight
    const origin = stage.getBoundingClientRect()
    const rel = (el: Element): Box => {
      const r = el.getBoundingClientRect()
      return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }
    }
    const whole: Box = { x: 0, y: 0, w: W, h: H }
    const num = (css: CSSStyleDeclaration, name: string, otherwise: number) => {
      const n = Number.parseFloat(css.getPropertyValue(name))
      return Number.isFinite(n) ? n : otherwise
    }
    const film = getComputedStyle(root)
    const own = top.querySelector<HTMLElement>('[data-own]')
    if (own) {
      const at = rel(own)
      stand = { x: at.x, y: at.y, turn: 0, h: at.h }
    } else stand = null
    tipped = { x: num(film, '--lip-x', 0.62) * W, y: num(film, '--lip-y', 0.32) * H, turn: TIP, h: num(film, '--tip-h', 1) * H }

    sets = scenes.map((scene, k) => {
      const act = take.acts[k]
      if (!scene || !act) return null
      const camEl = act.camera ? scene.querySelector<HTMLElement>('[data-cam]') : null
      if (camEl) camEl.style.transform = ''
      const can = scene.querySelector<HTMLElement>('[data-own]')
      if (can) can.style.transform = ''
      const shots: Shot[] = []
      for (const el of scene.querySelectorAll<HTMLElement>('[data-shot]')) {
        const shape = take.shapes[el.dataset.shot ?? '']
        if (!shape) continue
        const panel = el.closest<HTMLElement>('[data-clip]')
        shots.push({ el, shape, box: rel(el), clip: panel ? rel(panel) : null })
      }
      const css = getComputedStyle(scene)
      const cam: Camera | null = camEl
        ? { el: camEl, fx: num(css, '--fx', 50) / 100, fy: num(css, '--fy', 50) / 100, from: { x: num(css, '--cx', 0.5) * W, y: num(css, '--cy', 0.5) * H }, macro: num(css, '--macro', 1.5) }
        : null
      if (cam) cam.el.style.transformOrigin = `${(cam.fx * 100).toFixed(3)}% ${(cam.fy * 100).toFixed(3)}%`
      // the farthest any part of the stage is from the pictures' bhujia when the settling starts
      const reach =
        coverReach(
          whole,
          shots.map((shot) => ({
            outlines: [...shot.shape.fine, ...shot.shape.lines.paths],
            box: cam ? frameOf(shot.box, cam, 0).box : shot.box,
            clip: shot.clip ?? whole,
          })),
        ) *
          1.04 +
        12
      scene.dataset.restAt = restAt(k).toFixed(3)
      return { shots, cam, reach, can, drop: can ? rel(can).y + rel(can).h + 24 : 0 }
    })
    pour?.resize(W, H, strandFor(tipped.h * CAN))
    pourer.style.height = `${tipped.h.toFixed(1)}px`
    take.measured?.({ W, H, rel })
  }

  /** The can that pours: where its low lid corner is, how far it has turned, how tall it stands. */
  const poseOf = (k: number, tau: number, leave: number): Pose => {
    const e = smooth(seg(tau, AT.arrive))
    let pose: Pose
    if (k === 0 && stand) {
      // the can on the first screen is the one that is picked up
      pose = {
        x: lerp(stand.x, tipped.x, e),
        y: lerp(stand.y, tipped.y, e) - Math.sin(Math.PI * e) * H * 0.07,
        turn: TIP * e,
        h: lerp(stand.h, tipped.h, e),
      }
    } else {
      // the others come in from the corner, already leaning
      const out = (1 - e) * H * 0.95
      pose = { x: tipped.x + BODY.x * out, y: tipped.y + BODY.y * out, turn: TIP + (1 - e) * 16, h: tipped.h }
    }
    if (leave > 0) {
      const out = leave * H * 0.95
      pose = { x: pose.x + BODY.x * out, y: pose.y + BODY.y * out, turn: pose.turn + leave * 10, h: pose.h }
    }
    return pose
  }
  let frame = 0
  const flag = (el: HTMLElement, key: string, on: boolean) => {
    if (on === key in el.dataset) return
    if (on) el.dataset[key] = ''
    else delete el.dataset[key]
  }
  const startOfFilm = () => {
    const bar = Number.parseFloat(getComputedStyle(stage).top) || 0
    return { bar, top: root.getBoundingClientRect().top }
  }
  const draw = () => {
    frame = 0
    if (!W) measure()
    const where = startOfFilm()
    const t = (where.bar - where.top) / H
    const taus = take.acts.map((_, k) => clock(t, k))
    flag(root, 'begun', t > 0.004)

    // which scene is up: one from the moment its pour has covered the screen, until the next one has
    const covered = taus.map((tau) => tau >= AT.heap[1])
    flag(top, 'out', covered[0] ?? false)
    scenes.forEach((scene, k) => {
      if (!scene) return
      const tau = taus[k] ?? -1
      flag(scene, 'in', covered[k] ?? false)
      flag(scene, 'out', covered[k + 1] ?? false)
      flag(scene, 'rest', tau >= AT.words)
      const set = sets[k]
      if (!set) return
      if (set.cam) {
        const z = smooth(seg(tau, AT.settle))
        const first = set.shots[0]
        if (z >= 1 || !first) set.cam.el.style.transform = ''
        else {
          const at = frameOf(first.box, set.cam, z)
          set.cam.el.style.transform = `translate(${at.dx.toFixed(1)}px, ${at.dy.toFixed(1)}px) scale(${at.scale.toFixed(4)})`
        }
      }
      if (set.can) {
        // out of sight until the scene is clear, then set down, leaning until it lands
        const e = 1 - (1 - seg(tau, AT.can)) ** 3
        set.can.style.visibility = tau > AT.can[0] ? 'visible' : 'hidden'
        set.can.style.transform = e >= 1 ? '' : `translateY(${(-(1 - e) * set.drop).toFixed(1)}px) rotate(${(-(1 - e) * 14).toFixed(2)}deg)`
      }
    })

    // the pour in hand: the last one that has begun and has not yet cleared
    let k = -1
    taus.forEach((tau, i) => {
      if (tau > 0 && tau < AT.clear[1]) k = i
    })
    const set = k >= 0 ? sets[k] : null
    const act = k >= 0 ? take.acts[k] : null
    const tau = k >= 0 ? (taus[k] ?? 0) : 0
    const share = heapShare(seg(tau, AT.heap))
    const mid = pour ? pour.landing(lipOf(tipped)) : W * 0.6
    // the can draws back as the heap comes up to its lip
    const gap = pour && k >= 0 ? pour.heapTop(mid, share) - lipOf(tipped).y : H
    const leave = k >= 0 ? smooth(clamp01(1 - gap / (H * 0.24))) : 0
    const pouring = k >= 0 && tau < AT.heap[1] && leave < 1
    const pose = k >= 0 ? poseOf(k, tau, leave) : poseOf(0, 0, 0)
    const shown = k < 0 ? stand !== null && (taus[0] ?? 0) <= 0 : pouring
    pourer.style.visibility = shown ? 'visible' : 'hidden'
    if (shown) {
      pourer.style.transform = placed(pose, tipped.h)
      pourer.dataset.label = String(act?.label ?? take.acts[0]?.label ?? 0)
    }

    if (pour) {
      const settle = seg(tau, AT.settle)
      const z = smooth(settle)
      const first = set?.shots[0]
      const boxNow = (shot: Shot) => (set?.cam ? frameOf(shot.box, set.cam, z).box : shot.box)
      // the tangle is poured at its own size. It draws back with the camera, or to the size of the strands the
      // picture itself is made of, so that what was poured and what is there are one bhujia when they meet
      let lay = { scale: 1, x: 0, y: 0 }
      if (set && first) {
        const at = boxNow(first)
        if (set.cam) lay = { scale: frameOf(first.box, set.cam, z).scale / set.cam.macro, x: at.x, y: at.y }
        else lay = { scale: lerp(1, first.shape.strand ? (first.shape.strand * first.box.w) / pour.strand() : 1, z), x: at.x, y: at.y }
      }
      const masses: Mass[] = []
      if (set && tau >= AT.settle[0]) {
        const free = set.shots.filter((shot) => !shot.clip).map((shot) => ({ shape: shot.shape, box: boxNow(shot) }))
        if (free.length) masses.push({ parts: free, clip: null })
        for (const shot of set.shots) if (shot.clip) masses.push({ parts: [{ shape: shot.shape, box: boxNow(shot) }], clip: shot.clip })
      }
      const f: Frame = {
        lip: pouring ? lipOf(pose) : null,
        fall: seg(tau, AT.fall),
        flow: tau * 7,
        heap: k >= 0 && tau < AT.heap[1] ? share : 0,
        mid,
        lay,
        full: k >= 0 && tau >= AT.heap[1] && tau < AT.settle[0],
        masses,
        off: set ? set.reach * standOff(settle, act?.power ?? 1.7) : 0,
      }
      pour.draw(f)
      canvas.style.opacity = k >= 0 && tau > AT.clear[0] ? (1 - seg(tau, AT.clear)).toFixed(3) : '1'
    }
    take.extra?.({ t, W, H })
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
  // someone who tabs into a scene that is not up is taken to it
  const follow = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return
    const go = (screens: number) => {
      const where = startOfFilm()
      window.scrollTo({ top: where.top + window.scrollY - where.bar + screens * H, behavior: 'instant' })
    }
    const asked = take.seenAt?.(event.target)
    if (asked !== null && asked !== undefined) return go(asked)
    const scene = event.target.closest<HTMLElement>('[data-scene]')
    if (!scene) return
    const k = scenes.indexOf(scene)
    const up = k < 0 ? !('out' in scene.dataset) : 'rest' in scene.dataset && !('out' in scene.dataset)
    if (!up) go(k < 0 ? 0 : restAt(k))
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

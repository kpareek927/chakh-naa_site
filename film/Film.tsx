'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { preload } from 'react-dom'
import { WhatsAppButton } from '@/carriers/Button'
import { cans } from '@/content/cans'
import { hero } from '@/content/home'
import { buttons, FILES } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { Pic } from '@/pictures/Piece'
import type { PieceName } from '@/pictures/register'
import { createPour, type Box, type Frame, type Point, type Pour, type Shape } from './pour'
import art from './shapes.generated.json'
import { AT, clamp01, clock, heapShare, lerp, restAt, screens, seg, smooth, standOff } from './timeline'
import s from './film.module.css'

/**
 * The homepage as one take. Scrolling pours a can. The heap rises until the screen is all bhujia, and then the
 * bhujia settles into the bhujia that was already painted in the next flavour's picture: it turns out to be a
 * man's moustache, or what a tiger is tipping into his mouth. Nothing on the page says so. The visitor finds it.
 *
 * Everything that moves is a function of how far the page has been scrolled, so the film runs backwards as well
 * as forwards and stops when the finger stops.
 *
 * With script off, or for a visitor who has asked for less motion, the same scenes stand one under another at
 * rest, each with its own can.
 */

type World = {
  id: (typeof cans)[number]['id']
  painting: PieceName
  /** the painting's own bhujia, traced by tools/make-film-art.py */
  shape: keyof typeof art.shapes
  /** the painting draws a maroon edge round its bhujia, so the poured mass keeps its edge to the end */
  rim: boolean
  /** how the mass closes in: higher spends longer near the paint (see standOff) */
  power: number
  /** how wide the painting is drawn at its closest, for the browser to choose a file by */
  sizes: string
  ground: string
}
const WORLDS: readonly World[] = [
  { id: 'peri-peri', painting: 'moustache-man', shape: 'moustache-man', rim: true, power: 1.7, sizes: '(min-width: 900px) 170vw, 190vw', ground: s.peri ?? '' },
  { id: 'pudina', painting: 'tiger', shape: 'tiger', rim: false, power: 1.7, sizes: '(min-width: 900px) 240vw, 270vw', ground: s.pudina ?? '' },
  { id: 'classic', painting: 'rain-scene', shape: 'rain-scene', rim: false, power: 3, sizes: '(min-width: 900px) 112vw, 200vw', ground: s.classic ?? '' },
]
const SCREENS = screens(WORLDS.length)

type Traced = { size: number[]; lead: number; fine: number[][]; coarse: number[][]; lines: { width: number; paths: number[][] } }
const shapeOf = (traced: Traced): Shape => ({
  fine: traced.fine.map((p) => Float32Array.from(p)),
  coarse: traced.coarse.map((p) => Float32Array.from(p)),
  lead: traced.lead / (traced.size[0] ?? 1),
  lines: { width: traced.lines.width / (traced.size[0] ?? 1), paths: traced.lines.paths.map((p) => Float32Array.from(p)) },
})
const SHAPES: Record<World['shape'], Shape> = {
  'moustache-man': shapeOf(art.shapes['moustache-man']),
  tiger: shapeOf(art.shapes.tiger),
  'rain-scene': shapeOf(art.shapes['rain-scene']),
}
/** The weave tile is the moustache's weave at the size it was painted, so this is the width that matches it. */
const PAINTED_WIDTH = art.shapes['moustache-man'].size[0] ?? 3550

/** A tipped can: the angle it pours at, and which way its body then points on the stage. */
const TIP = -125
const BODY = { x: Math.sin((-TIP * Math.PI) / 180), y: Math.cos((-TIP * Math.PI) / 180) }
/** The can render is 733 by 2183. The stream leaves just inside the low end of its lid. */
const CAN = 733 / 2183
const LIP = { x: 0.12 * CAN, y: 0.026 }

type Pose = { x: number; y: number; turn: number; h: number }
type Shot = {
  cam: HTMLElement
  /** the painting at rest on the stage */
  box: Box
  /** the point the camera holds, as shares of the painting, and where it starts on the stage */
  fx: number
  fy: number
  from: Point
  /** how many times its resting size the painting starts at */
  macro: number
  /** how far the poured mass must stand off to cover the stage when the camera starts */
  reach: number
  can: HTMLElement | null
  /** how far above its perch the can starts, to be out of sight */
  drop: number
}

export function Film() {
  const film = useRef<HTMLDivElement>(null)
  // what gets poured is asked for with the page, so the first scroll has something to pour
  preload(`${FILES}/film/weave.webp`, { as: 'image' })

  useEffect(() => {
    const root = film.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const stage = root.querySelector<HTMLElement>('[data-stage]')
    const canvas = root.querySelector<HTMLCanvasElement>('[data-pour]')
    const pourer = root.querySelector<HTMLElement>('[data-pourer]')
    const top = root.querySelector<HTMLElement>('[data-scene="top"]')
    const scenes = WORLDS.map((w) => root.querySelector<HTMLElement>(`[data-scene="${w.id}"]`))
    if (!stage || !canvas || !pourer || !top || scenes.some((el) => !el)) return

    let pour: Pour | null = null
    let dead = false
    const tile = new Image()
    tile.decoding = 'async'
    tile.src = `${FILES}/film/weave.webp`

    let W = 0
    let H = 0
    let shots: (Shot | null)[] = []
    let stand: Pose = { x: 0, y: 0, turn: 0, h: 0 }
    let tipped: Pose = { x: 0, y: 0, turn: TIP, h: 0 }
    let weaveRest = 0.45

    /** Where the camera has the painting, from the start (0) to its rest (1). */
    const frameOf = (shot: Shot, z: number) => {
      const scale = shot.macro ** (1 - z)
      const move = 1 - z
      const restX = shot.box.x + shot.fx * shot.box.w
      const restY = shot.box.y + shot.fy * shot.box.h
      const dx = (shot.from.x - restX) * move
      const dy = (shot.from.y - restY) * move
      const w = shot.box.w * scale
      const h = shot.box.h * scale
      return { scale, dx, dy, box: { x: restX + dx - shot.fx * w, y: restY + dy - shot.fy * h, w, h } }
    }

    /** The stylesheet lays every scene out at rest. This reads what it decided. */
    const measure = () => {
      W = stage.clientWidth
      H = stage.clientHeight
      const film = getComputedStyle(root)
      const num = (css: CSSStyleDeclaration, name: string, otherwise: number) => {
        const n = Number.parseFloat(css.getPropertyValue(name))
        return Number.isFinite(n) ? n : otherwise
      }
      const own = top.querySelector<HTMLElement>('[data-own]')
      if (own) stand = { x: own.offsetLeft, y: own.offsetTop, turn: 0, h: own.offsetHeight }
      tipped = { x: num(film, '--lip-x', 0.62) * W, y: num(film, '--lip-y', 0.32) * H, turn: TIP, h: num(film, '--tip-h', 1) * H }
      shots = scenes.map((scene, k) => {
        const cam = scene?.querySelector<HTMLElement>('[data-cam]')
        const world = WORLDS[k]
        if (!scene || !cam || !world) return null
        const css = getComputedStyle(scene)
        const can = scene.querySelector<HTMLElement>('[data-own]')
        const shot: Shot = {
          cam,
          box: { x: cam.offsetLeft, y: cam.offsetTop, w: cam.offsetWidth, h: cam.offsetHeight },
          fx: num(css, '--fx', 50) / 100,
          fy: num(css, '--fy', 50) / 100,
          from: { x: num(css, '--cx', 0.5) * W, y: num(css, '--cy', 0.5) * H },
          macro: num(css, '--macro', 1.5),
          reach: 0,
          can,
          drop: can ? cam.offsetTop + can.offsetTop + can.offsetHeight + 24 : 0,
        }
        cam.style.transformOrigin = `${(shot.fx * 100).toFixed(3)}% ${(shot.fy * 100).toFixed(3)}%`
        // the farthest any part of the stage is from the painted bhujia when the camera starts
        const start = frameOf(shot, 0).box
        const across = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1]
        const targets: Point[] = across.flatMap((x) => [0, 0.25, 0.5, 0.75, 1].map((y) => ({ x: x * W, y: y * H })))
        for (const target of targets) {
          let near = Infinity
          for (const pts of [...SHAPES[world.shape].fine, ...SHAPES[world.shape].lines.paths]) {
            for (let i = 0; i < pts.length; i += 2) {
              const dx = start.x + (pts[i] ?? 0) * start.w - target.x
              const dy = start.y + (pts[i + 1] ?? 0) * start.h - target.y
              const d = dx * dx + dy * dy
              if (d < near) near = d
            }
          }
          if (near > shot.reach) shot.reach = near
        }
        shot.reach = Math.sqrt(shot.reach) * 1.04 + 12
        return shot
      })
      const first = shots[0]
      if (first) weaveRest = first.box.w / PAINTED_WIDTH
      pour?.resize(W, H)
      pourer.style.height = `${tipped.h.toFixed(1)}px`
    }

    /** The can that pours: where its low lid corner is, how far it has turned, how tall it stands. */
    const poseOf = (k: number, tau: number, leave: number): Pose => {
      const e = smooth(seg(tau, AT.arrive))
      let pose: Pose
      if (k === 0) {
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
    const lipOf = (pose: Pose): Point => {
      const a = (pose.turn * Math.PI) / 180
      const x = LIP.x * pose.h
      const y = LIP.y * pose.h
      return { x: pose.x + x * Math.cos(a) - y * Math.sin(a), y: pose.y + x * Math.sin(a) + y * Math.cos(a) }
    }

    let frame = 0
    const flag = (el: HTMLElement, key: string, on: boolean) => {
      if (on === key in el.dataset) return
      if (on) el.dataset[key] = ''
      else delete el.dataset[key]
    }
    const draw = () => {
      frame = 0
      if (!W) measure()
      const bar = Number.parseFloat(getComputedStyle(stage).top) || 0
      const t = (bar - root.getBoundingClientRect().top) / H
      const taus = WORLDS.map((_, k) => clock(t, k))
      flag(root, 'begun', t > 0.004)

      // which scene is up: a world from the moment its pour has covered the screen, until the next one has
      const covered = taus.map((tau) => tau >= AT.heap[1])
      flag(top, 'out', covered[0] ?? false)
      scenes.forEach((scene, k) => {
        if (!scene) return
        const tau = taus[k] ?? -1
        flag(scene, 'in', covered[k] ?? false)
        flag(scene, 'out', covered[k + 1] ?? false)
        flag(scene, 'rest', tau >= AT.words)
        const shot = shots[k]
        if (!shot) return
        const z = smooth(seg(tau, AT.settle))
        if (z >= 1) shot.cam.style.transform = ''
        else {
          const at = frameOf(shot, z)
          shot.cam.style.transform = `translate(${at.dx.toFixed(1)}px, ${at.dy.toFixed(1)}px) scale(${at.scale.toFixed(4)})`
        }
        if (shot.can) {
          // out of sight until the painting is clear, then down onto its perch
          const e = 1 - (1 - seg(tau, AT.can)) ** 3
          shot.can.style.visibility = tau > AT.can[0] ? 'visible' : 'hidden'
          shot.can.style.transform = e >= 1 ? '' : `translateY(${(-(1 - e) * shot.drop).toFixed(1)}px)`
        }
      })

      // the pour in hand: the last world whose pour has begun and has not yet cleared
      let k = -1
      taus.forEach((tau, i) => {
        if (tau > 0 && tau < AT.clear[1]) k = i
      })
      const shot = k >= 0 ? shots[k] : null
      const world = k >= 0 ? WORLDS[k] : null
      const tau = k >= 0 ? (taus[k] ?? 0) : 0
      const share = heapShare(seg(tau, AT.heap))
      const mid = pour ? pour.landing(lipOf(tipped)) : W * 0.6
      // the can draws back as the heap comes up to its lip
      const gap = pour && k >= 0 ? pour.heapTop(mid, share) - lipOf(tipped).y : H
      const leave = k >= 0 ? smooth(clamp01(1 - gap / (H * 0.24))) : 0
      const pouring = k >= 0 && tau < AT.heap[1] && leave < 1
      const pose = k >= 0 ? poseOf(k, tau, leave) : poseOf(0, 0, 0)
      const shown = k < 0 ? (taus[0] ?? 0) <= 0 : pouring
      pourer.style.visibility = shown ? 'visible' : 'hidden'
      if (shown) {
        pourer.style.transform = `translate(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px) rotate(${pose.turn.toFixed(2)}deg) scale(${(pose.h / tipped.h).toFixed(4)})`
        pourer.dataset.label = String(Math.max(k, 0))
      }

      if (!pour) return
      const settle = seg(tau, AT.settle)
      const at = shot ? frameOf(shot, smooth(settle)) : null
      const f: Frame = {
        lip: pouring ? lipOf(pose) : null,
        fall: seg(tau, AT.fall),
        flow: tau * 7,
        heap: k >= 0 && tau < AT.heap[1] ? share : 0,
        mid,
        weave: at ? { scale: weaveRest * at.scale, x: at.box.x, y: at.box.y } : { scale: weaveRest, x: 0, y: 0 },
        full: k >= 0 && tau >= AT.heap[1] && tau < AT.settle[0],
        mass: null,
      }
      if (k >= 0 && shot && world && at && tau >= AT.settle[0]) {
        const off = shot.reach * standOff(settle, world.power)
        const edge = Math.max(2.5, Math.min(4.5, W * 0.003))
        // where the painting gives its bhujia no edge, the poured mass loses its own as it arrives: for many
        // small shapes, before they come apart from one another
        const shape = SHAPES[world.shape]
        f.mass = { shape, box: at.box, off, outline: world.rim ? edge : edge * clamp01((off - shape.lead * at.box.w) / 14) }
      }
      pour.draw(f)
      canvas.style.opacity = k >= 0 && tau > AT.clear[0] ? (1 - seg(tau, AT.clear)).toFixed(3) : '1'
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
    const begin = () => {
      if (dead) return
      pour = createPour(canvas, tile)
      pour?.resize(W, H)
      ask()
    }
    if (tile.complete && tile.naturalWidth) begin()
    else tile.addEventListener('load', begin, { once: true })
    // someone who tabs into a scene that is not up is taken to it
    const follow = (event: FocusEvent) => {
      const scene = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-scene]') : null
      if (!scene) return
      const k = scenes.indexOf(scene)
      const up = k < 0 ? !('out' in scene.dataset) : 'rest' in scene.dataset && !('out' in scene.dataset)
      if (up) return
      const bar = Number.parseFloat(getComputedStyle(stage).top) || 0
      const start = root.getBoundingClientRect().top + window.scrollY - bar
      window.scrollTo({ top: start + (k < 0 ? 0 : restAt(k)) * H, behavior: 'instant' })
    }
    root.addEventListener('focusin', follow)
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', again)
    return () => {
      dead = true
      cancelAnimationFrame(frame)
      root.removeEventListener('focusin', follow)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', again)
      tile.removeEventListener('load', begin)
      delete root.dataset.film
    }
  }, [])

  return (
    <div className={s.film} ref={film} style={{ '--screens': SCREENS } as CSSProperties}>
      <div className={s.stage} data-stage>
        <section className={`${s.scene} ${s.top}`} data-scene="top" id="top" aria-labelledby="top-title">
          <div className={s.opening}>
            <p className={s.order}>
              <span lang="hi">{hero.order.hi}</span> <span className={s.gloss}>{hero.order.en}</span>
            </p>
            <h1 id="top-title" className={s.title}>
              {hero.title}
            </h1>
            <p className={s.body}>{hero.body}</p>
            <div className={s.actions}>
              <WhatsAppButton words={buttons.getIt} message={messages.getIt} kind="ink" />
              <span className={s.hint}>Scroll to pour</span>
            </div>
          </div>
          <div className={s.ownCan} data-own>
            <Pic name="can-peri-peri-200g" sizes="(min-width: 900px) 30vw, 46vw" alt={hero.picture} priority />
          </div>
        </section>

        {WORLDS.map((world) => {
          const flavour = cans.find((c) => c.id === world.id)
          if (!flavour) return null
          return (
            <section key={world.id} className={`${s.scene} ${world.ground}`} data-scene={world.id} data-world id={world.id} aria-labelledby={`${world.id}-name`}>
              <div className={s.cam} data-cam>
                <Pic name={world.painting} sizes={world.sizes} />
                {/* its can stands on something in the painting, so it is placed in the painting's own measure */}
                <div className={s.perch} data-own>
                  <Pic name={flavour.big} sizes="(min-width: 900px) 10vw, 24vw" alt={`A can of Chakh-Naa ${flavour.name.en}`} />
                </div>
              </div>
              <p className="sr-only">{flavour.picture}</p>
              <div className={s.words}>
                <h2 id={`${world.id}-name`} className={s.name}>
                  <span lang="hi" className={s.hi}>
                    {flavour.name.hi}
                  </span>{' '}
                  <span className={s.gloss}>{flavour.name.en}</span>
                </h2>
                <p className={s.lore}>{flavour.lore}</p>
                <WhatsAppButton words={buttons.getIt} message={messages.flavour(flavour.name.en)} />
              </div>
            </section>
          )
        })}

        <canvas className={s.pour} data-pour aria-hidden="true" />
        <div className={s.pourer} data-pourer data-label="0" aria-hidden="true">
          <div className={s.tilt}>
            {WORLDS.map((world) => {
              const flavour = cans.find((c) => c.id === world.id)
              return flavour ? (
                <span key={world.id} className={s.lab}>
                  <Pic name={flavour.big} sizes="(min-width: 900px) 32vw, 50vw" priority={world.id === 'peri-peri'} />
                </span>
              ) : null
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

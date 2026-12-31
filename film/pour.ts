/**
 * Draws what is poured: the stream, the heap, and the mass that settles into a painting. One canvas over the
 * stage, drawn again on each frame from numbers alone.
 *
 * Everything poured is bhujia as it is: thin, short, separate strands (see strands.ts). The stream is strands
 * falling one by one. A heap is filled with a tile of tangled strands, and its edge is never a line: a second
 * tile of loose strands is laid over the edge and a little beyond it, so the heap ends in strands.
 */
import { tossAt } from './sprinkle-time'
import { curl, draw as strand, seeded, tile, type Curl } from './strands'

import type { Box } from './cover'

export type { Box }
export type Point = { x: number; y: number }
/** The opening bhujia comes out of (see lid.ts): its middle, and from there */
export type Mouth = Point & {
  /** to its lower end */
  low: Point
  /** the way out of the can, one long */
  out: Point
  /** how far it is to the edge of the opening on the side towards the visitor */
  deep: number
}

export type Frame = {
  /** the opening the stream leaves by, or null when nothing is pouring */
  lip: Mouth | null
  /** 0..1, how far the front of the stream has fallen */
  fall: number
  /** grows with the scroll; carries the stream down */
  flow: number
  /** 0..1 of the height that covers the screen; 0 for no heap */
  heap: number
  /** where the stream lands: the middle of the heap */
  mid: number
  /** how the tangle lies: its size against the size it is poured at, and where its corner sits */
  lay: { scale: number; x: number; y: number }
  /** the screen is all bhujia */
  full: boolean
  /**
   * the poured mass settling into pictures: each picture's own bhujia and where the picture stands. Pictures
   * that are seen through a panel of their own are listed apart, with the panel
   */
  masses: readonly Mass[]
  /** how far the mass still stands off from the pictures' bhujia */
  off: number
}
export type Mass = { parts: readonly { shape: Shape; box: Box }[]; clip: Box | null }
/** On everything: bhujia shaken out of the can onto one dish, and the toppings that have landed so far. */
export type Sprinkle = {
  /** the opening it leaves by, or null when nothing is coming out */
  lip: Mouth | null
  /** where it comes down */
  onto: Point
  /** how far down the can points for each step across */
  slope: number
  flow: number
  mounds: readonly { x: number; y: number; w: number; h: number }[]
}
/**
 * A painting's own bhujia as outlines, x, y, x, y, ... in shares of the painting. `fine` follows the paint.
 * `coarse` is used while the mass stands far off: where `lead` is 0 it is the same edges in fewer points, and
 * otherwise it is the edge of everything grown by `lead` (a share of the painting's width) and run together.
 */
export type Shape = {
  fine: readonly Float32Array[]
  coarse: readonly Float32Array[]
  lead: number
  /** thin marks, such as drops of rain, as the lines down their middles and the width they share (a share of the painting's width) */
  lines: { width: number; paths: readonly Float32Array[] }
  /** where the picture's bhujia is itself drawn as strands: how thick one is, as a share of the picture's width */
  strand?: number
}

/**
 * The falling strands. Each keeps its own place in the opening (`seat`, -1 at its high end to 1 at its low end, where
 * more comes out), its own place across the stream, its own shape and its own slow turn.
 */
type Faller = { phase: number; seat: number; side: number; k: Curl; spin: number; tone: number; speed: number }
const rand = seeded(1877)
const gauss = () => (rand() + rand() + rand() + rand() - 2) / 1.2
const FALLERS: Faller[] = Array.from({ length: 380 }, (_, i) => ({
  phase: (i + rand()) / 380,
  seat: 0.9 - 1.8 * rand() ** 1.5,
  side: gauss(),
  k: curl(rand, 1, Math.PI / 2 + gauss() * 1.1),
  spin: (rand() - 0.5) * 2.4,
  tone: 0.35 + rand() * 0.65,
  speed: 0.9 + rand() * 0.25,
}))

/** How far round a strand is: it comes out pointing the way it goes, `way`, and tumbles from there. */
const turned = (one: Faller, way: number, gone: number) => way + (one.k.turn - Math.PI / 2) * Math.min(1, 0.15 + gone * 7) + one.spin * gone * Math.PI

export function createPour(canvas: HTMLCanvasElement) {
  const maybe = canvas.getContext('2d')
  if (!maybe) return null
  const ctx: CanvasRenderingContext2D = maybe
  let W = 0
  let H = 0
  let thick = 4
  let blank = true
  /** The two tiles: a heap you cannot see through, and loose strands. Made when first needed. */
  let lays: { thick: number; scale: number; packed: CanvasPattern; loose: CanvasPattern } | null = null

  function resize(width: number, height: number, strandThickness: number) {
    // sharp enough for a thin strand, and never more than about two and a half million pixels to fill on each frame
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_400_000 / Math.max(1, width * height)))
    W = width
    H = height
    thick = Math.round(strandThickness * 4) / 4
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    blank = true
  }

  function tangle() {
    if (lays && lays.thick === thick) return lays
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    // a tile wide enough that a screen of bhujia does not show it repeating
    const size = Math.max(400, Math.min(840, Math.round(thick * 190)))
    const packed = ctx.createPattern(tile(size, scale, thick, 3.1, true, 11), 'repeat')
    const loose = ctx.createPattern(tile(size, scale, thick, 0.3, false, 23), 'repeat')
    if (!packed || !loose) return null
    lays = { thick, scale, packed, loose }
    return lays
  }

  /** The middle of the stream at a height: it leaves the opening going the way the can leans, then falls. */
  const lean = (lip: Point, y: number) => lip.x - W * 0.028 * (1 - Math.exp(-Math.max(0, y - lip.y) / (H * 0.16)))
  /** How far to either side of its own place a strand falls: hardly at all in the opening, and more as it goes. */
  const spread = (lip: Point, y: number) => thick * (1 + 10 * Math.min(1, Math.max(0, (y - lip.y) / (H * 0.7))))
  /**
   * Keeps what is drawn on the way out of the opening: a strand on its way through is cut off by the edge of the
   * opening nearest the visitor, so it is seen to come from inside and never lies on the closed part of the lid.
   */
  function throughMouth(m: Mouth) {
    const far = (W + H) * 2
    const long = Math.hypot(m.low.x, m.low.y) || 1
    const along = { x: (m.low.x / long) * far, y: (m.low.y / long) * far }
    const near = { x: m.x - m.out.x * m.deep, y: m.y - m.out.y * m.deep }
    ctx.beginPath()
    ctx.moveTo(near.x - along.x, near.y - along.y)
    ctx.lineTo(near.x + along.x, near.y + along.y)
    ctx.lineTo(near.x + along.x + m.out.x * far, near.y + along.y + m.out.y * far)
    ctx.lineTo(near.x - along.x + m.out.x * far, near.y - along.y + m.out.y * far)
    ctx.closePath()
    ctx.clip()
  }

  /** The stream: strands falling one by one, turning as they go. `few` thins it for a short pour. */
  function stream(f: { lip: Mouth | null; fall: number; flow: number }, floor: number, few = 1) {
    const lip = f.lip
    if (!lip || f.fall <= 0) return
    ctx.save()
    throughMouth(lip)
    for (let i = 0; i < FALLERS.length; i += few) {
      const one = FALLERS[i]
      if (!one) continue
      const s = (((one.phase + f.flow * one.speed) % 1) + 1) % 1
      const gone = s ** 1.12
      if (gone > f.fall) continue
      const from = lip.y + one.seat * lip.low.y
      const y = from + (floor - from) * gone
      // the stream is as wide as the opening where it leaves it, and draws together a little as it falls
      const x = lean(lip, y) + one.seat * lip.low.x * (1 - 0.5 * Math.min(1, gone * 3)) + one.side * spread(lip, y)
      strand(ctx, x, y, { len: one.k.len * thick, turn: turned(one, Math.PI / 2, s), bow: one.k.bow, snake: one.k.snake }, thick, one.tone)
    }
    ctx.restore()
  }

  /** How tall the heap must be to cover every corner of the stage. */
  function fullHeight(mid: number) {
    const far = Math.max(mid, W - mid)
    let lo = H
    let hi = H * 12
    for (let i = 0; i < 24; i += 1) {
      const h = (lo + hi) / 2
      if (h * hill(far / reach(h)) >= H * 1.08) hi = h
      else lo = h
    }
    return hi
  }
  const hill = (t: number) => Math.exp(-(t * t) * 2.2)
  const reach = (h: number) => h * 1.55 + W * 0.05
  const noise = (x: number, seed: number) => {
    const i = Math.floor(x)
    const t = x - i
    const at = (n: number) => {
      const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453
      return (v - Math.floor(v)) * 2 - 1
    }
    return at(i) + (at(i + 1) - at(i)) * (t * t * (3 - 2 * t))
  }

  /** The heap's shape: a hill under the stream, uneven along its top. `more` lifts the whole edge. */
  function hillPath(share: number, floor: number, mid: number, more: number) {
    const h = fullHeight(mid) * share
    const wide = reach(h)
    const lump = Math.min(thick * 2.2, 2 + h * 0.03)
    const path = new Path2D()
    path.moveTo(-20, floor + 40)
    const n = 120
    for (let i = 0; i <= n; i += 1) {
      const x = -20 + ((W + 40) * i) / n
      const up = h * hill((x - mid) / wide)
      const y = floor - up + noise(x / (thick * 8), 3) * lump + noise(x / (thick * 2.6), 9) * lump * 0.45
      // loose strands lie over the edge only where there is a heap to lie on
      path.lineTo(x, y - more * Math.min(1, up / (thick * 12)))
    }
    path.lineTo(W + 20, floor + 40)
    path.closePath()
    return path
  }

  /** One picture's bhujia as a path, and whether the mass is still far from it. */
  function trace(path: Path2D, part: { shape: Shape; box: Box }, off: number) {
    const lead = part.shape.lead * part.box.w
    const far = lead > 0 ? off >= lead : off > 110
    for (const pts of far ? part.shape.coarse : part.shape.fine) {
      for (let i = 0; i < pts.length; i += 2) {
        const x = part.box.x + (pts[i] ?? 0) * part.box.w
        const y = part.box.y + (pts[i + 1] ?? 0) * part.box.h
        if (i === 0) path.moveTo(x, y)
        else path.lineTo(x, y)
      }
      path.closePath()
    }
    return { lead, far }
  }

  /** The mass, standing off from the pictures' own bhujia by `off` and `more`. */
  function mass(m: Mass, off: number, more: number) {
    // standing off by a distance is drawing the outline with a line twice that wide, and filling it in
    const plain = m.parts.every((part) => part.shape.lead === 0 && part.shape.lines.paths.length === 0)
    if (plain) {
      // pictures with nothing fine in them go down as one path, so where they overlap is filled once
      const path = new Path2D()
      for (const part of m.parts) trace(path, part, off)
      const width = 2 * (off + more)
      if (width > 0.5) {
        ctx.lineWidth = width
        ctx.stroke(path)
      }
      ctx.fill(path)
      return
    }
    for (const part of m.parts) {
      const path = new Path2D()
      const { lead, far } = trace(path, part, off)
      const width = 2 * ((far ? off - lead : off) + more)
      if (width > 0.5) {
        ctx.lineWidth = width
        ctx.stroke(path)
      }
      ctx.fill(path, far && lead > 0 ? 'evenodd' : 'nonzero')
      // a thin mark is its middle line, drawn as wide as the mark and wider by the same distance
      if (!far && part.shape.lines.paths.length) {
        const marks = new Path2D()
        for (const pts of part.shape.lines.paths) {
          for (let i = 0; i < pts.length; i += 2) {
            const x = part.box.x + (pts[i] ?? 0) * part.box.w
            const y = part.box.y + (pts[i + 1] ?? 0) * part.box.h
            if (i === 0) marks.moveTo(x, y)
            else marks.lineTo(x, y)
          }
        }
        ctx.lineWidth = part.shape.lines.width * part.box.w + width
        ctx.stroke(marks)
      }
    }
  }

  function draw(f: Frame) {
    const settling = f.masses.length > 0
    const busy = f.full || settling || f.heap > 0 || (f.lip !== null && f.fall > 0)
    if (!busy) {
      if (!blank) ctx.clearRect(0, 0, W, H)
      blank = true
      return
    }
    blank = false
    const floor = H + 30
    ctx.clearRect(0, 0, W, H)
    stream(f, floor)
    if (!f.full && !settling && f.heap <= 0) return
    const lay = tangle()
    if (!lay) return
    const k = f.lay.scale / lay.scale
    const m = new DOMMatrix([k, 0, 0, k, f.lay.x, f.lay.y])
    lay.packed.setTransform(m)
    lay.loose.setTransform(m)
    if (f.full) {
      ctx.fillStyle = lay.packed
      ctx.fillRect(0, 0, W, H)
      return
    }
    // the heap or the mass twice over: packed, then loose strands across its edge and a little beyond it.
    // As the mass closes on the paint the loose strands draw in with it, so it arrives with the paint's own edge.
    const size = thick * f.lay.scale * (settling ? Math.min(1, f.off / (thick * 9)) : 1)
    const layers: [CanvasPattern, number][] = [
      [lay.packed, 0],
      [lay.loose, size * 6.5],
    ]
    for (const [pattern, more] of layers) {
      if (pattern === lay.loose && more < 1.5) continue
      ctx.fillStyle = ctx.strokeStyle = pattern
      if (!settling) {
        ctx.fill(hillPath(f.heap, floor, f.mid, more))
        continue
      }
      for (const one of f.masses) {
        // many small marks that have come apart from one another are each too small to fray
        const apart = one.parts.some((part) => part.shape.lead > 0 && f.off < part.shape.lead * part.box.w)
        if (pattern === lay.loose && apart) continue
        if (one.clip) {
          ctx.save()
          ctx.beginPath()
          ctx.rect(one.clip.x, one.clip.y, one.clip.w, one.clip.h)
          ctx.clip()
        }
        mass(one, f.off, more)
        if (one.clip) ctx.restore()
      }
    }
  }

  /** A small heap sitting on a line, such as the top of a word: uneven along its top, and frayed. */
  function moundPath(x: number, y: number, w: number, h: number, more: number) {
    const path = new Path2D()
    // no wider than the heap is tall anywhere: a foot with no height would be drawn as a hairline
    const half = w / 2 + more * 0.6
    path.moveTo(x - half, y + 1)
    const n = 28
    for (let i = 0; i <= n; i += 1) {
      const px = x - half + (2 * half * i) / n
      const u = (px - x) / half
      const up = Math.max(0, (h + more) * Math.exp(-(u * u) * 2.4) - (h + more) * 0.09)
      path.lineTo(px, y - up + noise(px / (thick * 2.6), 5) * Math.min(thick, up * 0.25))
    }
    path.lineTo(x + half, y + 1)
    path.closePath()
    return path
  }

  /** What is shaken out: strands leaving along the can and coming down on the dish in an arc. */
  function toss(f: Sprinkle, few: number) {
    const lip = f.lip
    if (!lip) return
    ctx.save()
    throughMouth(lip)
    for (let i = 0; i < FALLERS.length; i += few) {
      const one = FALLERS[i]
      if (!one) continue
      const u = (((one.phase + f.flow * one.speed) % 1) + 1) % 1
      const from = { x: lip.x + one.seat * lip.low.x, y: lip.y + one.seat * lip.low.y }
      const at = tossAt(from, f.onto, f.slope, u)
      const next = tossAt(from, f.onto, f.slope, u + 0.02)
      const along = Math.hypot(next.x - at.x, next.y - at.y) || 1
      // each from its own place in the opening, scattering as they go
      const wide = (thick * (0.8 + 4.6 * u) * one.side) / along
      strand(ctx, at.x - (next.y - at.y) * wide, at.y + (next.x - at.x) * wide, { len: one.k.len * thick, turn: turned(one, Math.atan2(next.y - at.y, next.x - at.x), u), bow: one.k.bow, snake: one.k.snake }, thick, one.tone)
    }
    ctx.restore()
  }

  /** On everything: what is being shaken out, and the toppings. */
  function sprinkle(f: Sprinkle) {
    ctx.clearRect(0, 0, W, H)
    blank = false
    toss(f, 4)
    const lay = tangle()
    if (!lay) return
    const still = new DOMMatrix()
    still.a = still.d = 1 / lay.scale
    lay.packed.setTransform(still)
    lay.loose.setTransform(still)
    for (const [pattern, more] of [[lay.packed, 0], [lay.loose, thick * 4]] as const) {
      ctx.fillStyle = pattern
      for (const one of f.mounds) {
        if (one.h < 1) continue
        ctx.fill(moundPath(one.x, one.y, one.w, one.h, Math.min(more, one.h * 0.5)))
      }
    }
  }

  return {
    resize,
    draw,
    sprinkle,
    /** how thick a strand is drawn, in px */
    strand: () => thick,
    /** where a stream that leaves this opening lands */
    landing: (lip: Point) => lean(lip, H + 30),
    /** how high the top of the heap stands, as a y on the stage */
    heapTop: (mid: number, share: number) => H + 30 - fullHeight(mid) * share,
  }
}
export type Pour = NonNullable<ReturnType<typeof createPour>>

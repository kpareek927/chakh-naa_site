/**
 * Draws what is poured: the stream, the heap, and the mass that settles into a painting. One canvas over the
 * stage, drawn again on each frame from numbers alone.
 *
 * Everything poured is one material, drawn the way the labels draw the moustache: the painted weave inside a
 * maroon outline. Each frame is two passes over the same shapes, first all of them in maroon a little larger,
 * then all of them in weave, so shapes that touch share one outline.
 */

export type Point = { x: number; y: number }
export type Box = { x: number; y: number; w: number; h: number }

export type Frame = {
  /** where the stream leaves the can, or null when nothing is pouring */
  lip: Point | null
  /** 0..1, how far the front of the stream has fallen */
  fall: number
  /** grows with the scroll; carries the stream down */
  flow: number
  /** 0..1 of the height that covers the screen; 0 for no heap */
  heap: number
  /** where the stream lands: the middle of the heap */
  mid: number
  /** the weave: css px for one px of the tile, and where its corner sits */
  weave: { scale: number; x: number; y: number }
  /** the screen is all bhujia */
  full: boolean
  /** the poured mass settling into a painting: the painting's own bhujia, where the painting is, how far off */
  mass: null | { shape: Shape; box: Box; off: number; outline: number }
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
}

const SYAHI = '#6e1820'
const TAU = Math.PI * 2

/** A small fixed random source, so the stream is the same stream on every visit. */
function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Smooth noise along a line, between -1 and 1. */
function noise(x: number, seed: number) {
  const i = Math.floor(x)
  const f = x - i
  const h = (n: number) => {
    const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453
    return (s - Math.floor(s)) * 2 - 1
  }
  return h(i) + (h(i + 1) - h(i)) * (f * f * (3 - 2 * f))
}

type Clump = { phase: number; side: number; size: number; squash: number; turn: number; speed: number; knobs?: number[] }
const rand = seeded(1877)
const CLUMPS: Clump[] = Array.from({ length: 58 }, (_, i) => ({
  phase: (i + rand() * 0.8) / 58,
  side: (rand() + rand() + rand()) / 1.5 - 1, // gathered to the middle
  size: 0.62 + rand() * 0.5,
  squash: 0.72 + rand() * 0.28,
  turn: rand() * Math.PI,
  speed: 1,
}))
const CRUMBS: Clump[] = Array.from({ length: 11 }, () => ({
  phase: rand(),
  side: (rand() < 0.5 ? -1 : 1) * (1.15 + rand() * 1.3),
  size: 0.09 + rand() * 0.08,
  squash: 0.6 + rand() * 0.3,
  turn: rand() * Math.PI,
  speed: 0.75 + rand() * 0.45,
  knobs: Array.from({ length: 7 }, () => 0.72 + rand() * 0.5),
}))

export function createPour(canvas: HTMLCanvasElement, tile: HTMLImageElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const along = ctx.createPattern(tile, 'repeat') // the weave as it lies in a heap
  const down = ctx.createPattern(tile, 'repeat') // the weave as it falls
  if (!along || !down) return null
  let W = 0
  let H = 0
  let blank = true

  function resize(width: number, height: number) {
    // sharp enough for a drawn edge, and never more than about three million pixels to fill on each frame
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3_200_000 / Math.max(1, width * height)))
    W = width
    H = height
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx!.lineJoin = 'round'
    ctx!.lineCap = 'round'
    blank = true
  }

  /** The middle of the stream at a height: it leaves the lip going the way the can leans, then falls. */
  const lean = (lip: Point, y: number) => lip.x - W * 0.028 * (1 - Math.exp(-(y - lip.y) / (H * 0.16)))
  const girth = (lip: Point, y: number) => {
    const base = Math.max(26, Math.min(64, W * 0.043))
    return base * (0.8 + 0.5 * Math.min(1, (y - lip.y) / (H * 0.5)))
  }

  /** The stream: a core that never breaks, and clumps riding down it so its edge is always moving. */
  function stream(f: Frame, pass: 0 | 1, edge: number, floor: number) {
    const lip = f.lip
    if (!lip || f.fall <= 0) return
    const c = ctx!
    const length = floor - lip.y
    const head = lip.y + length * f.fall
    const grow = pass === 0 ? edge : 0
    // the core
    c.beginPath()
    const steps = 22
    for (let i = 0; i <= steps; i += 1) {
      const y = lip.y + ((head - lip.y) * i) / steps
      const half = girth(lip, y) * 0.26 + grow
      const x = lean(lip, y) - half
      if (i === 0) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    c.arc(lean(lip, head), head, girth(lip, head) * 0.26 + grow, Math.PI, 0, true)
    for (let i = steps; i >= 0; i -= 1) {
      const y = lip.y + ((head - lip.y) * i) / steps
      c.lineTo(lean(lip, y) + girth(lip, y) * 0.26 + grow, y)
    }
    c.closePath()
    c.fill()
    // the clumps, and the loose crumbs beside them
    for (const set of [CLUMPS, CRUMBS]) {
      for (const k of set) {
        const s = (((k.phase + f.flow * k.speed) % 1) + 1) % 1
        const y = lip.y + length * s ** 1.15
        if (y > head + 4) continue
        const g = girth(lip, y)
        const x = lean(lip, y) + k.side * g * 0.3
        c.beginPath()
        if (k.knobs) {
          // a nugget: an uneven little shape with a thin edge
          const r = g * 0.5 * k.size + grow * 0.45
          k.knobs.forEach((knob, i) => {
            const a = k.turn + (i / k.knobs!.length) * TAU
            const px = x + Math.cos(a) * r * knob
            const py = y + Math.sin(a) * r * knob * k.squash
            if (i === 0) c.moveTo(px, py)
            else c.lineTo(px, py)
          })
          c.closePath()
        } else {
          const r = g * 0.5 * k.size + grow
          c.ellipse(x, y, r, Math.max(1, r * k.squash), k.turn, 0, TAU)
        }
        c.fill()
      }
    }
  }

  /** How tall the heap must be to cover every corner of the stage. */
  function fullHeight(mid: number) {
    const far = Math.max(mid, W - mid)
    let lo = H
    let hi = H * 12
    for (let i = 0; i < 24; i += 1) {
      const h = (lo + hi) / 2
      if (h * hill(far / spread(h)) >= H * 1.08) hi = h
      else lo = h
    }
    return hi
  }
  const hill = (t: number) => Math.exp(-(t * t) * 2.2)
  const spread = (h: number) => h * 1.55 + W * 0.05

  /** The heap: a hill under the stream, lumpy along its top. */
  function heap(f: Frame, pass: 0 | 1, edge: number, floor: number, mid: number) {
    if (f.heap <= 0) return
    const c = ctx!
    const h = fullHeight(mid) * f.heap
    const wide = spread(h)
    const grow = pass === 0 ? edge : 0
    const lump = Math.min(9, 2 + h * 0.03)
    c.beginPath()
    c.moveTo(-20, floor + 40)
    const n = 90
    for (let i = 0; i <= n; i += 1) {
      const x = -20 + ((W + 40) * i) / n
      const y = floor - h * hill((x - mid) / wide) + noise(x / 34, 3) * lump + noise(x / 11, 9) * lump * 0.4
      c.lineTo(x, y - grow)
    }
    c.lineTo(W + 20, floor + 40)
    c.closePath()
    c.fill()
  }

  /** The mass, standing off from the painting's own bhujia by a distance that shrinks to nothing. */
  function mass(f: Frame, pass: 0 | 1) {
    const m = f.mass
    if (!m) return
    const c = ctx!
    const lead = m.shape.lead * m.box.w
    const far = lead > 0 ? m.off >= lead : m.off > 110
    const path = new Path2D()
    for (const pts of far ? m.shape.coarse : m.shape.fine) {
      for (let i = 0; i < pts.length; i += 2) {
        const x = m.box.x + (pts[i] ?? 0) * m.box.w
        const y = m.box.y + (pts[i + 1] ?? 0) * m.box.h
        if (i === 0) path.moveTo(x, y)
        else path.lineTo(x, y)
      }
      path.closePath()
    }
    // standing off by a distance is drawing the outline with a line twice that wide, and filling it in
    const width = 2 * ((far ? m.off - lead : m.off) + (pass === 0 ? m.outline : 0))
    if (width > 0.5) {
      c.lineWidth = width
      c.stroke(path)
    }
    c.fill(path, far && lead > 0 ? 'evenodd' : 'nonzero')
    // a thin mark is its middle line, drawn as wide as the mark and wider by the same distance
    if (!far && m.shape.lines.paths.length) {
      const marks = new Path2D()
      for (const pts of m.shape.lines.paths) {
        for (let i = 0; i < pts.length; i += 2) {
          const x = m.box.x + (pts[i] ?? 0) * m.box.w
          const y = m.box.y + (pts[i + 1] ?? 0) * m.box.h
          if (i === 0) marks.moveTo(x, y)
          else marks.lineTo(x, y)
        }
      }
      c.lineWidth = m.shape.lines.width * m.box.w + width
      c.stroke(marks)
    }
  }

  function draw(f: Frame) {
    const c = ctx!
    const busy = f.full || f.mass !== null || f.heap > 0 || (f.lip !== null && f.fall > 0)
    if (!busy) {
      if (!blank) c.clearRect(0, 0, W, H)
      blank = true
      return
    }
    blank = false
    const m = new DOMMatrix([f.weave.scale, 0, 0, f.weave.scale, f.weave.x, f.weave.y])
    along!.setTransform(m)
    // the falling weave is the same weave turned to run downwards, and carried down by the flow
    down!.setTransform(new DOMMatrix([0, f.weave.scale, -f.weave.scale, 0, f.weave.x, f.weave.y + f.flow * H * 1.4]))
    if (f.full) {
      c.fillStyle = along!
      c.fillRect(0, 0, W, H)
      return
    }
    c.clearRect(0, 0, W, H)
    const edge = Math.max(2.5, Math.min(4.5, W * 0.003))
    const floor = H + 30
    for (const pass of [0, 1] as const) {
      if (f.mass) {
        // with no edge left to draw, the first pass would only be painted over
        if (pass === 0 && f.mass.outline < 0.3) continue
        c.fillStyle = c.strokeStyle = pass === 0 ? SYAHI : along!
        mass(f, pass)
        continue
      }
      c.fillStyle = pass === 0 ? SYAHI : down!
      stream(f, pass, edge, floor)
      c.fillStyle = pass === 0 ? SYAHI : along!
      heap(f, pass, edge, floor, f.mid)
    }
  }

  return {
    resize,
    draw,
    /** where a stream that leaves this lip lands */
    landing: (lip: Point) => lean(lip, H + 30),
    /** how high the top of the heap stands, as a y on the stage */
    heapTop: (mid: number, share: number) => H + 30 - fullHeight(mid) * share,
  }
}
export type Pour = NonNullable<ReturnType<typeof createPour>>

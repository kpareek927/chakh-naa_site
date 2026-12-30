/**
 * Draws what is poured: the stream, the heap, and the mass that settles into a painting. One canvas over the
 * stage, drawn again on each frame from numbers alone.
 *
 * Everything poured is bhujia as it is: thin, short, separate strands (see strands.ts). The stream is strands
 * falling one by one. A heap is filled with a tile of tangled strands, and its edge is never a line: a second
 * tile of loose strands is laid over the edge and a little beyond it, so the heap ends in strands.
 */
import { curl, draw as strand, seeded, tile, type Curl } from './strands'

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
  /** how the tangle lies: its size against the size it is poured at, and where its corner sits */
  lay: { scale: number; x: number; y: number }
  /** the screen is all bhujia */
  full: boolean
  /** the poured mass settling into a painting: the painting's own bhujia, where the painting is, how far off */
  mass: null | { shape: Shape; box: Box; off: number }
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

/** The falling strands. Each keeps its own place across the stream, its own shape and its own slow turn. */
type Faller = { phase: number; side: number; k: Curl; spin: number; tone: number; speed: number }
const rand = seeded(1877)
const gauss = () => (rand() + rand() + rand() + rand() - 2) / 1.2
const FALLERS: Faller[] = Array.from({ length: 380 }, (_, i) => ({
  phase: (i + rand()) / 380,
  side: gauss(),
  k: curl(rand, 1, Math.PI / 2 + gauss() * 1.1),
  spin: (rand() - 0.5) * 2.4,
  tone: 0.35 + rand() * 0.65,
  speed: 0.9 + rand() * 0.25,
}))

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

  /** The middle of the stream at a height: it leaves the lip going the way the can leans, then falls. */
  const lean = (lip: Point, y: number) => lip.x - W * 0.028 * (1 - Math.exp(-(y - lip.y) / (H * 0.16)))
  /** How far to either side the strands fall: close together at the lip, spreading as they go. */
  const spread = (lip: Point, y: number) => thick * (3.2 + 9 * Math.min(1, Math.max(0, (y - lip.y) / (H * 0.7))))

  /** The stream: strands falling one by one, turning as they go. */
  function stream(f: Frame, floor: number) {
    const lip = f.lip
    if (!lip || f.fall <= 0) return
    const start = lip.y - thick * 3 // they come from inside the can, behind its rim
    const length = floor - start
    const head = start + length * f.fall
    for (const one of FALLERS) {
      const s = (((one.phase + f.flow * one.speed) % 1) + 1) % 1
      const y = start + length * s ** 1.12
      if (y > head) continue
      const x = lean(lip, y) + one.side * spread(lip, y)
      strand(ctx, x, y, { len: one.k.len * thick, turn: one.k.turn + one.spin * s * Math.PI, bow: one.k.bow, snake: one.k.snake }, thick, one.tone)
    }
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

  /** The mass, standing off from the painting's own bhujia by `off` and `more`. */
  function mass(m: NonNullable<Frame['mass']>, more: number) {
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
    const width = 2 * ((far ? m.off - lead : m.off) + more)
    if (width > 0.5) {
      ctx.lineWidth = width
      ctx.stroke(path)
    }
    ctx.fill(path, far && lead > 0 ? 'evenodd' : 'nonzero')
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
      ctx.lineWidth = m.shape.lines.width * m.box.w + width
      ctx.stroke(marks)
    }
  }

  function draw(f: Frame) {
    const busy = f.full || f.mass !== null || f.heap > 0 || (f.lip !== null && f.fall > 0)
    if (!busy) {
      if (!blank) ctx.clearRect(0, 0, W, H)
      blank = true
      return
    }
    blank = false
    const floor = H + 30
    ctx.clearRect(0, 0, W, H)
    stream(f, floor)
    if (!f.full && !f.mass && f.heap <= 0) return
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
    const size = thick * f.lay.scale * (f.mass ? Math.min(1, f.mass.off / (thick * 9)) : 1)
    const layers: [CanvasPattern, number][] = [
      [lay.packed, 0],
      [lay.loose, size * 6.5],
    ]
    // many small marks that have come apart from one another are each too small to fray
    const apart = f.mass !== null && f.mass.shape.lead > 0 && f.mass.off < f.mass.shape.lead * f.mass.box.w
    for (const [pattern, more] of layers) {
      if (pattern === lay.loose && (apart || more < 1.5)) continue
      ctx.fillStyle = ctx.strokeStyle = pattern
      if (f.mass) mass(f.mass, more)
      else ctx.fill(hillPath(f.heap, floor, f.mid, more))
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

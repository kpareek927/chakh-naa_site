/**
 * Bhujia, drawn. It is thin, short, separate strands in a loose tangle, like fine noodles, and that is how the
 * Classic label paints the heap in the upturned umbrella: bright yellow strands, each a small curve, with a
 * darker fried gold showing between them and no outline round the heap. This file draws a strand, and makes
 * the tiles a heap is filled with.
 *
 * The colours began as samples from that painted heap and were then brightened. The form was checked against
 * two photographs of the real thing on Wikimedia Commons: a mound of fine yellow strands on a namkeen stall in
 * Jaisalmer, and a bowl of Bikaneri bhujia. A strand is about a seventieth of the can's width, which is what
 * a strand a little over a millimetre thick is to a can 75 mm across.
 */

/** A small fixed random source, so the bhujia is the same bhujia on every visit. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** What shows between the strands, and round the edge of each one. */
export const GAP = '#bd8614'
export const EDGE = '#b0760e'
/** From the strands lying deepest to the ones on top. */
export const TONES = ['#d7a42b', '#e2b238', '#ebbf47', '#f1ca57', '#f6d569'] as const

/** A strand is a short curve: how long, how far turned, how much it bows, and how much it snakes. */
export type Curl = { len: number; turn: number; bow: number; snake: number }

/** A strand's length as so many of its own thicknesses, its bow and its snake, drawn from the random source. */
export function curl(rand: () => number, thick: number, turn = rand() * Math.PI): Curl {
  return {
    len: thick * (6.5 + rand() * rand() * 11),
    turn,
    bow: (rand() - 0.5) * 0.62,
    snake: (rand() - 0.5) * (rand() < 0.3 ? 0.5 : 0.16),
  }
}

/** One strand, its middle at x, y: its two ends, and the two points it bends towards on the way. */
function bend(x: number, y: number, k: Curl) {
  const cos = Math.cos(k.turn)
  const sin = Math.sin(k.turn)
  const h = k.len / 2
  const at = (lx: number, ly: number) => [x + lx * cos - ly * sin, y + lx * sin + ly * cos] as const
  return [at(-h, 0), at(-h / 3, (k.bow + k.snake) * k.len), at(h / 3, (k.bow - k.snake) * k.len), at(h, 0)] as const
}

/** Traces one strand on a canvas. */
export function trace(c: CanvasRenderingContext2D, x: number, y: number, k: Curl) {
  const [[ax, ay], [px, py], [qx, qy], [bx, by]] = bend(x, y, k)
  c.beginPath()
  c.moveTo(ax, ay)
  c.bezierCurveTo(px, py, qx, qy, bx, by)
}

/** One strand as the line of an SVG path. */
export function line(x: number, y: number, k: Curl): string {
  const [a, p, q, b] = bend(x, y, k).map((point) => point.map((v) => v.toFixed(1)).join(' '))
  return `M${a}C${p} ${q} ${b}`
}

/** Draws one strand: a darker edge, then the strand itself. `tone` is 0 for the deepest to 1 for the top. */
export function draw(c: CanvasRenderingContext2D, x: number, y: number, k: Curl, thick: number, tone: number) {
  trace(c, x, y, k)
  c.lineWidth = thick + Math.max(1.1, thick * 0.42)
  c.strokeStyle = EDGE
  c.stroke()
  c.lineWidth = thick
  c.strokeStyle = TONES[Math.min(TONES.length - 1, Math.max(0, Math.round(tone * (TONES.length - 1))))] ?? TONES[2]
  c.stroke()
}

/**
 * A square tile of strands that repeats without a seam. `cover` is how many times over the strands would cover
 * the tile if none overlapped: about 3 for a heap you cannot see through, well under 1 for loose strands with
 * clear space between them. A tile for a heap is laid on the gap colour; loose strands are laid on nothing.
 */
export function tile(size: number, scale: number, thick: number, cover: number, solid: boolean, seed: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.round(size * scale)
  const c = canvas.getContext('2d')
  if (!c) return canvas
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (solid) {
    c.fillStyle = GAP
    c.fillRect(0, 0, size, size)
  }
  const rand = seeded(seed)
  const count = Math.round((cover * size * size) / (thick * thick * 11))
  for (let i = 0; i < count; i += 1) {
    const k = curl(rand, thick)
    const x = rand() * size
    const y = rand() * size
    // the deepest strands are laid first and are the darkest; loose strands are all from the top of the heap
    const tone = solid ? Math.min(1, (i / count) * 1.15 + (rand() - 0.5) * 0.3) : 0.6 + rand() * 0.4
    const reach = k.len / 2 + thick * 2
    // a strand that crosses an edge of the tile is drawn again on the far side, so the tile repeats cleanly
    for (const dx of x < reach ? [0, size] : x > size - reach ? [0, -size] : [0]) {
      for (const dy of y < reach ? [0, size] : y > size - reach ? [0, -size] : [0]) {
        draw(c, x + dx, y + dy, k, thick, tone)
      }
    }
  }
  return canvas
}

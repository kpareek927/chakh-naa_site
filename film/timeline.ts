/**
 * When things happen in the film. Everything is a function of how far the page has been scrolled, counted in
 * screens (one screen = the height of the stage), so the film runs backwards as well as forwards and stops when
 * the finger stops.
 *
 * Each world takes LEN screens. A can pours, the heap rises until the screen is all bhujia, the bhujia settles
 * into the bhujia that is already painted in that world's picture, and the world rests.
 */

/** Screens of scroll before the first pour, in each world, and held after the last. */
export const LEAD = 0.08
export const LEN = 2.75
export const TAIL = 0.3

/** Inside one world, in screens from its start. */
export const AT = {
  /** the can lifts and tips (the first), or comes in tipped (the others) */
  arrive: [0, 0.2],
  /** the flap in the lid opens */
  open: [0.05, 0.15],
  /** the first of the stream falls from the can to the floor */
  fall: [0.14, 0.36],
  /** the heap grows, until at the end of this the screen is covered */
  heap: [0.3, 1],
  /** the bhujia settles into the painting's own, and the camera pulls back with it */
  settle: [1.05, 1.85],
  /** what was poured gives way to what is painted */
  clear: [1.85, 1.95],
  /** the world's own can is set down beside its name */
  can: [1.9, 2.12],
  /** the words are there from here */
  words: 1.9,
} as const

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const seg = (x: number, [a, b]: readonly [number, number]) => clamp01((x - a) / (b - a))
export const smooth = (x: number) => x * x * (3 - 2 * x)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** How long the film is, in screens, for a number of pours, and for whatever a page does after its last one. */
export const screens = (pours: number, after = 0) => LEAD + pours * LEN + TAIL + after

/** A world's own clock: screens since its pour began. Negative before. */
export const clock = (t: number, world: number) => t - LEAD - world * LEN

/** Where a world is at rest, in screens from the start of the film: the place to bring someone who tabs into it. */
export const restAt = (world: number) => LEAD + world * LEN + AT.can[1] + 0.06

/**
 * How tall the heap is, as a share of the height that covers the whole screen. It builds slowly to about a
 * third, the way a real heap does, and then takes the screen.
 */
export const heapShare = (p: number) => 0.2 * p ** 0.6 + 0.8 * p ** 3.4

/**
 * How far the poured bhujia still stands off from the painted bhujia: 1 when it covers the screen, 0 when it sits
 * on it. A higher power spends longer close in, which is where many small shapes come apart from one another.
 */
export const standOff = (e: number, power = 1.7) => (1 - e) ** power

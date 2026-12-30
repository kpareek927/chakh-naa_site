import { AT, clamp01, smooth } from './timeline.ts'

/**
 * The cans page, after its pour: the line-up rests, and then each flavour is brought forward in turn. Times are
 * in screens from the start of the page's one pour, like everything in timeline.ts. `words` is how far through a
 * move the next flavour's words come up.
 */
export const FOCUS = { start: AT.can[1] + 0.35, move: 0.55, hold: 0.6, words: 0.82 } as const

/** How many screens the flavours take between them. */
export const focusScreens = (count: number) => count * (FOCUS.move + FOCUS.hold)

/** Where a flavour is at rest: the place to bring someone who tabs into it. */
export const focusRest = (i: number) => FOCUS.start + i * (FOCUS.move + FOCUS.hold) + FOCUS.move + FOCUS.hold / 2

/** Which flavour is forward: -1 is the line-up. While one gives way to the next, `mix` runs from 0 to 1. */
export function focusAt(tau: number, count: number): { from: number; to: number; mix: number } {
  const step = FOCUS.move + FOCUS.hold
  const u = (tau - FOCUS.start) / step
  if (u < 0) return { from: -1, to: -1, mix: 1 }
  const i = Math.min(count - 1, Math.floor(u))
  const within = tau - FOCUS.start - i * step
  if (u >= count || within >= FOCUS.move) return { from: i, to: i, mix: 1 }
  return { from: i - 1, to: i, mix: smooth(clamp01(within / FOCUS.move)) }
}

/**
 * How far the other flavours stand aside while flavour `k` is forward: `before` for those left of it in the row,
 * `after` for those right of it, in the row's own unscaled px. The next pair waits just off the right edge, so it
 * comes in as the last one leaves and the stage is never empty. The one that leaves is off the left edge by the
 * time the next words come up, so it never lies under them.
 */
export function standAside(pairs: { x: number; w: number }[], k: number, at: { scale: number; x: number }, W: number): { before: number; after: number } {
  const off = W * 0.04
  const left = (pair: { x: number }) => at.x + at.scale * pair.x
  const right = (pair: { x: number; w: number }) => left(pair) + at.scale * pair.w
  const [last, here, next] = [pairs[k - 1], pairs[k], pairs[k + 1]]
  if (!here) return { before: 0, after: 0 }
  // every flavour comes forward to about the same place, so where this one stands is where the last one left from
  const gone = right(here) - (right(here) + off) / FOCUS.words
  return {
    before: last ? Math.min(0, gone - right(last)) / at.scale : 0,
    after: next ? Math.max(0, W + off - left(next)) / at.scale : 0,
  }
}

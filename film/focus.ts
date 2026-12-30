import { AT, clamp01, smooth } from './timeline.ts'

/**
 * The cans page, after its pour: the line-up rests, and then each flavour is brought forward in turn. Times are
 * in screens from the start of the page's one pour, like everything in timeline.ts.
 */
export const FOCUS = { start: AT.can[1] + 0.35, move: 0.55, hold: 0.6 } as const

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

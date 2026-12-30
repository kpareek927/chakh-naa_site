import { clamp01 } from './timeline.ts'

/** Of the time a dish is given, the share the can spends getting to it. The rest it spends pouring. */
export const TRAVEL = 0.3

/**
 * On everything: the can goes down the list of dishes. `p` is how far through the list the page is, 0 to 1.
 * Returns the dish in hand, how far the can has come to it (0 to 1) and how much of its topping it has (0 to 1).
 * Every dish before it is topped; every dish after it is bare.
 */
export function dishAt(p: number, count: number): { dish: number; travel: number; share: number } {
  const u = clamp01(p) * count
  const dish = Math.min(count - 1, Math.floor(u))
  const within = p >= 1 ? 1 : u - dish
  const travel = clamp01(within / TRAVEL)
  const share = travel < 1 ? 0 : clamp01((within - TRAVEL) / (1 - TRAVEL))
  return { dish, travel, share }
}

/**
 * Where bhujia shaken out of a can is, `u` of the way from the can's lip to the dish (0 to 1). It leaves going
 * the way the can points (`slope`: how far down the can points for each step across) and falls from there, so
 * its path is an arc that ends on the dish. Across, it moves evenly; down, it gathers speed.
 */
export function tossAt(lip: { x: number; y: number }, dish: { x: number; y: number }, slope: number, u: number): { x: number; y: number } {
  const across = dish.x - lip.x
  const down = dish.y - lip.y
  // the share of the way down that it would cover at the speed it left with; never more than all of it
  const start = down > 0 ? Math.min(1, (Math.abs(across) * slope) / down) : 1
  return { x: lip.x + across * u, y: lip.y + down * (start * u + (1 - start) * u * u) }
}

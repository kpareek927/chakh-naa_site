/**
 * The arithmetic of the painting. Lengths called "units" are scene units: one unit is the stage height
 * divided by 1000. Everything here is plain numbers, so it can be tested without a browser.
 */
export const SCENES = [
  { id: 'pour', width: 1600 },
  { id: 'bikaner', width: 2200 },
  { id: 'road', width: 2600 },
  { id: 'rain', width: 1700 },
  { id: 'table', width: 1800 },
] as const

export type SceneId = (typeof SCENES)[number]['id']

/** The whole painting, end to end, in units. */
export const STRIP_UNITS = SCENES.reduce((sum, scene) => sum + scene.width, 0)

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n))
}

/** Where a scene begins, in units from the start of the painting. */
export function sceneStart(id: SceneId): number {
  let start = 0
  for (const scene of SCENES) {
    if (scene.id === id) return start
    start += scene.width
  }
  return start
}

/** How far the painting can travel, in px: its length less one window. `u` is px per unit. */
export function travelLength(u: number, viewport: number): number {
  return Math.max(0, STRIP_UNITS * u - viewport)
}

/** The scene under the middle of the window when the painting has travelled `x` px. */
export function sceneAt(x: number, u: number, viewport: number): SceneId {
  const middle = (clamp(x, 0, travelLength(u, viewport)) + viewport / 2) / u
  let end = 0
  for (const scene of SCENES) {
    end += scene.width
    if (middle < end) return scene.id
  }
  return 'table'
}

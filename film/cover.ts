/**
 * Two small pieces of geometry for the films, kept apart from the drawing so they can be tested without a page.
 */
export type Box = { x: number; y: number; w: number; h: number }

/** A picture's own bhujia where the picture stands, and the part of the stage that picture is seen in. */
export type Covered = { outlines: readonly Float32Array[]; box: Box; clip: Box }

/**
 * How far the poured mass must stand off from the pictures' own bhujia for the whole stage to be bhujia.
 *
 * Pictures that are seen in the same part of the stage cover it between them: a point needs only the nearest
 * of them. A picture seen through a panel of its own has to cover that panel alone, because its neighbour's
 * bhujia is cut off at the panel's edge.
 */
export function coverReach(stage: Box, shots: readonly Covered[], across = 7, down = 5): number {
  const panels = new Map<string, Covered[]>()
  for (const shot of shots) {
    const key = [shot.clip.x, shot.clip.y, shot.clip.w, shot.clip.h].map((n) => Math.round(n)).join(',')
    panels.set(key, [...(panels.get(key) ?? []), shot])
  }
  let reach = 0
  for (const together of panels.values()) {
    const clip = together[0]?.clip ?? stage
    for (let i = 0; i < across; i += 1) {
      for (let j = 0; j < down; j += 1) {
        const px = clip.x + (clip.w * i) / (across - 1)
        const py = clip.y + (clip.h * j) / (down - 1)
        let near = Infinity
        for (const shot of together) {
          for (const pts of shot.outlines) {
            for (let n = 0; n < pts.length; n += 2) {
              const dx = shot.box.x + (pts[n] ?? 0) * shot.box.w - px
              const dy = shot.box.y + (pts[n + 1] ?? 0) * shot.box.h - py
              const d = dx * dx + dy * dy
              if (d < near) near = d
            }
          }
        }
        if (near !== Infinity && near > reach) reach = near
      }
    }
  }
  return Math.sqrt(reach)
}

/**
 * How to scale a row about its top left corner, and then move it, so that one thing in it (`box`, where it
 * stands in the row at rest) ends up `h` tall with its middle at `middle` and its foot at `foot`.
 */
export function fitTo(box: Box, to: { middle: number; foot: number; h: number }): { scale: number; x: number; y: number } {
  const scale = to.h / box.h
  return { scale, x: to.middle - scale * (box.x + box.w / 2), y: to.foot - scale * (box.y + box.h) }
}

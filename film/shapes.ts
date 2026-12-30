import type { Shape } from './pour'
import baked from './baked.generated.json'
import art from './shapes.generated.json'

/**
 * The outlines of the bhujia in every picture a pour settles into. tools/make-film-art.py traces the ones in
 * the label paintings and the cans' own outlines; tools/make-bhujia-art.py writes the ones it makes itself.
 * Each is named for its picture.
 */
type Traced = { size: number[]; lead: number; fine: number[][]; coarse: number[][]; lines: { width: number; paths: number[][] }; strand?: number }

const shapeOf = (traced: Traced): Shape => ({
  fine: traced.fine.map((p) => Float32Array.from(p)),
  coarse: traced.coarse.map((p) => Float32Array.from(p)),
  lead: traced.lead / (traced.size[0] ?? 1),
  lines: { width: traced.lines.width / (traced.size[0] ?? 1), paths: traced.lines.paths.map((p) => Float32Array.from(p)) },
  ...(traced.strand ? { strand: traced.strand / (traced.size[0] ?? 1) } : {}),
})

export const SHAPES: Record<string, Shape> = Object.fromEntries(
  Object.entries({ ...(art.shapes as unknown as Record<string, Traced>), ...(baked.shapes as unknown as Record<string, Traced>) }).map(([name, traced]) => [name, shapeOf(traced)]),
)

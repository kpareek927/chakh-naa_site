import { createHash } from 'node:crypto'

/**
 * How pictures are cut and squeezed, as far as it changes the files that come out. Change this when
 * tools/build-pictures.mjs changes its sizes, formats or quality, and every picture gets a new address.
 */
export const RECIPE = 'cut-1'

/** The mark a picture's files carry in their names (see pictures/files.mts): eight letters from its original. */
export function markOf(original: Uint8Array): string {
  return createHash('sha256').update(RECIPE).update(original).digest('hex').slice(0, 8)
}

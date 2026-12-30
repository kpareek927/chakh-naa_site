/**
 * What a picture's file is called: the picture, how wide the file is, and a mark of what is in the picture.
 *
 * The mark is there because a browser may keep a file for a while without asking for it again (ten minutes,
 * where the review copy is served). A picture that changes and keeps its address goes on being shown as it was.
 * With the mark in the name, a changed picture is a new address, and nothing old can stand in for it.
 * tools/picture-mark.mts makes the mark; tools/build-pictures.mjs writes it into the register's manifest.
 */
export type Format = 'avif' | 'webp'

export function fileOf(name: string, width: number, mark: string, format: Format): string {
  return `${name}-${width}.${mark}.${format}`
}

import type { CSSProperties } from 'react'
import { FILES, REVIEW } from '@/content/site'
import { fileOf, type Format } from './files.mts'
import { GEOMETRY, REGISTER, type PieceName } from './register'

/** Where one of a piece's files is kept. */
function address(name: PieceName, width: number, format: Format) {
  return `${FILES}/pictures/${fileOf(name, width, GEOMETRY[name].mark, format)}`
}

/** A piece's sources at every size it was cut to. The browser takes the smallest one that is sharp enough. */
function sources(name: PieceName, format: Format) {
  return GEOMETRY[name].widths.map((w) => `${address(name, w, format)} ${w}w`).join(', ')
}

/**
 * How wide a piece is drawn, for the browser to choose a file by. A picture says how long one of its units is
 * on a wide window and on a phone, as a share of the window's width (in vw) or as a fixed length (in px).
 * `scale` is the piece's own --s in that picture, where it has one.
 */
export function drawn(name: PieceName, unit: { desk: string; phone: string }, scale = 1): string {
  const w = GEOMETRY[name].w * scale
  const length = (per: string) => {
    const amount = Number.parseFloat(per)
    const kind = per.replace(/^[\d.]+/, '')
    return `${Math.ceil(w * amount * 100) / 100}${kind}`
  }
  return `(min-width: 900px) ${length(unit.desk)}, ${length(unit.phone)}`
}

type PicProps = {
  name: PieceName
  /** How wide it is drawn. See `drawn`. */
  sizes: string
  alt?: string
  /** The one picture a page needs first. Everything else waits until it is near. */
  priority?: boolean
  className?: string
}

/** One picture from the register, unplaced. A real thing, such as a can, stands on the paper shadow. */
export function Pic({ name, sizes, alt = '', priority = false, className = '' }: PicProps) {
  const g = GEOMETRY[name]
  const middle = g.widths[Math.min(1, g.widths.length - 1)]
  return (
    <picture className={`pic ${className}`}>
      {/* a review build carries the WebP files only: not every place a review copy is put takes AVIF */}
      {REVIEW ? null : <source type="image/avif" srcSet={sources(name, 'avif')} sizes={sizes} />}
      <img
        src={address(name, middle ?? g.widths[0] ?? 0, 'webp')}
        srcSet={sources(name, 'webp')}
        sizes={sizes}
        alt={alt}
        width={Math.round(g.w)}
        height={Math.round(g.h)}
        // The shape comes from the register and not from the file. The files of one picture are cut to whole
        // pixels, so no two have quite the same shape, and the browser may swap one for another at any time:
        // a picture that took its shape from its file would change height by a fraction when it did.
        style={{ aspectRatio: `${g.w} / ${g.h}` }}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        draggable={false}
      />
    </picture>
  )
}

/** Whether a picture is of a real thing, cut out, or a drawing. */
export function isReal(name: PieceName): boolean {
  return REGISTER[name].kind === 'real'
}

/** The size and origin of a piece, handed to CSS. The section's stylesheet supplies --x and --y. */
export function geometry(name: PieceName): CSSProperties {
  const g = GEOMETRY[name]
  return { '--w': g.w, '--h': g.h, '--ox': g.ox, '--oy': g.oy } as CSSProperties
}

type PieceProps = PicProps & {
  /** The trick this piece does: see the puppets in pictures.css. */
  puppet?: 'sway' | 'hop' | 'bob' | 'fall'
}

/** A piece of a picture. The section's stylesheet places it in units through its class. */
export function Piece({ name, puppet, className = '', ...pic }: PieceProps) {
  return (
    <span className={`piece ${isReal(name) ? 'real' : ''} ${className}`} data-puppet={puppet} style={geometry(name)}>
      <Pic name={name} {...pic} />
    </span>
  )
}

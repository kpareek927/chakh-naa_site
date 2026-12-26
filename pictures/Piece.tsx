import type { CSSProperties } from 'react'
import { FILES, REVIEW } from '@/content/site'
import { GEOMETRY, REGISTER, type PieceName } from './register'

/** A piece's sources at every size it was cut to. The browser takes the smallest one that is sharp enough. */
function sources(name: PieceName, format: 'avif' | 'webp') {
  return GEOMETRY[name].widths.map((w) => `${FILES}/pictures/${name}-${w}.${format} ${w}w`).join(', ')
}

/** How wide a piece is drawn, for the browser to choose a file by: in units of the scene, in either layout. */
function sceneSizes(name: PieceName) {
  const w = GEOMETRY[name].w
  return `(min-width: 700px) and (min-height: 540px) and (orientation: landscape) calc(${w} * (100vh - 80px) / 1000), calc(${w} * min(100vw, 1024px) / 1000)`
}

type PicProps = {
  name: PieceName
  /** Overrides the scene sizes, for a piece used outside a scene, such as the fish in the border. */
  sizes?: string
  alt?: string
  /** The one picture a page needs first. Everything else waits until it is near. */
  priority?: boolean
  className?: string
}

/** One picture from the register, unplaced. */
export function Pic({ name, sizes, alt = '', priority = false, className = '' }: PicProps) {
  const g = GEOMETRY[name]
  const chosen = sizes ?? sceneSizes(name)
  const middle = g.widths[Math.min(1, g.widths.length - 1)]
  return (
    <picture className={`pic ${className}`}>
      {/* a review build carries the WebP files only: not every place a review copy is put takes AVIF */}
      {REVIEW ? null : <source type="image/avif" srcSet={sources(name, 'avif')} sizes={chosen} />}
      <img
        src={`${FILES}/pictures/${name}-${middle}.webp`}
        srcSet={sources(name, 'webp')}
        sizes={chosen}
        alt={alt}
        width={Math.round(g.w)}
        height={Math.round(g.h)}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        draggable={false}
      />
    </picture>
  )
}

/** The size and origin of a piece, handed to CSS. The scene's stylesheet supplies --x and --y. */
export function geometry(name: PieceName): CSSProperties {
  const g = GEOMETRY[name]
  return { '--w': g.w, '--h': g.h, '--ox': g.ox, '--oy': g.oy } as CSSProperties
}

type PieceProps = PicProps & {
  /** Loose things of the sky travel slower than the figures, loose things of the foreground faster. */
  depth?: 'sky' | 'fore'
  /** The trick this piece does: see the puppets in painting.css. */
  puppet?: 'sway' | 'hop' | 'bob' | 'fall'
}

/** A piece of a scene's picture. The scene's stylesheet places it in scene units through its class. */
export function Piece({ name, depth, puppet, className = '', ...pic }: PieceProps) {
  const real = REGISTER[name].kind === 'real' ? 'real' : ''
  return (
    <span className={`piece ${real} ${className}`} data-depth={depth} data-puppet={puppet} style={geometry(name)}>
      <Pic name={name} {...pic} />
    </span>
  )
}

/** Stars: marks with no outline, scattered over a scene's sky. Each is [x, y, size] in units. */
export function Stars({ wide, down = [] }: { wide: readonly (readonly [number, number, number])[]; down?: readonly (readonly [number, number, number])[] }) {
  const star = ([x, y, size]: readonly [number, number, number], i: number) => (
    <i key={i} className="star" style={{ '--x': x, '--y': y, '--size': size } as CSSProperties} />
  )
  return (
    <>
      <span className="only-wide">{wide.map(star)}</span>
      <span className="only-down">{down.map(star)}</span>
    </>
  )
}

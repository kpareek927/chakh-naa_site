import { useId } from 'react'
import { Pic, geometry } from '@/pictures/Piece'
import { GEOMETRY } from '@/pictures/register'
import specs from './banners.json'

export type ClothId = keyof typeof specs

type Props = {
  /** Which of the four drawn cloths. Each has its own length and its own size of type. */
  cloth: ClothId
  /** The Hindi printed on it. */
  text: string
  /** How wide the cloth is drawn, for the browser to choose a file by. */
  sizes: string
  className?: string
}

/**
 * A banner: a section's loud line. The cloth is a picture, drawn blank. The words are live type set along its
 * curve, so they can be searched and corrected. They are hidden from a screen reader here, because the heading
 * beside a banner always says them. Large is 160 units, Medium 130: see banners.json.
 *
 * A banner is a piece: inside a picture its stylesheet places it by its middle, in units. With the class
 * `flow` it stands in the run of the page instead, as wide as --cloth-w.
 */
export function Banner({ cloth, text, sizes, className = '' }: Props) {
  const spec = specs[cloth]
  const name = `banner-${cloth}` as const
  const g = GEOMETRY[name]
  const curve = useId()
  const half = spec.w / 2
  const baseline = spec.fs * 0.31
  return (
    <span className={`piece banner ${className}`} style={geometry(name)}>
      <Pic name={name} sizes={sizes} className="cloth" />
      <svg viewBox={`${-g.ox} ${-g.oy} ${g.w} ${g.h}`} aria-hidden="true">
        <path
          id={curve}
          d={`M ${-half + 8},${spec.bow + baseline} Q 0,${-spec.bow + baseline} ${half - 8},${spec.bow + baseline}`}
          fill="none"
        />
        <text fontSize={spec.fs} lang="hi">
          <textPath href={`#${curve}`} startOffset="50%" textAnchor="middle">
            {text}
          </textPath>
        </text>
      </svg>
    </span>
  )
}

type ClothTitleProps = {
  cloth: ClothId
  /** The Hindi on the cloth, and the English written beside it on a small tag. */
  words: { hi: string; en: string }
  className?: string
}

/**
 * A banner standing in the run of the page, above a section's title, with its English tied to it. Hindi is
 * printed and English is written beside it: this is where that rule is easiest to see.
 */
export function ClothTitle({ cloth, words, className = '' }: ClothTitleProps) {
  return (
    <div className={`cloth-title ${className}`} aria-hidden="true">
      <Banner cloth={cloth} text={words.hi} sizes="(min-width: 900px) 420px, 300px" className="flow" />
      <span className="tag small gloss">{words.en}</span>
    </div>
  )
}

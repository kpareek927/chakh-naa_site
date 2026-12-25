import { useId } from 'react'
import { Pic, geometry } from '@/pictures/Piece'
import { GEOMETRY } from '@/pictures/register'
import specs from './banners.json'

export type BannerId = keyof typeof specs

/**
 * A banner: the scene's loud line. The cloth is a picture, drawn blank. The words are live type set along its
 * curve, so they can be read aloud, searched and corrected. Large is 160 units, Medium 130: see banners.json.
 * The scene's stylesheet places the banner by its middle, like any other piece.
 */
export function Banner({ id, text, className = '' }: { id: BannerId; text: string; className?: string }) {
  const spec = specs[id]
  const name = `banner-${id}` as const
  const g = GEOMETRY[name]
  const curve = useId()
  const half = spec.w / 2
  const baseline = spec.fs * 0.31
  return (
    <span className={`piece banner ${className}`} style={geometry(name)}>
      <Pic name={name} className="cloth" />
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

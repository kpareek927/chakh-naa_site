import { Pic } from '@/pictures/Piece'
import type { PieceName } from '@/pictures/register'
import s from './film.module.css'

/**
 * What is poured, and the can that pours it: the canvas and the can, over everything on the stage. A page that
 * pours more than one flavour gives the can a label for each, and names them by their place in this list.
 */
export function PourLayer({ labels }: { labels: readonly PieceName[] }) {
  return (
    <>
      <canvas className={s.pour} data-pour aria-hidden="true" />
      <div className={s.pourer} data-pourer data-label="0" aria-hidden="true">
        <div className={s.tilt}>
          {labels.map((name, i) => (
            <span key={name} className={s.lab}>
              <Pic name={name} sizes="(min-width: 900px) 32vw, 50vw" priority={i === 0} />
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

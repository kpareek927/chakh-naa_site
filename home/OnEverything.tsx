import type { CSSProperties } from 'react'
import { everything } from '@/content/home'
import { places } from '@/content/site'
import { Piece } from '@/pictures/Piece'
import s from './on-everything.module.css'

/**
 * Put it on everything. A night sky, the order, and a wall of the names of what it goes on, set as large as
 * the can's own lettering. When the wall comes onto the screen the names fill with bhujia one after another,
 * from the top down, the way the moustache on the label is made of it. The texture in the letters is cut from
 * that moustache. With script off, or with motion turned down, the names are simply made of bhujia.
 *
 * Bhujia falls down the right of the sky onto a steel plate that rises from the foot of the section. The plate
 * is a drawing, and stands in for a photograph of the real thing. Nothing here is a made-up picture of food.
 */
export function OnEverything() {
  const all = [...everything.dishes, everything.last]
  return (
    <section id={places.everything} className={`band grain on-neel ${s.section}`} aria-labelledby="everything-title">
      <div className={s.sky} aria-hidden="true">
        <Piece name="falling" sizes="(min-width: 900px) 44vw, 268px" className={s.falling} />
        <Piece name="falling" sizes="(min-width: 900px) 30vw, 0px" className={s.landing} />
        <Piece name="thali" sizes="(min-width: 900px) 38vw, 80vw" className={s.thali} />
      </div>
      <div className={`inner ${s.inner}`}>
        <h2 id="everything-title" className={s.heading}>
          <span className={`order ${s.order}`} lang="hi">
            {everything.order.hi}
          </span>{' '}
          <span className="title">{everything.order.en}</span>
        </h2>
        <ul className={s.wall} data-arrive>
          {all.map((dish, i) => (
            <li key={dish.en} className={s.dish} style={{ '--i': i } as CSSProperties}>
              <span className={s.hi} lang="hi">
                {dish.hi}
              </span>
              <span className={s.en}>{dish.en}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="sr-only">{everything.picture}</p>
    </section>
  )
}

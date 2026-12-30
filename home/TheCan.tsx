import { theCan } from '@/content/home'
import { places } from '@/content/site'
import { Pic } from '@/pictures/Piece'
import s from './the-can.module.css'

/**
 * The can, in the can's own words. The order printed on every label is set from one edge of the page to the
 * other, and the thing it is about stands in the middle of the sentence, between "take out" and "don't". The
 * plain English is under it, then one line on how the can works and one on what it has put out of a job.
 * Nothing here is drawn: this is the page's one section of lettering.
 */
export function TheCan() {
  const [first, second] = theCan.order.hi.split(' ') as [string, string]
  return (
    <section id={places.theCan} className={`band grain ${s.section}`} aria-labelledby="the-can-title">
      <h2 id="the-can-title" className={s.heading}>
        <span className={s.lockup}>
          <span className={s.word} lang="hi">
            {first}
          </span>
          <span className={s.can}>
            <Pic name="can-classic-200g" sizes="(min-width: 900px) 12vw, 13vw" className="real" />
          </span>
          <span className={s.word} lang="hi">
            {second}
          </span>
        </span>{' '}
        <span className={`title ${s.en}`}>{theCan.order.en}</span>
      </h2>
      <div className={`inner ${s.rest}`}>
        <p className={`lead ${s.body}`}>{theCan.body}</p>
        <p className={s.excused}>
          <span className={s.hi} lang="hi">
            {theCan.excused.hi}
          </span>
          <span className={s.gloss}>{theCan.excused.en}</span>
        </p>
      </div>
    </section>
  )
}

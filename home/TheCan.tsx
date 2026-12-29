import { ClothTitle } from '@/carriers/Banner'
import { RichText, Said } from '@/carriers/Words'
import { canWords } from '@/content/cans'
import { theCan } from '@/content/home'
import { places } from '@/content/site'
import { Pic, Stars } from '@/pictures/Piece'
import s from './the-can.module.css'

/**
 * The can: what the bhujia rides in. One sentence on the left, on plain paper, and under it a notice. On the
 * right the one object the whole site is about, as large as the screen allows, against a night sky so that
 * nothing competes with it, with three notes tied to it. The notes are the only description the can gets.
 */
export function TheCan() {
  const { notes, notice } = theCan
  return (
    <section id={places.theCan} className={`band ${s.section}`} aria-labelledby="the-can-title">
      <div className={`inner ${s.grid}`}>
        <div className={s.words}>
          <ClothTitle cloth="road" words={theCan.banner} />
          <h2 id="the-can-title" className="title">
            <Said words={theCan.banner} />
            {theCan.title}
          </h2>
          <p className={`lead ${s.answer}`}>
            <RichText parts={theCan.body} />
          </p>
          {/* a notice, of the kind an office pins up when somebody is let go */}
          <p className={s.notice}>
            <span className={s.hi} lang="hi">
              {notice.hi}
            </span>
            <span className={s.en}>{notice.en}</span>
          </p>
        </div>

        <div className={`${s.panel} on-neel`} data-arrive>
          <div className={s.sky} aria-hidden="true">
            <Stars at={[[64, 70, 9], [300, 40, 7], [470, 110, 10], [520, 300, 7], [330, 220, 8], [36, 330, 7], [424, 470, 9], [250, 590, 7], [540, 560, 8], [140, 520, 6]]} />
          </div>
          <span className={s.can} data-puppet="hop">
            <Pic
              name="can-classic-200g"
              sizes="(min-width: 1200px) 190px, 110px"
              alt={canWords.label('Classic', '200 g')}
              className="real"
            />
          </span>
          <ul className={s.notes}>
            <li className={`tag ${s.lid}`}>
              <i className={s.lead} aria-hidden="true" />
              {notes.lid}
            </li>
            <li className={`tag ${s.hand}`}>
              <i className={s.lead} aria-hidden="true" />
              {notes.hand}
            </li>
            <li className={`tag ${s.foot}`}>
              <i className={s.lead} aria-hidden="true" />
              {notes.foot}
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}

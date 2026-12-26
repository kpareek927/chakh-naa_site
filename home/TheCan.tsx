import { ClothTitle } from '@/carriers/Banner'
import { Pair, RichText, Said } from '@/carriers/Words'
import { canWords } from '@/content/cans'
import { theCan } from '@/content/home'
import { places } from '@/content/site'
import { Pic, Stars } from '@/pictures/Piece'
import s from './the-can.module.css'

/**
 * The can, explained. Reading on the left, on plain paper. On the right the one object the whole site is
 * about, as large as the screen allows, against a night sky so that nothing competes with it, with three notes
 * tied to it. Under both, the packet and the can are set side by side: the packet in handwriting, like a
 * complaint, the can in print.
 */
export function TheCan() {
  const { notes, ledger } = theCan
  return (
    <section id={places.theCan} className={`band ${s.section}`} aria-labelledby="the-can-title">
      <div className={`inner ${s.grid}`}>
        <div className={s.words}>
          <ClothTitle cloth="road" words={theCan.banner} />
          <h2 id="the-can-title" className="title">
            <Said words={theCan.banner} />
            {theCan.title}
          </h2>
          <div className="prose">
            {theCan.body.map((paragraph, i) => (
              <p key={i}>
                <RichText parts={paragraph} />
              </p>
            ))}
          </div>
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

        <table className={s.ledger}>
          <caption>
            <Pair {...ledger.caption} />
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <Pair {...ledger.packet} />
              </th>
              <th scope="col">
                <Pair {...ledger.can} />
              </th>
            </tr>
          </thead>
          <tbody>
            {ledger.rows.map(([packet, can]) => (
              <tr key={packet}>
                <td>{packet}</td>
                <td>{can}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

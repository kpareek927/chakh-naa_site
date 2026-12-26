import { ClothTitle } from '@/carriers/Banner'
import { Stamp } from '@/carriers/Stamp'
import { Said } from '@/carriers/Words'
import { bikaner } from '@/content/home'
import { places } from '@/content/site'
import { Piece, drawn } from '@/pictures/Piece'
import s from './bikaner.module.css'

/** One unit of the desert: the picture is as wide as the window, 2200 units on a wide one and 1000 on a phone. */
const UNIT = { desk: '0.0455vw', phone: '0.1vw' }

/**
 * Bikaner. After the loudest sections, the emptiest: most of this one is sky. The reading sits high on the
 * left and the desert runs the whole width of the page under it, with everything in it kept small. A desert
 * is shown by what is left out. The dunes at the foot are the colour of the section that follows, so the page
 * walks out of this one into the next.
 */
export function Bikaner() {
  return (
    <section id={places.bikaner} className={`band grain ${s.section}`} aria-labelledby="bikaner-title">
      <div className={`inner ${s.words}`}>
        <ClothTitle cloth="bikaner" words={bikaner.banner} />
        <h2 id="bikaner-title" className="title">
          <Said words={bikaner.banner} />
          {bikaner.title}
        </h2>
        <div className="prose">
          {bikaner.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>

      <div className={`art ${s.art}`} data-arrive aria-hidden="true">
        <Piece name="sun" sizes={drawn('sun', UNIT)} className={s.sun} />
        <Piece name="cloud-small" sizes={drawn('cloud-small', UNIT, 1.4)} className={s.cloud} />
        <Piece name="dune-ridge" sizes={drawn('dune-ridge', UNIT)} className={s.ridge} />
        <Piece name="camel" sizes={drawn('camel', UNIT)} className={s.camel} puppet="bob" />
        <i className={`string ${s.thread}`} />
        <span className={`tag small ${s.note}`}>{bikaner.note}</span>
        <Piece name="dune-front" sizes={drawn('dune-front', UNIT)} className={s.front} />
        <Piece name="kadhai" sizes={drawn('kadhai', UNIT)} className={s.kadhai} />
        <Piece name="buti" sizes={drawn('buti', UNIT)} className={s.butiA} puppet="sway" />
        <Piece name="buti" sizes={drawn('buti', UNIT)} className={s.butiB} puppet="sway" />
        <Stamp top={bikaner.stamp.top} mid={bikaner.stamp.mid} ink="syahi" className={s.stamp} />
      </div>
      <p className="sr-only">{bikaner.picture}</p>
    </section>
  )
}

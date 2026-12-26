import { ClothTitle } from '@/carriers/Banner'
import { Pair, Said } from '@/carriers/Words'
import { hero } from '@/content/home'
import { buttons, places, site } from '@/content/site'
import { Piece, drawn } from '@/pictures/Piece'
import { NextStop } from './NextStop'
import s from './hero.module.css'

/** How long one unit of the tiger's picture is: the picture is 1360 units and as wide as the window, never under 820 px. */
const UNIT = { desk: '0.0736vw', phone: '0.603px' }

/**
 * The first screen. Words above, and under them the tiger across the whole width of the page, its tail running
 * off both sides. The one real thing, a can, stands in front of the drawing. The words are short on purpose:
 * this screen says what the thing is, and the rest of the page says why.
 */
export function Hero() {
  const main = site.selling ? buttons.getIt : buttons.meFirst
  return (
    <section id={places.top} className={`band grain ${s.hero}`} aria-labelledby="hero-title">
      <div className={`inner ${s.words}`}>
        <div>
          <ClothTitle cloth="pour" words={hero.banner} className={s.cloth} />
          <h1 id="hero-title" className="display">
            <Said words={hero.banner} />
            {hero.title}
          </h1>
        </div>
        <div className={s.pitch}>
          <p className="lead">{hero.lead}</p>
          <div className={s.actions}>
            <a className="btn main" href={`#${places.ticket}`}>
              <Pair {...main} />
            </a>
            <a className="btn second" href={`#${places.cans}`}>
              <Pair {...buttons.seeCans} />
            </a>
          </div>
        </div>
      </div>

      <div className={`art ${s.art}`} data-arrive aria-hidden="true">
        <Piece name="cloud-big" sizes={drawn('cloud-big', UNIT)} className={s.cloudA} />
        <Piece name="cloud-small" sizes={drawn('cloud-small', UNIT)} className={s.cloudB} />
        <Piece name="crane" sizes={drawn('crane', UNIT)} className={s.craneA} puppet="sway" />
        <Piece name="crane" sizes={drawn('crane', UNIT)} className={s.craneB} puppet="sway" />
        <Piece name="tiger" sizes={drawn('tiger', UNIT)} className={s.tiger} priority />
        <Piece name="flowers-two" sizes={drawn('flowers-two', UNIT)} className={s.flowersA} puppet="sway" />
        <Piece name="flowers-three" sizes={drawn('flowers-three', UNIT)} className={s.flowersB} puppet="sway" />
        <Piece name="can-pudina-200g" sizes={drawn('can-pudina-200g', UNIT)} className={s.can} puppet="hop" priority />
      </div>
      <p className="sr-only">{hero.picture}</p>

      <NextStop />
    </section>
  )
}

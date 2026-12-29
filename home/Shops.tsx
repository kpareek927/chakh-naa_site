import { Banner } from '@/carriers/Banner'
import { Pair, Said } from '@/carriers/Words'
import { canWords, cans } from '@/content/cans'
import { flavours, shops } from '@/content/home'
import { buttons, places } from '@/content/site'
import { Pic, Piece, drawn, geometry } from '@/pictures/Piece'
import s from './shops.module.css'

/** One unit of the rain city: as wide as the window, 1700 units on a wide one and 1000 on a phone. */
const UNIT = { desk: '0.0589vw', phone: '0.1vw' }

/**
 * For shops. The one section built from top to bottom: cloud, falling bhujia, city. A stall stands in front of
 * the city with the three cans on it, because this is the part of the page a shopkeeper reads and a shelf is
 * what he is being asked for. The reading is on a sheet pinned to the sky; on a narrow window it comes under
 * the stall, on the city's own wall. One pen note is pinned to the cloud. It is the only place the site says
 * why it rains here and nowhere on the road.
 */
export function Shops() {
  return (
    <section id={places.shops} className={`band grain ${s.section}`} aria-labelledby="shops-title">
      <div className={`art ${s.art}`} data-arrive>
        <i className={s.wall} aria-hidden="true" />
        <Piece name="rain-city" sizes={drawn('rain-city', UNIT)} className={s.city} />
        <Piece name="rain" sizes={drawn('rain', UNIT)} className={s.rain} puppet="fall" />
        <Piece name="cloud-band" sizes={drawn('cloud-band', UNIT)} className={s.cloudBand} />
        <Piece name="bolt" sizes={drawn('bolt', UNIT)} className={s.boltA} />
        <Piece name="bolt" sizes={drawn('bolt', UNIT)} className={s.boltB} />
        <span className={`tag small ${s.note}`}>{shops.note}</span>
        <i className={`${s.post} ${s.postA}`} aria-hidden="true" />
        <i className={`${s.post} ${s.postB}`} aria-hidden="true" />
        <Piece name="shelf" sizes={drawn('shelf', UNIT, 1.42)} className={s.shelf} />
        <span aria-hidden="true">
          <Banner cloth="bikaner" text={shops.banner.hi} sizes={drawn('banner-bikaner', UNIT, 0.9)} className={s.banner} />
        </span>
        {cans.map((can, i) => (
          <span key={can.id} className={`piece real ${s.can} ${s[`can${i}`]}`} style={geometry(can.big)} data-puppet="hop">
            <Pic name={can.big} sizes={drawn(can.big, UNIT, 1.17)} alt={canWords.label(can.name.en, flavours.weights.big)} />
          </span>
        ))}
      </div>
      <p className="sr-only">{shops.picture}</p>

      <div className={`sheet ${s.sheet}`}>
        <h2 id="shops-title" className={s.title}>
          <Said words={shops.banner} />
          {shops.title}
        </h2>
        <div className="prose">
          {shops.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <a className="btn second" href={`#${places.ticket}`} data-ticket-kind="shop">
          <Pair {...buttons.stockIt} />
        </a>
      </div>
    </section>
  )
}

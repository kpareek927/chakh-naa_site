import { ClothTitle } from '@/carriers/Banner'
import { Pair, Said } from '@/carriers/Words'
import { cast } from '@/content/cast'
import { sawari } from '@/content/home'
import { places } from '@/content/site'
import { Piece, drawn } from '@/pictures/Piece'
import { CastRail } from './CastRail'
import s from './sawari.module.css'

/** One unit of the road: the face is 1900 units long and as wide as the window, never under 900 px. */
const UNIT = { desk: '0.0527vw', phone: '0.474px' }

/**
 * The sawari: the site's world, told in three movements. First the reading, on sand, walked into from the
 * dunes of the section above. Then the road: one face the whole width of the page, because the moustache is
 * the widest thing in the brand and the cans ride on it. Then the rest of the procession, which is too long
 * for any window and has to be travelled sideways.
 */
export function Sawari() {
  const leader = cast.moustache
  return (
    <section id={places.sawari} aria-labelledby="sawari-title">
      <div className={`band grain ${s.opening}`}>
        <div className={`inner ${s.words}`}>
          <div>
            <ClothTitle cloth="rain" words={sawari.banner} />
            <h2 id="sawari-title" className="title">
              <Said words={sawari.banner} />
              {sawari.title}
            </h2>
          </div>
          <div className="prose">
            {sawari.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>

      <div className={`band grain ${s.road}`}>
        <div className={`art ${s.face}`} data-arrive aria-hidden="true">
          <Piece name="kite-yellow" sizes={drawn('kite-yellow', UNIT)} className={s.kiteA} puppet="sway" />
          <Piece name="kite-green" sizes={drawn('kite-green', UNIT)} className={s.kiteB} puppet="sway" />
          <Piece name="cloud-small" sizes={drawn('cloud-small', UNIT)} className={s.cloud} />
          <Piece name="moustache-man" sizes={drawn('moustache-man', UNIT)} className={s.man} />
          {/* the cans ride the moustache; each is about the size of his eye */}
          <Piece name="can-classic-100g" sizes="60px" className={`${s.rider} ${s.r1}`} puppet="hop" />
          <Piece name="can-peri-peri-200g" sizes="60px" className={`${s.rider} ${s.r2}`} puppet="hop" />
          <Piece name="can-pudina-100g" sizes="60px" className={`${s.rider} ${s.r3}`} puppet="hop" />
          <Piece name="can-classic-200g" sizes="60px" className={`${s.rider} ${s.r4}`} puppet="hop" />
          <Piece name="can-peri-peri-100g" sizes="60px" className={`${s.rider} ${s.r5}`} puppet="hop" />
          <Piece name="can-pudina-200g" sizes="60px" className={`${s.rider} ${s.r6}`} puppet="hop" />
        </div>
        <p className="sr-only">{sawari.road.picture}</p>
        <div className={`sheet ${s.leader}`}>
          <h3 className={s.member}>
            <Pair {...leader.name} />
          </h3>
          <p className={`tag small ${s.with}`}>
            {cast.ridesWith} {leader.with}
          </p>
          <p className={s.about}>{leader.text}</p>
        </div>
      </div>

      <CastRail />
    </section>
  )
}

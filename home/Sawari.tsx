import { ClothTitle } from '@/carriers/Banner'
import { Said } from '@/carriers/Words'
import { sawari } from '@/content/home'
import { places } from '@/content/site'
import { CastRail } from './CastRail'
import s from './sawari.module.css'

/**
 * The sawari: everyone who comes along. A title on sand, walked into from the dunes of the section above, and
 * then the procession itself, which is too long for any window and has to be travelled sideways. All six
 * members are on the one strip, drawn to one scale and entered the same way. Nobody has a band to himself.
 */
export function Sawari() {
  return (
    <section id={places.sawari} aria-labelledby="sawari-title">
      <div className={`band grain ${s.opening}`}>
        <div className={`inner ${s.words}`}>
          <ClothTitle cloth="rain" words={sawari.banner} />
          <h2 id="sawari-title" className="title">
            <Said words={sawari.banner} />
            {sawari.title}
          </h2>
        </div>
      </div>

      <CastRail />
    </section>
  )
}

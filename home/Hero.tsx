import { WhatsAppButton } from '@/carriers/Button'
import { Pair } from '@/carriers/Words'
import { cans } from '@/content/cans'
import { hero } from '@/content/home'
import { buttons, places } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { Pic } from '@/pictures/Piece'
import s from './hero.module.css'

/** How wide a can is drawn here, for the browser to choose a file by: a little under a third of its height. */
const CAN_SIZES = '(min-width: 900px) 240px, 34vw'

/**
 * The first screen. The ground is the colour of bhujia. On the left the can's first order, the line that says
 * what the thing is, one sentence and the main button. On the right the three cans themselves, as tall as the
 * window allows: they are the best thing the brand has, so nothing on this screen is larger. The cans stand on
 * the section's lower edge, which is the edge of the table the next section is laid on.
 */
export function Hero() {
  return (
    <section id={places.top} className={`band grain ${s.hero}`} aria-labelledby="hero-title">
      <div className={`inner ${s.grid}`}>
        <div className={s.words}>
          <p className={`order ${s.order}`}>
            <span lang="hi">{hero.order.hi}</span> <span className={s.gloss}>{hero.order.en}</span>
          </p>
          <h1 id="hero-title" className="display">
            {hero.title}
          </h1>
          <p className={`lead ${s.body}`}>{hero.body}</p>
          <div className={s.actions}>
            <WhatsAppButton words={buttons.getIt} message={messages.getIt} kind="ink" />
            <a className="link" href={`#${places.cans}`}>
              <Pair {...buttons.seeCans} />
            </a>
          </div>
          <p className={s.hint}>{hero.hint}</p>
        </div>

        <div className={s.cans} role="img" aria-label={hero.picture}>
          {cans.map((can, i) => (
            <span key={can.id} className={`${s.can} ${s[`can${i}`]}`}>
              <Pic name={can.big} sizes={CAN_SIZES} alt="" className="real" priority={i === 1} />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

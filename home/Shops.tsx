import { WhatsAppButton } from '@/carriers/Button'
import { cans } from '@/content/cans'
import { shops } from '@/content/home'
import { buttons, places } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { Pic } from '@/pictures/Piece'
import s from './shops.module.css'

/** How many cans stand on the shelf: more than the widest window can hold, so the shelf always runs off both edges. */
const ON_THE_SHELF = 18
const CAN_SIZES = '(min-width: 900px) 150px, 96px'

/**
 * For shops. This is the part of the page a shopkeeper reads, and a shelf is what he is being asked for, so the
 * picture is a shelf: one plank from edge to edge of the page and past both, stocked with the three flavours in
 * both sizes, every can facing forward. The order stands large on the left, and what a shop needs to know is on
 * the right with the one button that messages us.
 */
export function Shops() {
  const row = Array.from({ length: ON_THE_SHELF }, (_, i) => {
    const can = cans[Math.floor(i / 2) % cans.length]!
    return i % 2 === 0 ? can.big : can.small
  })
  return (
    <section id={places.shops} className={`band grain on-syahi ${s.section}`} aria-labelledby="shops-title">
      <div className={`inner ${s.grid}`}>
        <p className={`order ${s.order}`} lang="hi" aria-hidden="true">
          {shops.order.hi}
        </p>
        <div className={s.words}>
          <h2 id="shops-title" className="sub">
            <span className="sr-only" lang="hi">
              {shops.order.hi}.{' '}
            </span>
            {shops.title}
          </h2>
          <div className="prose">
            {shops.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <WhatsAppButton words={buttons.stockIt} message={messages.stockIt} />
        </div>
      </div>

      <div className={s.shelf} role="img" aria-label={shops.picture}>
        <div className={s.row}>
          {row.map((name, i) => (
            <span key={i} className={`${s.can} ${name.endsWith('100g') ? s.small : ''}`}>
              <Pic name={name} sizes={CAN_SIZES} className="real" />
            </span>
          ))}
        </div>
        <i className={s.plank} aria-hidden="true" />
      </div>
    </section>
  )
}

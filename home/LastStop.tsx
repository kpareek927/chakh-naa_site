import { Ticket } from '@/carriers/Ticket'
import { Pair, RichText } from '@/carriers/Words'
import { lastStop } from '@/content/home'
import { places } from '@/content/site'
import { Piece, Stars, drawn } from '@/pictures/Piece'
import s from './last-stop.module.css'

/** One unit of the night: 2200 to the width of a wide window, 1000 to a phone's. */
const UNIT = { desk: '0.0455vw', phone: '0.1vw' }

/**
 * The stars, each [across, down, size] in units. `head` is counted from the top of the section and has to stay
 * inside its top padding, which is as little as 80 units deep on a phone and 96 on a very wide window. `foot`
 * is counted from the top of the strip the plate stands in, the lowest 640 units of the section.
 */
const STARS = {
  narrow: {
    head: [[90, 34, 9], [330, 58, 7], [560, 26, 8], [790, 54, 9], [940, 22, 7]],
    foot: [[600, 44, 7], [770, 128, 8], [900, 52, 9], [960, 236, 7], [470, 24, 6]],
  },
  wide: {
    head: [[120, 52, 10], [520, 26, 8], [960, 64, 9], [1340, 30, 9], [1760, 58, 10], [2090, 24, 8]],
    foot: [[1180, 96, 8], [1420, 310, 10], [1700, 150, 8], [1960, 430, 10], [2120, 230, 8], [1540, 530, 7], [1260, 440, 9], [1850, 580, 8]],
  },
} as const

/**
 * The last stop: night, a steel plate, and the slip. There is no banner. The journey ends at the reader's own
 * table, so the loudest thing here is the ticket, and beside it the questions people ask before they fill it
 * in. The lead opens with what people say when a procession is coming, which is all the site says about when.
 * The plate rises from the foot of the page, cut only by the page's edge, with the last strands of the rain
 * above landing on it.
 */
export function LastStop() {
  const { enquiries } = lastStop
  return (
    <section id={places.lastStop} className={`band grain on-neel ${s.section}`} aria-labelledby="last-stop-title">
      <div className={s.art} data-arrive aria-hidden="true">
        {/* Stars only where no reading can come: in the strip above the title, and at the foot beside the plate.
            A phone and a wide window count their units differently, so each has its own two handfuls. */}
        <Stars className={`${s.stars} ${s.head} ${s.narrow}`} at={STARS.narrow.head} />
        <Stars className={`${s.stars} ${s.foot} ${s.narrow}`} at={STARS.narrow.foot} />
        <Stars className={`${s.stars} ${s.head} ${s.wide}`} at={STARS.wide.head} />
        <Stars className={`${s.stars} ${s.foot} ${s.wide}`} at={STARS.wide.foot} />
        <Piece name="thali" sizes={drawn('thali', UNIT)} className={s.thali} />
        <Piece name="falling" sizes={drawn('falling', UNIT)} className={s.falling} puppet="fall" />
      </div>
      <p className="sr-only">{lastStop.picture}</p>

      <div className={`inner ${s.grid}`}>
        <div className={s.words}>
          <h2 id="last-stop-title" className="title">
            {lastStop.title}
          </h2>
          <p className="lead">
            <RichText parts={lastStop.lead} />
          </p>
        </div>

        <Ticket id={places.ticket} titleId="ticket-title" className={s.ticket} />

        <div className={s.enquiries}>
          <h3 className={s.asked}>
            <Pair {...enquiries.title} />
          </h3>
          {enquiries.asked.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

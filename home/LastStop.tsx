import { Ticket } from '@/carriers/Ticket'
import { Pair } from '@/carriers/Words'
import { lastStop } from '@/content/home'
import { places } from '@/content/site'
import { Piece, Stars, drawn } from '@/pictures/Piece'
import s from './last-stop.module.css'

/** One unit of the night: 2200 to the width of a wide window, 1000 to a phone's. */
const UNIT = { desk: '0.0455vw', phone: '0.1vw' }

/**
 * The last stop: night, a steel plate, and the slip. There is no banner. The journey ends at the reader's own
 * table, so the loudest thing here is the ticket, and beside it the questions people ask before they fill it
 * in. The plate rises from the foot of the page, cut only by the page's edge, with the last strands of the rain
 * above landing on it.
 */
export function LastStop() {
  const { enquiries } = lastStop
  return (
    <section id={places.lastStop} className={`band grain on-neel ${s.section}`} aria-labelledby="last-stop-title">
      <div className={s.art} data-arrive aria-hidden="true">
        <Stars className={s.stars} at={[[140, 120, 11], [520, 70, 8], [960, 160, 10], [1340, 90, 9], [1760, 190, 11], [2080, 420, 9], [1180, 520, 8], [90, 520, 9], [700, 300, 7], [1620, 700, 8], [2140, 880, 9], [380, 760, 7]]} />
        <Piece name="thali" sizes={drawn('thali', UNIT)} className={s.thali} />
        <Piece name="falling" sizes={drawn('falling', UNIT)} className={s.falling} puppet="fall" />
      </div>
      <p className="sr-only">{lastStop.picture}</p>

      <div className={`inner ${s.grid}`}>
        <div className={s.words}>
          <h2 id="last-stop-title" className="title">
            {lastStop.title}
          </h2>
          <p className="lead">{lastStop.body}</p>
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

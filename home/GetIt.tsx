import { WhatsAppButton } from '@/carriers/Button'
import { Pair } from '@/carriers/Words'
import { cans } from '@/content/cans'
import { getIt } from '@/content/home'
import { buttons, chrome, places, whatsapp } from '@/content/site'
import { messages, whatsappLink } from '@/content/whatsapp'
import { Pic } from '@/pictures/Piece'
import s from './get-it.module.css'

/**
 * The last section, and the last order: get it. The ground is the colour of bhujia again, as on the first
 * screen. The order is the largest lettering on the page, with the three small cans standing beside it. Under
 * it is the only thing the page asks anyone to do: message us. The number is written out, so it can be read and
 * copied without pressing anything. There is no form on the site.
 */
export function GetIt() {
  return (
    <section id={places.getIt} className={`band grain ${s.section}`} aria-labelledby="get-it-title">
      <div className={`inner ${s.top}`}>
        <h2 id="get-it-title" className={s.heading}>
          <span className={s.giant} lang="hi">
            {getIt.order.hi}
          </span>{' '}
          <span className={`title ${s.en}`}>{getIt.order.en}</span>
        </h2>
        <div className={s.cans} role="img" aria-label={getIt.picture}>
          {cans.map((can) => (
            <span key={can.id} className={s.can}>
              <Pic name={can.small} sizes="(min-width: 900px) 150px, 26vw" className="real" />
            </span>
          ))}
        </div>
      </div>
      <div className={`inner ${s.words}`}>
        <div>
          <p className="lead">{getIt.body}</p>
          <WhatsAppButton words={buttons.getIt} message={messages.getIt} kind="ink" />
        </div>
        <div className={s.aside}>
          <p className={s.number}>
            <span className={s.label}>{getIt.number}</span>{' '}
            <a href={whatsappLink(messages.getIt)} target="_blank" rel="noopener noreferrer" data-whatsapp="">
              {whatsapp.shown}
              <span className="sr-only"> ({chrome.opens})</span>
            </a>
          </p>
          <p className={s.shop}>
            <span>{getIt.shop}</span>{' '}
            <a className="link" href={whatsappLink(messages.stockIt)} target="_blank" rel="noopener noreferrer" data-whatsapp="">
              <Pair {...buttons.stockIt} />
              <span className="sr-only"> ({chrome.opens})</span>
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}

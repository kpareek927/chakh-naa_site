import type { Metadata } from 'next'
import { ClothTitle } from '@/carriers/Banner'
import { Pair, Said } from '@/carriers/Words'
import { Footer } from '@/chrome/Footer'
import { Header } from '@/chrome/Header'
import { canWords, cans } from '@/content/cans'
import { founders } from '@/content/founders'
import { flavours } from '@/content/home'
import { buttons, chrome, place, places, site, ticketForShop, titled } from '@/content/site'
import { Pic } from '@/pictures/Piece'
import s from './founders.module.css'

const title = `${founders.title.replace(/\.$/, '')} | ${site.name}`

export const metadata: Metadata = {
  title: titled(title),
  description: founders.lead,
  ...(site.url ? { alternates: { canonical: '/founders/' } } : {}),
}

/** How each portrait is cut for its window: which window, and how wide the drawing is beside the window. */
const WINDOWS = ['rani', 'pudina', 'barsaat'] as const
const PORTRAIT_SIZES = ['(min-width: 900px) 1040px, 640px', '(min-width: 900px) 1220px, 740px', '(min-width: 900px) 320px, 200px']

/**
 * The Founders page: the only place the founders are named. Three people, each pictured by the character on a
 * label, looking out of a window in that can's colour. The three windows are three shapes and the three rows
 * are set differently on purpose: this is a wall of portraits, not a row of cards. They are one size all the
 * same: no founder's portrait is larger than another's.
 */
export default function FoundersPage() {
  const main = site.selling ? buttons.getIt : buttons.meFirst
  return (
    <>
      <a className="tag skip" href="#main">
        {chrome.skip}
      </a>
      <Header page="founders" />
      <main id="main" tabIndex={-1}>
        <section className={`band grain ${s.opening}`} aria-labelledby="founders-title">
          <div className={`inner ${s.head}`}>
            <ClothTitle cloth="rain" words={founders.banner} />
            <h1 id="founders-title" className="display">
              <Said words={founders.banner} />
              {founders.title}
            </h1>
            <p className="lead">{founders.lead}</p>
          </div>
        </section>

        <section className={`band ${s.people}`} aria-label={founders.title}>
          <ul className={`inner ${s.list}`}>
            {founders.people.map((person, i) => {
              const can = cans.find((each) => each.name.en === person.can)!
              return (
                <li key={person.name} className={`${s.person} ${s[`p${i}`]}`}>
                  <div className={`${s.window} ${s[WINDOWS[i]!]}`}>
                    <Pic name={person.piece} sizes={PORTRAIT_SIZES[i]!} alt={person.picture} />
                  </div>
                  <div className={s.words}>
                    <h2 className={s.name}>{person.name}</h2>
                    <div className={s.their}>
                      <Pic name={can.small} sizes="72px" alt={canWords.label(can.name.en, flavours.weights.small)} className={`real ${s.can}`} />
                      <p className={s.on}>{founders.on(person.can, person.as)}</p>
                    </div>
                    {person.note ? <p className={s.note}>{person.note}</p> : null}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={`band grain ${s.why}`} aria-labelledby="why-title">
          <div className={`inner ${s.whyGrid}`}>
            <h2 id="why-title" className="title">
              {founders.why.title}
            </h2>
            <div className="prose">
              {founders.why.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        <section className={`band grain ${s.close}`} aria-labelledby="close-title">
          <div className={`inner ${s.closeGrid}`}>
            <div>
              <h2 id="close-title" className="title">
                {founders.close.title}
              </h2>
              <p className="lead">{founders.close.body}</p>
            </div>
            <div className={s.actions}>
              <a className="btn main" href={place(places.ticket, 'founders')}>
                <Pair {...main} />
              </a>
              <a className="btn second" href={ticketForShop('founders')}>
                <Pair {...buttons.stockIt} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer page="founders" />
    </>
  )
}

'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { ClothTitle } from '@/carriers/Banner'
import { Pair, Said } from '@/carriers/Words'
import { canWords, cans, type CanId } from '@/content/cans'
import { postOf } from '@/content/cast'
import { flavours } from '@/content/home'
import { buttons, places, site } from '@/content/site'
import { Pic, Piece, drawn } from '@/pictures/Piece'
import s from './flavours.module.css'

const CAN_SIZES = '(min-width: 900px) 170px, 110px'
/** The loose things in each flavour's sky are drawn at their own size: one unit is one pixel. */
const LOOSE = { desk: '1px', phone: '0.7px' }

/**
 * The shop window: the three who ride. Three flavours, one at a time: choosing one changes the cans on the
 * shelf, the sheet beside them and the colour of the whole section, in one step. The cans are the largest real
 * things on the site. A sheet says how the flavour eats, who in the procession travels with it, and what it
 * goes on, and nothing else.
 *
 * The three names are tabs, so the arrow keys move between them. With script off the tabs are not shown and
 * all three sheets are, one under another. That is why a sheet that is not chosen is marked `data-off` and not
 * `hidden`: Tailwind hides `hidden` things with a rule nothing later can undo.
 */
export function Flavours() {
  const [at, setAt] = useState<CanId>(cans[0].id)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const main = site.selling ? buttons.getIt : buttons.meFirst

  function onKey(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = cans.length - 1
    const next =
      event.key === 'ArrowRight' ? (i === last ? 0 : i + 1)
      : event.key === 'ArrowLeft' ? (i === 0 ? last : i - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : -1
    if (next < 0) return
    event.preventDefault()
    setAt(cans[next]!.id)
    tabs.current[next]?.focus()
  }

  return (
    <section id={places.cans} className={`band grain ${s.section}`} data-flavour={at} aria-labelledby="cans-title">
      {/* each flavour's own sky, low down: only the chosen one's is shown */}
      <div className={s.sky} aria-hidden="true">
        <Piece name="kite-green" sizes={drawn('kite-green', LOOSE)} className={`${s.loose} ${s.periB}`} puppet="sway" />
        <Piece name="flowers-two" sizes={drawn('flowers-two', LOOSE)} className={`${s.loose} ${s.pudinaC}`} puppet="sway" />
        <Piece name="bolt" sizes={drawn('bolt', LOOSE)} className={`${s.loose} ${s.classicB}`} />
      </div>

      <div className={`inner ${s.grid}`}>
        <header className={s.head}>
          <div className={s.top}>
            <ClothTitle cloth="rain" words={flavours.banner} />
            {/* and high up, beside the banner. What flies here is hung from the banner's own row and not from
                the section, so however the row moves it cannot come down into the title under it. */}
            <span className={s.perch} aria-hidden="true">
              <Piece name="kite-yellow" sizes={drawn('kite-yellow', LOOSE)} className={`${s.loose} ${s.periA}`} puppet="sway" />
              <Piece name="crane" sizes={drawn('crane', LOOSE)} className={`${s.loose} ${s.pudinaA}`} puppet="sway" />
              <Piece name="cloud-big" sizes={drawn('cloud-big', LOOSE)} className={`${s.loose} ${s.pudinaB}`} />
              <Piece name="cloud-small" sizes={drawn('cloud-small', LOOSE)} className={`${s.loose} ${s.classicA}`} />
              <Piece name="cloud-big" sizes={drawn('cloud-big', LOOSE)} className={`${s.loose} ${s.classicC}`} />
            </span>
          </div>
          <h2 id="cans-title" className="title">
            <Said words={flavours.banner} />
            {flavours.title}
          </h2>
        </header>

        <div className={`${s.tabs} needs-script`} role="tablist" aria-label={flavours.choose}>
          {cans.map((can, i) => (
            <button
              key={can.id}
              ref={(node) => {
                tabs.current[i] = node
              }}
              type="button"
              role="tab"
              id={`tab-${can.id}`}
              className={`tag ${s.tab}`}
              aria-selected={at === can.id}
              aria-controls={`flavour-${can.id}`}
              tabIndex={at === can.id ? 0 : -1}
              onClick={() => setAt(can.id)}
              onKeyDown={(event) => onKey(event, i)}
            >
              <Pair {...can.name} />
            </button>
          ))}
        </div>

        {/* the shelf: every flavour's two cans stand in the same place, and only the chosen pair shows */}
        <div className={s.stage} data-arrive>
          <div className={s.pairs}>
            {cans.map((can) => (
              <div key={can.id} className={s.pair} data-shown={at === can.id ? '' : undefined} aria-hidden={at !== can.id}>
                <span className={s.big} data-puppet="hop">
                  <Pic name={can.big} sizes={CAN_SIZES} alt={canWords.label(can.name.en, flavours.weights.big)} className="real" />
                </span>
                <span className={s.small} data-puppet="hop">
                  <Pic name={can.small} sizes={CAN_SIZES} alt={canWords.label(can.name.en, flavours.weights.small)} className="real" />
                </span>
              </div>
            ))}
          </div>
          <div className={s.shelf} aria-hidden="true" />
          <div className={s.weights} aria-hidden="true">
            <span className="tag small">{flavours.weights.big}</span>
            <span className="tag small">{flavours.weights.small}</span>
          </div>
        </div>

        <div className={s.sheets}>
          {cans.map((can) => (
            <div
              key={can.id}
              role="tabpanel"
              id={`flavour-${can.id}`}
              aria-labelledby={`tab-${can.id}`}
              className={`sheet ${s.sheet}`}
              data-off={at === can.id ? undefined : ''}
            >
              <h3 className={s.name}>
                <Pair {...can.name} />
              </h3>
              <p className={s.note}>{can.note}</p>
              <p className={`tag small ${s.escort}`}>
                {flavours.with} the {postOf(can.escort).en.toLowerCase()}
              </p>
              <p className={s.on}>
                <b>{flavours.on}</b> {can.on}.
              </p>
              <a className="btn main" href={`#${places.ticket}`}>
                <Pair {...main} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

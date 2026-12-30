import { WhatsAppButton } from '@/carriers/Button'
import { canWords, cans, weights } from '@/content/cans'
import { buttons, places } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { Piece } from '@/pictures/Piece'
import type { PieceName } from '@/pictures/register'
import s from './scenes.module.css'

type Can = (typeof cans)[number]

/** How wide a can is drawn in a scene: about an eighth of a wide window, and a little over a quarter of a phone. */
const CAN_SIZES = '(min-width: 900px) 13vw, 28vw'

/** A flavour's name, what its label shows, how it eats, its two weights, and the button that asks for it. */
function Words({ can, className = '' }: { can: Can; className?: string }) {
  return (
    <div className={`${s.words} ${className}`}>
      <h2 id={`${can.id}-title`} className={s.name}>
        <span lang="hi">{can.name.hi}</span> <span className={s.en}>{can.name.en}</span>
      </h2>
      <p className={`sub ${s.line}`}>{can.scene}</p>
      <p className={s.note}>
        <span>{can.note}</span> <span>{weights.both}.</span>
      </p>
      <WhatsAppButton words={buttons.getIt} message={messages.flavour(can.name.en)} />
    </div>
  )
}

/** A flavour's two cans, placed in its picture. The section's stylesheet says where each one stands. */
function Cans({ can }: { can: Can }) {
  const each: [PieceName, string, string | undefined][] = [
    [can.big, weights.big, s.big],
    [can.small, weights.small, s.small],
  ]
  return (
    <>
      {each.map(([name, weight, place]) => (
        <Piece key={name} name={name} sizes={CAN_SIZES} alt={canWords.label(can.name.en, weight)} className={`${s.can} ${place}`} />
      ))}
    </>
  )
}

/**
 * The three cans, one scene each, one after another. Every scene is the painting from that can's label, shown
 * as wide as the window, on the label's own colour, with the flavour's two cans standing in it. In each of them
 * something ordinary has turned out to be bhujia: a moustache, a tiger's drink, the rain. Nothing on the page
 * says that this is the idea. The three scenes say it.
 *
 * The three are the same size and get the same words, but no two are laid out alike, because no two paintings
 * are the same shape: a face that fills the width, a tiger lying along the foot of the page, and a sky that
 * runs from a cloud down to a city.
 */
export function Scenes() {
  const [peri, pudina, classic] = cans
  return (
    <div id={places.cans}>
      <section id={peri.id} className={`band grain ${s.scene} ${s.peri}`} aria-labelledby={`${peri.id}-title`}>
        <Words can={peri} />
        <div className={`art ${s.art}`}>
          <Piece name="moustache-man" sizes="(min-width: 900px) 100vw, 150vw" className={s.painting} />
          <Cans can={peri} />
        </div>
        <p className="sr-only">{peri.picture}</p>
      </section>

      <section id={pudina.id} className={`band grain ${s.scene} ${s.pudina}`} aria-labelledby={`${pudina.id}-title`}>
        <Words can={pudina} />
        <div className={`art ${s.art}`} data-arrive>
          <Piece name="crane" sizes="9vw" className={`${s.crane} ${s.craneA}`} puppet="sway" />
          <Piece name="crane" sizes="7vw" className={`${s.crane} ${s.craneB}`} puppet="sway" />
          <Piece name="tiger" sizes="(min-width: 900px) 100vw, max(100vw, 820px)" className={s.painting} />
          <Piece name="flowers-two" sizes="10vw" className={s.flowers} puppet="sway" />
          <Cans can={pudina} />
        </div>
        <p className="sr-only">{pudina.picture}</p>
      </section>

      <section id={classic.id} className={`band ${s.scene} ${s.classic}`} aria-labelledby={`${classic.id}-title`}>
        <div className={`on-neel ${s.cloud}`}>
          <Words can={classic} />
        </div>
        <div className={`art ${s.art}`} data-arrive>
          <i className={s.wall} aria-hidden="true" />
          <Piece name="rain-city" sizes="(min-width: 900px) 100vw, 119vw" className={s.painting} />
          <Piece name="rain" sizes="(min-width: 900px) 100vw, 165vw" className={s.rain} puppet="fall" />
          <Piece name="cloud-band" sizes="(min-width: 900px) 103vw, 174vw" className={s.cloudBand} />
          <Piece name="bolt" sizes="(min-width: 900px) 4vw, 7vw" className={s.boltA} />
          <Piece name="bolt" sizes="(min-width: 900px) 4vw, 7vw" className={s.boltB} />
          <Cans can={classic} />
        </div>
        <p className="sr-only">{classic.picture}</p>
      </section>
    </div>
  )
}

'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { WhatsAppButton } from '@/carriers/Button'
import { cans, canWords, weights } from '@/content/cans'
import { hero } from '@/content/home'
import { buttons } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { Pic } from '@/pictures/Piece'
import type { PieceName } from '@/pictures/register'
import { PourLayer } from './parts'
import { SHAPES } from './shapes'
import { startTake } from './take'
import { screens } from './timeline'
import s from './film.module.css'

/**
 * The homepage as one take. Scrolling pours a can. The heap rises until the screen is all bhujia, and then the
 * bhujia settles into the bhujia that was already painted in the next flavour's picture: it turns out to be a
 * man's moustache, what a tiger is tipping into his mouth, or rain. Nothing on the page says so. The visitor
 * finds it.
 *
 * Everything that moves is a function of how far the page has been scrolled, so the film runs backwards as well
 * as forwards and stops when the finger stops.
 *
 * Each world's can is set down beside its name. It is a real thing and the painting is a drawing, so it is
 * never stood on anything in the painting: it belongs with the words.
 *
 * With script off, or for a visitor who has asked for less motion, the same scenes stand one under another at
 * rest, each with its own can.
 */

type World = {
  id: (typeof cans)[number]['id']
  painting: PieceName
  /** how the mass closes in: higher spends longer near the paint (see standOff) */
  power: number
  /** how wide the painting is drawn at its closest, for the browser to choose a file by */
  sizes: string
  ground: string
}
const WORLDS: readonly World[] = [
  { id: 'peri-peri', painting: 'moustache-man', power: 1.7, sizes: '(min-width: 900px) 170vw, 190vw', ground: s.peri ?? '' },
  { id: 'pudina', painting: 'tiger', power: 1.7, sizes: '(min-width: 900px) 240vw, 270vw', ground: s.pudina ?? '' },
  { id: 'classic', painting: 'rain-scene', power: 3, sizes: '(min-width: 900px) 112vw, 200vw', ground: s.classic ?? '' },
]
const SCREENS = screens(WORLDS.length)

export function Film() {
  const film = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = film.current
    if (!root) return
    return startTake(root, {
      acts: WORLDS.map((world, label) => ({ id: world.id, label, power: world.power, camera: true })),
      shapes: SHAPES,
    })
  }, [])

  return (
    <div className={s.film} ref={film} style={{ '--screens': SCREENS } as CSSProperties}>
      <div className={s.stage} data-stage>
        <section className={`${s.scene} ${s.top}`} data-scene="top" id="top" aria-labelledby="top-title">
          <div className={s.opening}>
            <p className={s.order}>
              <span lang="hi">{hero.order.hi}</span> <span className={s.gloss}>{hero.order.en}</span>
            </p>
            <h1 id="top-title" className={s.title}>
              {hero.title}
            </h1>
            <p className={s.body}>{hero.body}</p>
            <div className={s.actions}>
              <WhatsAppButton words={buttons.getIt} message={messages.getIt} kind="ink" />
              <span className={s.hint}>{hero.hint}</span>
            </div>
          </div>
          <div className={s.ownCan} data-own>
            <Pic name="can-peri-peri-200g" sizes="(min-width: 900px) 30vw, 46vw" alt={canWords.label('Peri Peri', weights.big)} priority />
          </div>
        </section>

        {WORLDS.map((world) => {
          const flavour = cans.find((c) => c.id === world.id)
          if (!flavour) return null
          return (
            <section key={world.id} className={`${s.scene} ${world.ground}`} data-scene={world.id} data-act id={world.id} aria-labelledby={`${world.id}-name`}>
              <div className={s.cam} data-cam data-shot={world.painting}>
                <Pic name={world.painting} sizes={world.sizes} />
              </div>
              <p className="sr-only">{flavour.picture}</p>
              <div className={s.words} data-words>
                <div className={s.stand} data-own>
                  <Pic name={flavour.big} sizes="(min-width: 900px) 9vw, 16vw" alt={canWords.label(flavour.name.en, weights.big)} />
                </div>
                <div className={s.said}>
                  <h2 id={`${world.id}-name`} className={s.name}>
                    <span lang="hi" className={s.hi}>
                      {flavour.name.hi}
                    </span>{' '}
                    <span className={s.gloss}>{flavour.name.en}</span>
                  </h2>
                  <p className={s.lore}>{flavour.lore}</p>
                  <WhatsAppButton words={buttons.getIt} message={messages.flavour(flavour.name.en)} />
                </div>
              </div>
            </section>
          )
        })}

        <PourLayer labels={WORLDS.map((world) => cans.find((c) => c.id === world.id)?.big ?? 'can-peri-peri-200g')} />
      </div>
    </div>
  )
}

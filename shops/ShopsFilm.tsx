'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { WhatsAppButton } from '@/carriers/Button'
import { canWords, cans, weights } from '@/content/cans'
import { hero } from '@/content/home'
import { shops } from '@/content/pages'
import { buttons } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { PourLayer } from '@/film/parts'
import { SHAPES } from '@/film/shapes'
import { startTake } from '@/film/take'
import { screens } from '@/film/timeline'
import { Pic } from '@/pictures/Piece'
import s from '@/film/film.module.css'
import p from './shops.module.css'

/**
 * The stack, from the top row down: which flavour each can is. Short cans are piled on four tall ones, the way
 * a shop builds a display. The flavours are dealt so that no can stands beside or on its own kind.
 */
const ROWS: readonly (readonly [size: 'small' | 'big', flavour: number])[][] = [
  [['small', 2]],
  [['small', 0], ['small', 1]],
  [['small', 1], ['small', 2], ['small', 0]],
  [['big', 0], ['big', 1], ['big', 2], ['big', 0]],
]

/**
 * For shops. One pour, and the bhujia settles into a stack of cans: a shop's display. The page says what a can
 * does on a shelf that a packet cannot, and its button is Stock it.
 */
export function ShopsFilm() {
  const film = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = film.current
    if (!root) return
    return startTake(root, { acts: [{ id: 'stack', label: 0, power: 2 }], shapes: SHAPES })
  }, [])

  return (
    <div className={s.film} ref={film} style={{ '--screens': screens(1) } as CSSProperties}>
      <div className={s.stage} data-stage>
        <section className={`${s.scene} ${s.top}`} data-scene="top" id="top" aria-labelledby="page-title">
          <div className={s.opening}>
            <p className={s.order}>
              <span lang="hi">{shops.order.hi}</span> <span className={s.gloss}>{shops.order.en}</span>
            </p>
            <h1 id="page-title" className={`${s.title} ${s.long}`}>
              {shops.title}
            </h1>
            <div className={s.actions}>
              <WhatsAppButton words={buttons.stockIt} message={messages.stockIt} kind="ink" />
              <span className={s.hint}>{hero.hint}</span>
            </div>
          </div>
          <div className={s.ownCan} data-own>
            <Pic name="can-pudina-200g" sizes="(min-width: 900px) 30vw, 46vw" alt={canWords.label('Pudina', weights.big)} priority />
          </div>
        </section>

        <section className={`${s.scene} ${p.shop}`} data-scene="stack" data-act aria-labelledby="stack-title">
          <div className={p.stack} role="img" aria-label={shops.picture}>
            {ROWS.map((row, r) => (
              <div key={r} className={p.row}>
                {row.map(([size, flavour], i) => {
                  const can = cans[flavour]
                  return can ? (
                    <span key={i} className={`${p.can} ${size === 'big' ? p.big : p.small}`} data-shot={size === 'big' ? 'can-200g' : 'can-100g'}>
                      <Pic name={size === 'big' ? can.big : can.small} sizes="(min-width: 900px) 9vw, 15vw" />
                    </span>
                  ) : null
                })}
              </div>
            ))}
          </div>
          <div className={p.pitch} data-words>
            <h2 id="stack-title" className={p.claim}>
              {shops.body[0]}
            </h2>
            <p className={p.terms}>{shops.body[1]}</p>
            <WhatsAppButton words={buttons.stockIt} message={messages.stockIt} kind="ink" />
          </div>
        </section>

        <PourLayer labels={['can-pudina-200g']} />
      </div>
    </div>
  )
}

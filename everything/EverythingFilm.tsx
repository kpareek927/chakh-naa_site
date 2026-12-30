'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { WhatsAppButton } from '@/carriers/Button'
import { canWords, weights } from '@/content/cans'
import { hero } from '@/content/home'
import { everything } from '@/content/pages'
import { buttons } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { PourLayer } from '@/film/parts'
import { sprinkleScreens, startSprinkle } from '@/film/sprinkle'
import { Pic } from '@/pictures/Piece'
import s from '@/film/film.module.css'
import p from './everything.module.css'

/**
 * On everything. The dishes are a list with a can standing beside it, and scrolling walks the can down the
 * list: a little bhujia lands on the top line of each word and stays there. The last thing on the list is not a
 * dish, and gets none.
 */
export function EverythingFilm() {
  const film = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = film.current
    if (!root) return
    return startSprinkle(root)
  }, [])

  return (
    <div className={`${s.film} ${p.film}`} ref={film} style={{ '--screens': sprinkleScreens(everything.dishes.length) } as CSSProperties}>
      <div className={s.stage} data-stage>
        <section className={`${s.scene} ${p.night}`} data-scene="top" id="top" aria-labelledby="page-title">
          <canvas className={p.heaps} data-heaps aria-hidden="true" />
          <div className={p.head}>
            <p className={s.order}>
              <span lang="hi">{everything.order.hi}</span>
            </p>
            <h1 id="page-title" className={`${s.title} ${s.long}`}>
              {everything.order.en}
            </h1>
            <p className={`${s.hint} ${p.hint}`}>{hero.hint}</p>
          </div>
          <ol className={p.dishes}>
            {everything.dishes.map((dish) => (
              <li key={dish.en} className={p.dish} data-dish>
                <span className={p.word} lang="hi" data-word>
                  {dish.hi}
                </span>{' '}
                <span className={p.en}>{dish.en}</span>
              </li>
            ))}
          </ol>
          <div className={p.last} data-last>
            <p className={p.mouth}>
              <span className={p.word} lang="hi">
                {everything.last.hi}
              </span>{' '}
              <span className={p.en}>{everything.last.en}</span>
            </p>
            <WhatsAppButton words={buttons.getIt} message={messages.getIt} />
          </div>
          <div className={p.own} data-own>
            <Pic name="can-peri-peri-200g" sizes="(min-width: 900px) 20vw, 34vw" alt={canWords.label('Peri Peri', weights.big)} />
          </div>
        </section>

        <PourLayer labels={['can-peri-peri-200g']} />
      </div>
    </div>
  )
}

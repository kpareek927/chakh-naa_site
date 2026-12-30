'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { WhatsAppButton } from '@/carriers/Button'
import { Stamp } from '@/carriers/Stamp'
import { canWords, weights } from '@/content/cans'
import { hero } from '@/content/home'
import { bikaner } from '@/content/pages'
import { buttons, site } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { PourLayer } from '@/film/parts'
import { SHAPES } from '@/film/shapes'
import { startTake } from '@/film/take'
import { screens } from '@/film/timeline'
import { Pic } from '@/pictures/Piece'
import s from '@/film/film.module.css'
import p from './bikaner.module.css'

/**
 * Bikaner. The Classic can pours, and the bhujia settles into a year: the one Bikaner gives for its first
 * bhujia. The year is the picture. One sentence under it says whose claim it is.
 */
export function BikanerFilm() {
  const film = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = film.current
    if (!root) return
    return startTake(root, { acts: [{ id: 'year', label: 0 }], shapes: SHAPES })
  }, [])

  return (
    <div className={s.film} ref={film} style={{ '--screens': screens(1) } as CSSProperties}>
      <div className={s.stage} data-stage>
        <section className={`${s.scene} ${s.top}`} data-scene="top" id="top" aria-labelledby="page-title">
          <div className={s.opening}>
            <p className={s.order}>
              <span lang="hi">{bikaner.order.hi}</span> <span className={s.gloss}>{bikaner.order.en}</span>
            </p>
            <h1 id="page-title" className={`${s.title} ${s.long}`}>
              {bikaner.title}
            </h1>
            <div className={s.actions}>
              <WhatsAppButton words={buttons.getIt} message={messages.flavour('Classic')} kind="ink" />
              <span className={s.hint}>{hero.hint}</span>
            </div>
          </div>
          <div className={s.ownCan} data-own>
            <Pic name="can-classic-200g" sizes="(min-width: 900px) 30vw, 46vw" alt={canWords.label('Classic', weights.big)} priority />
          </div>
        </section>

        <section className={`${s.scene} ${p.year}`} data-scene="year" data-act aria-labelledby="year">
          <h2 id="year" className={p.number} data-shot="made-1877">
            <Pic name="made-1877" sizes="(min-width: 900px) 78vw, 92vw" alt={bikaner.year} />
          </h2>
          <div className={p.told} data-words>
            {bikaner.body.map((line) => (
              <p key={line} className={p.line}>
                {line}
              </p>
            ))}
          </div>
          <div className={p.stamp} data-words>
            <Stamp top={site.stamp.top} mid={site.stamp.mid} ink="syahi" />
          </div>
        </section>

        <PourLayer labels={['can-classic-200g']} />
      </div>
    </div>
  )
}

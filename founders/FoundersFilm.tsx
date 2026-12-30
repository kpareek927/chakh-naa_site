'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { WhatsAppButton } from '@/carriers/Button'
import { canWords, weights } from '@/content/cans'
import { hero } from '@/content/home'
import { founders } from '@/content/pages'
import { buttons } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { PourLayer } from '@/film/parts'
import { SHAPES } from '@/film/shapes'
import { startTake } from '@/film/take'
import { screens } from '@/film/timeline'
import { Pic } from '@/pictures/Piece'
import s from '@/film/film.module.css'
import p from './founders.module.css'

/** How each portrait is cut: its panel's ground, its cut, and how wide the painting is drawn for a file to be chosen by. */
const CUTS = [
  { ground: p.rani, cut: p.koustubh, sizes: '(min-width: 900px) 96vw, 165vw' },
  { ground: p.pudina, cut: p.sameer, sizes: '(min-width: 900px) 120vw, 205vw' },
  { ground: p.barsaat, cut: p.deepanshu, sizes: '(min-width: 900px) 114vw, 175vw' },
] as const

/**
 * Founders. One pour, and the bhujia settles into three portraits at once: the three figures from the labels,
 * side by side at one size, each with a name and one line. It is the only place the three are seen together.
 */
export function FoundersFilm() {
  const film = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = film.current
    if (!root) return
    return startTake(root, { acts: [{ id: 'three', label: 0, power: 2.2 }], shapes: SHAPES })
  }, [])

  return (
    <div className={s.film} ref={film} style={{ '--screens': screens(1) } as CSSProperties}>
      <div className={s.stage} data-stage>
        <section className={`${s.scene} ${s.top}`} data-scene="top" id="top" aria-labelledby="page-title">
          <div className={s.opening}>
            <p className={s.order}>
              <span lang="hi">{founders.order.hi}</span>
            </p>
            <h1 id="page-title" className={`${s.title} ${s.long}`}>
              {founders.title}
            </h1>
            <p className={s.body}>{founders.lead}</p>
            <div className={s.actions}>
              <WhatsAppButton words={buttons.getIt} message={messages.getIt} kind="ink" />
              <span className={s.hint}>{hero.hint}</span>
            </div>
          </div>
          <div className={s.ownCan} data-own>
            <Pic name="can-peri-peri-200g" sizes="(min-width: 900px) 30vw, 46vw" alt={canWords.label('Peri Peri', weights.big)} priority />
          </div>
        </section>

        <section className={`${s.scene} ${p.three}`} data-scene="three" data-act aria-label={founders.title}>
          {founders.people.map((who, i) => (
            <div key={who.name} className={`${p.panel} ${CUTS[i]?.ground ?? ''}`} data-clip data-founder={who.name}>
              <div className={`${p.portrait} ${CUTS[i]?.cut ?? ''}`} data-shot={who.piece}>
                <Pic name={who.piece} sizes={CUTS[i]?.sizes ?? '100vw'} alt={who.picture} />
              </div>
              <div className={p.caption} data-words>
                <h2 className={p.who}>{who.name}</h2>
                <p className={p.lore}>{who.lore}</p>
              </div>
            </div>
          ))}
        </section>

        <PourLayer labels={['can-peri-peri-200g']} />
      </div>
    </div>
  )
}

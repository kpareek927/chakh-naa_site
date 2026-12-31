'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { WhatsAppButton } from '@/carriers/Button'
import { canWords, cans, weights } from '@/content/cans'
import { hero } from '@/content/home'
import { theCans } from '@/content/pages'
import { buttons } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { fitTo, type Box } from '@/film/cover'
import { FOCUS, focusAt, focusRest, focusScreens, standAside } from '@/film/focus'
import { PourLayer } from '@/film/parts'
import { SHAPES } from '@/film/shapes'
import { startTake } from '@/film/take'
import { LEAD, LEN, lerp, restAt, screens } from '@/film/timeline'
import { Pic } from '@/pictures/Piece'
import s from '@/film/film.module.css'
import p from './cans.module.css'

/** Screens after the page's one pour: the line-up rests, then each flavour comes forward. */
const AFTER = FOCUS.start + focusScreens(cans.length) - LEN

/**
 * The cans. One pour, and the bhujia settles into the cans themselves: all six in a row, each flavour tall and
 * short. Then each flavour is brought forward in turn, on its own ground, with its name, what it is, its two
 * sizes and its button.
 */
export function CansFilm() {
  const film = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = film.current
    if (!root) return
    const scene = root.querySelector<HTMLElement>('[data-scene="line-up"]')
    const row = root.querySelector<HTMLElement>('[data-row]')
    const pairs = [...root.querySelectorAll<HTMLElement>('[data-pair]')]
    const entries = [...root.querySelectorAll<HTMLElement>('[data-entry]:not([data-entry="-1"])')]
    if (!scene || !row || pairs.length !== cans.length) return
    type Move = { scale: number; x: number; y: number }
    const STILL: Move = { scale: 1, x: 0, y: 0 }
    let forward: Move[] = []
    let asides: { before: number; after: number }[] = []

    return startTake(root, {
      acts: [{ id: 'line-up', label: 0, power: 2 }],
      shapes: SHAPES,
      reset: () => {
        row.style.transform = ''
        for (const pair of pairs) pair.style.transform = ''
      },
      measured: ({ W, H, rel }) => {
        // the stylesheet says whether the words are beside the cans or over them; the cans get the room that is left
        const beside = getComputedStyle(scene).getPropertyValue('--beside').trim() === '1'
        const words = entries.map(rel)
        const clearOf = Math.max(...words.map((box) => box.x + box.w)) + W * 0.02
        const under = Math.max(...words.map((box) => box.y + box.h)) + H * 0.02
        const at = rel(row)
        forward = pairs.map((pair) => {
          const tall = pair.querySelector<HTMLElement>('[data-shot="can-200g"]')
          const both = rel(pair)
          const one = tall ? rel(tall) : both
          // where the pair stands in the row, measured from the row's own corner: the row is scaled about it
          const box: Box = { x: both.x - at.x, y: one.y - at.y, w: both.w, h: one.h }
          const [foot, girth] = [H * (beside ? 0.965 : 0.975), box.w / box.h]
          const h = beside ? Math.min(H * 0.8, (W * 0.98 - clearOf) / girth) : Math.min(H * 0.5, foot - under)
          const middle = beside ? Math.min(W * 0.98 - (h * girth) / 2, Math.max(W * 0.7, clearOf + (h * girth) / 2)) : W * 0.5
          const to = fitTo(box, { middle, foot, h })
          return { scale: to.scale, x: to.x - at.x, y: to.y - at.y }
        })
        const boxes = pairs.map((pair) => ({ x: rel(pair).x - at.x, w: rel(pair).w }))
        asides = forward.map((move, k) => standAside(boxes, k, { scale: move.scale, x: at.x + move.x }, W))
      },
      extra: ({ t }) => {
        const { from, to, mix } = focusAt(t - LEAD, cans.length)
        const a = forward[from] ?? STILL
        const b = forward[to] ?? STILL
        const scale = lerp(a.scale, b.scale, mix)
        row.style.transform = from === to && to < 0 ? '' : `translate(${lerp(a.x, b.x, mix).toFixed(1)}px, ${lerp(a.y, b.y, mix).toFixed(1)}px) scale(${scale.toFixed(4)})`
        // the flavours that are not forward stand aside, just off both edges of the stage
        const aside = (state: number, i: number) => (state < 0 || i === state ? 0 : (asides[state]?.[i < state ? 'before' : 'after'] ?? 0))
        pairs.forEach((pair, i) => {
          const x = lerp(aside(from, i), aside(to, i), mix)
          pair.style.transform = Math.abs(x) < 0.5 ? '' : `translateX(${x.toFixed(1)}px)`
        })
        // the ground changes at the middle of the move, and the words are there once the cans have arrived
        scene.dataset.ground = String(mix < 0.5 ? from : to)
        scene.dataset.said = mix > FOCUS.words ? String(to) : 'none'
      },
      seenAt: (target) => {
        const entry = target.closest<HTMLElement>('[data-entry]')
        if (!entry) return null
        const k = Number(entry.dataset.entry)
        if (scene.dataset.said === String(k) && 'rest' in scene.dataset) return null
        return k < 0 ? restAt(0) : LEAD + focusRest(k)
      },
    })
  }, [])

  return (
    <div className={s.film} ref={film} style={{ '--screens': screens(1, AFTER) } as CSSProperties}>
      <div className={s.stage} data-stage>
        <section className={`${s.scene} ${s.top}`} data-scene="top" id="top" aria-labelledby="page-title">
          <div className={s.opening}>
            <p className={s.order}>
              <span lang="hi">{theCans.order.hi}</span> <span className={s.gloss}>{theCans.order.en}</span>
            </p>
            <h1 id="page-title" className={`${s.title} ${s.long}`}>
              {theCans.title}
            </h1>
            <p className={s.body}>
              {theCans.body} {theCans.excused.en}
            </p>
            <div className={s.actions}>
              <WhatsAppButton words={buttons.getIt} message={messages.getIt} kind="ink" />
              <span className={s.hint}>{hero.hint}</span>
            </div>
          </div>
          <div className={s.ownCan} data-own>
            <Pic name="can-peri-peri-200g" sizes="(min-width: 900px) 30vw, 46vw" alt={canWords.label('Peri Peri', weights.big)} priority />
          </div>
        </section>

        <section className={`${s.scene} ${p.lineUp}`} data-scene="line-up" data-act data-ground="-1" data-said="-1" aria-label={theCans.lineUp}>
          <div className={p.row} data-row role="img" aria-label={theCans.picture}>
            {cans.map((can) => (
              <span key={can.id} className={p.pair} data-pair>
                <span className={`${p.can} ${p.big}`} data-shot="can-200g">
                  <Pic name={can.big} sizes="(min-width: 900px) 28vw, 34vw" />
                </span>
                <span className={`${p.can} ${p.small}`} data-shot="can-100g">
                  <Pic name={can.small} sizes="(min-width: 900px) 28vw, 34vw" />
                </span>
              </span>
            ))}
          </div>
          <div className={`${p.entry} ${p.lead}`} data-entry="-1" data-words>
            <h2 className={p.count}>{theCans.lineUp}</h2>
            <p className={p.weights}>{weights.both}.</p>
          </div>
          {cans.map((can, k) => (
            <div key={can.id} className={p.entry} data-entry={k} data-words>
              <h2 className={p.name}>
                <span lang="hi">{can.name.hi}</span> <span className={s.gloss}>{can.name.en}</span>
              </h2>
              <p className={p.note}>{can.note}</p>
              <p className={p.weights}>{weights.both}.</p>
              <WhatsAppButton words={buttons.getIt} message={messages.flavour(can.name.en)} kind={can.id === 'peri-peri' ? 'main' : 'ink'} />
            </div>
          ))}
        </section>

        <PourLayer labels={['can-peri-peri-200g']} />
      </div>
    </div>
  )
}

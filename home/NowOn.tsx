'use client'

import { useEffect, useState } from 'react'
import { Pair } from '@/carriers/Words'
import { hero } from '@/content/home'
import s from './hero.module.css'

/** How long the board shows one thing before it turns to the next. */
const STAY_MS = 2100

/**
 * The board at the foot of the first screen: what the bhujia is on at the moment. It turns from one thing to the
 * next like the board outside a cinema. It is decoration for the eye: a screen reader is given the whole list
 * once, as a sentence, and with motion turned down the board stays on its first line.
 */
export function NowOn() {
  const { label, on, all } = hero.board
  const [at, setAt] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setAt((now) => (now + 1) % on.length), STAY_MS)
    return () => window.clearInterval(timer)
  }, [on.length])

  const now = on[at]!
  return (
    <div className={s.board}>
      <p className="sr-only">{all}</p>
      <span className={s.label} aria-hidden="true">
        <Pair {...label} />
      </span>
      <span className={s.flap} key={at} aria-hidden="true">
        <Pair {...now} />
      </span>
      <ul className={s.rest} aria-hidden="true">
        {on.map((each, i) => (
          <li key={each.en} data-now={i === at ? '' : undefined}>
            {each.en}
          </li>
        ))}
      </ul>
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { Pair } from '@/carriers/Words'
import { hero } from '@/content/home'
import s from './hero.module.css'

/** How long the board shows a stop before it turns to the next. */
const STAY_MS = 2100

/**
 * The board at the foot of the first screen. The procession's stops are the things bhujia gets poured on, and
 * the board turns from one to the next like a platform indicator. It is decoration for the eye: a screen
 * reader is given the whole list once, as a sentence, and with motion turned down the board stays on its first
 * stop.
 */
export function NextStop() {
  const { label, stops, all } = hero.nextStop
  const [at, setAt] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setAt((now) => (now + 1) % stops.length), STAY_MS)
    return () => window.clearInterval(timer)
  }, [stops.length])

  const stop = stops[at]!
  return (
    <div className={s.board}>
      <p className="sr-only">{all}</p>
      <span className={s.label} aria-hidden="true">
        <Pair {...label} />
      </span>
      <span className={s.flap} key={at} aria-hidden="true">
        <Pair {...stop} />
      </span>
      <ul className={s.rest} aria-hidden="true">
        {stops.map((each, i) => (
          <li key={each.en} data-now={i === at ? '' : undefined}>
            {each.en}
          </li>
        ))}
      </ul>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { Pair } from '@/carriers/Words'
import { cast } from '@/content/cast'
import { sawari } from '@/content/home'
import { Piece, drawn } from '@/pictures/Piece'
import s from './sawari.module.css'

/** One unit of the procession is a fixed length, so the strip is as long as it is whatever the window. */
const UNIT = { desk: '0.6px', phone: '0.5px' }

/**
 * The procession, on one long strip that is travelled sideways: by swiping, by a trackpad, by the arrow keys
 * once it has the keyboard, or by the two buttons. It is met from its tail and travelled up to its head. Each
 * member stands over its own entry, and the strip comes to rest on an entry.
 *
 * Every member has the same entry: a name, a post, the flavour it travels with where it has one, and one line.
 * The three who are on the labels are drawn to the same height. The figures overlap on purpose: the tiger's
 * tail runs off the left of the page at one end and passes behind the man with the umbrella at the other, so it
 * is never seen to stop in mid-air.
 */
export function CastRail() {
  const scroller = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState<'start' | 'middle' | 'end'>('start')

  useEffect(() => {
    const strip = scroller.current
    if (!strip) return
    const update = () => {
      const far = strip.scrollWidth - strip.clientWidth
      setEdge(strip.scrollLeft <= 4 ? 'start' : strip.scrollLeft >= far - 4 ? 'end' : 'middle')
    }
    update()
    strip.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      strip.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  /** Travel to the next entry, or the one before. */
  function go(way: 1 | -1) {
    const strip = scroller.current
    if (!strip) return
    const stops = Array.from(strip.querySelectorAll<HTMLElement>('[data-stop]'), (stop) => stop.offsetLeft)
    const margin = stops[0] ?? 0
    const here = strip.scrollLeft + margin
    const next = way > 0 ? stops.find((x) => x > here + 8) : stops.findLast((x) => x < here - 8)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    strip.scrollTo({ left: next === undefined ? (way > 0 ? strip.scrollWidth : 0) : next - margin, behavior: still ? 'auto' : 'smooth' })
  }

  return (
    <div className={`band grain ${s.rail}`}>
      <div className={`inner ${s.railHead}`}>
        <p className={`tag small ${s.hint}`}>{sawari.rail.hint}</p>
        <div className={`${s.arrows} needs-script`}>
          <button type="button" className="btn second" disabled={edge === 'start'} onClick={() => go(-1)}>
            <Pair {...sawari.rail.back} />
          </button>
          <button type="button" className="btn second" disabled={edge === 'end'} onClick={() => go(1)}>
            <Pair {...sawari.rail.on} />
          </button>
        </div>
      </div>

      <div ref={scroller} className={s.scroller} role="region" aria-label={sawari.rail.label} tabIndex={0}>
        <div className={s.strip}>
          <div className={s.canvas} data-arrive aria-hidden="true">
            <Piece name="tiger" sizes={drawn('tiger', UNIT)} className={s.tiger} />
            <Piece name="umbrella-man" sizes={drawn('umbrella-man', UNIT, 0.95)} className={s.umbrella} />
            <Piece name="camel" sizes={drawn('camel', UNIT, 2.1)} className={s.camel} puppet="bob" />
            <Piece name="moustache-man" sizes={drawn('moustache-man', UNIT, 0.6)} className={s.moustache} />
            <Piece name="fish" sizes={drawn('fish', UNIT, 1.5)} className={`${s.fish} ${s.fishA}`} puppet="hop" />
            <Piece name="fish" sizes={drawn('fish', UNIT, 1.5)} className={`${s.fish} ${s.fishB}`} puppet="hop" />
            <Piece name="fish" sizes={drawn('fish', UNIT, 1.5)} className={`${s.fish} ${s.fishC}`} puppet="hop" />
            <Piece name="sun" sizes={drawn('sun', UNIT, 0.85)} className={s.sun} />
          </div>
          <ol className={s.entries}>
            {cast.members.map((member) => (
              <li key={member.id} data-stop data-member={member.id}>
                <h3 className={s.member}>
                  <Pair {...member.name} />
                </h3>
                <p className={s.posts}>
                  <span className={`tag small ${s.post}`}>
                    <Pair {...member.post} />
                  </span>
                  {member.with ? (
                    <span className="tag small">
                      {cast.with} {member.with}
                    </span>
                  ) : null}
                </p>
                <p className={s.about}>{member.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

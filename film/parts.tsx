import { Pic } from '@/pictures/Piece'
import type { PieceName } from '@/pictures/register'
import s from './film.module.css'
import { OPENING, RENDER, flapAt } from './lid'
import { EDGE, GAP, TONES, curl, line, seeded } from './strands'

/** The bhujia that can be seen lying in the opening. A strand is about a seventieth of the can's width. */
const THICK = RENDER.w / 70
const INSIDE = (() => {
  const rand = seeded(100)
  return Array.from({ length: 34 }, (_, i) => ({
    d: line(OPENING.left + rand() * (OPENING.right - OPENING.left), OPENING.back + 6 + rand() * (OPENING.front - OPENING.back), curl(rand, THICK)),
    tone: TONES[Math.min(TONES.length - 1, Math.floor((i / 34) * TONES.length))],
  }))
})()
const HOLE = `M${OPENING.left + 13} ${OPENING.back}H${OPENING.right - 13}L${OPENING.right} ${OPENING.front}H${OPENING.left}Z`

/** The lid with its flap open, laid over the lid in the picture. lid.ts turns the flap. */
function OpenLid() {
  return (
    <svg className={s.lid} viewBox={`0 0 ${RENDER.w} ${RENDER.h}`} focusable="false">
      <clipPath id="opening">
        <path d={HOLE} />
      </clipPath>
      <path d="M264 54H469L491 97Q366 107 245 97Z" fill="#a7acae" />
      <path d={HOLE} fill={GAP} stroke="#6f7477" strokeWidth="7" strokeLinejoin="round" />
      <g clipPath="url(#opening)" fill="none" strokeLinecap="round">
        {INSIDE.map((one) => (
          <g key={one.d}>
            <path d={one.d} stroke={EDGE} strokeWidth={THICK * 1.42} />
            <path d={one.d} stroke={one.tone} strokeWidth={THICK} />
          </g>
        ))}
        <path d={`M${OPENING.left} ${OPENING.back + 4}H${OPENING.right}`} stroke="#3a1712" strokeWidth="14" strokeOpacity="0.55" />
      </g>
      <path data-flap d={flapAt(1)} fill="#ccd1d4" stroke="#74797c" strokeWidth="6" strokeLinejoin="round" />
      <path d="M266 56H467" stroke="#55585b" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

/**
 * What is poured, and the can that pours it: the can, and over it the canvas, because what comes out of the lid
 * falls in front of the lid. A page that pours more than one flavour gives the can a label for each, and names
 * them by their place in this list.
 */
export function PourLayer({ labels }: { labels: readonly PieceName[] }) {
  return (
    <>
      <canvas className={s.pour} data-pour aria-hidden="true" />
      <div className={s.pourer} data-pourer data-label="0" data-lid="0.00" aria-hidden="true">
        <div className={s.tilt}>
          {labels.map((name, i) => (
            <span key={name} className={s.lab}>
              <Pic name={name} sizes="(min-width: 900px) 32vw, 50vw" priority={i === 0} />
            </span>
          ))}
          <OpenLid />
        </div>
      </div>
    </>
  )
}

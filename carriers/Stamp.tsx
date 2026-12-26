import { useId } from 'react'

type Props = {
  /** The ring of capitals, in the can's face. */
  top: string
  /** The Hindi in the middle. */
  mid: string
  /** Syahi on a picture, neel on a ticket, kagaz on the hem. */
  ink: 'syahi' | 'neel' | 'kagaz'
  className?: string
}

/** A rubber stamp: a worn ring with capitals round the top and Hindi across the middle. */
export function Stamp({ top, mid, ink, className = '' }: Props) {
  const arc = useId()
  const worn = useId()
  return (
    <svg
      className={`stamp ${className}`}
      viewBox="-110 -110 220 220"
      role="img"
      aria-label={top}
      style={{ color: `var(--color-${ink})` }}
    >
      <defs>
        <path id={arc} d="M -72,0 A 72,72 0 0 1 72,0" />
        {/* worn ink: the stamp did not print evenly */}
        <filter id={worn} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.3" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${worn})`} fill="currentColor">
        <circle r="98" fill="none" stroke="currentColor" strokeWidth="5" />
        <circle r="89" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <text className="top">
          <textPath href={`#${arc}`} startOffset="50%" textAnchor="middle">
            {top}
          </textPath>
        </text>
        <text className="mid" y="38" textAnchor="middle" lang="hi">
          {mid}
        </text>
        <path d="M -54,58 l 108,0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M -34,70 l 68,0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M -92,0 l 7,0 M 85,0 l 7,0" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  )
}

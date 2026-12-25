'use client'

import { createContext, use, useState, type ReactNode } from 'react'
import { canWords, cans, type CanId } from '@/content/cans'
import { Pic, geometry } from '@/pictures/Piece'

type Open = { open: CanId | null; toggle: (id: CanId) => void }
const StallContext = createContext<Open>({ open: null, toggle: () => {} })

/** The stall remembers which can has been tapped. Its cans, its name tags and its slip all read from here. */
export function Stall({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<CanId | null>(null)
  const toggle = (id: CanId) => setOpen((now) => (now === id ? null : id))
  return <StallContext value={{ open, toggle }}>{children}</StallContext>
}

type Can = (typeof cans)[number]

/** A real can on the stall. Tapping it pins its slip. It hops 6 px, once, when hovered or tapped. */
export function CanButton({ can, className = '' }: { can: Can; className?: string }) {
  const { open, toggle } = use(StallContext)
  return (
    <button
      type="button"
      className={`piece real can ${className}`}
      style={geometry(can.big)}
      data-puppet="hop"
      aria-pressed={open === can.id}
      aria-label={canWords.label(can.name)}
      onClick={() => toggle(can.id)}
    >
      <Pic name={can.big} />
    </button>
  )
}

/** A can's name, on a small tag. It is a button too, and does what the can does. */
export function CanTag({ can, className = '' }: { can: Can; className?: string }) {
  const { open, toggle } = use(StallContext)
  return (
    <button type="button" className={`tag small ${className}`} aria-pressed={open === can.id} onClick={() => toggle(can.id)}>
      <b>{can.name}</b>
    </button>
  )
}

/** The tapped can's slip. Nothing shows at rest. */
export function CanSlip({ className = '', rest }: { className?: string; rest?: ReactNode }) {
  const { open } = use(StallContext)
  const can = cans.find((c) => c.id === open)
  return (
    <div className={className} aria-live="polite">
      {can ? (
        <div className="slip can-slip">
          <span className="pin" aria-hidden="true" />
          <Pic name={can.small} sizes="64px" className="small-can" alt="" />
          <h3 className="slip-title">{can.name}</h3>
          <p>{canWords.weights}</p>
        </div>
      ) : (
        rest
      )}
    </div>
  )
}

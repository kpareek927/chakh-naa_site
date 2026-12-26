'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ActionButton, LinkButton } from '@/carriers/Button'
import { TICKET_ID, buttons, flags, site } from '@/content/site'
import { Pic } from '@/pictures/Piece'

/** A flag on its pole. Two shapes, so it can flutter between them. */
function Pennant() {
  return (
    <svg viewBox="0 0 26 32" aria-hidden="true">
      <path className="pole" d="M 1.3,31 L 1.3,1" />
      <path className="pennant a" d="M 1.3,2 L 24.3,10.5 L 1.3,19 Z" />
      <path className="pennant b" d="M 1.3,2 Q 14,2.5 22.5,8 Q 13,12.5 1.3,19 Z" />
    </svg>
  )
}

/**
 * The border: the strip of fish from the foot of every label, and the only navigation. Flags are places on the
 * painting. Buttons are the two things the site is for. In a window at least 1280 px wide and 600 px tall it is
 * 92 px tall and shows everything; in any other it is 72 px tall, with the flags folded into a map.
 */
export function Border() {
  const [mapOpen, setMapOpen] = useState(false)
  const mapButton = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const main = site.selling ? buttons.getIt : buttons.meFirst
  const stockIt = site.built.stockIt ? '/stock-it' : null

  useEffect(() => {
    if (!mapOpen) return
    sheet.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMapOpen(false)
        mapButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mapOpen])

  return (
    <nav className="border on-syahi" aria-label={site.name}>
      {/* from 1280 px */}
      <div className="border-roomy">
        <a className="wm" href="#pour">
          {site.wordmark}
        </a>
        <div className="line">
          {flags.map((flag, i) => (
            <a
              key={flag.scene}
              className="flag"
              href={`#${flag.scene}`}
              data-flag={flag.scene}
              style={{ '--at': i === 0 ? 0 : `var(--t-${flag.scene}, ${i === 1 ? 0.2 : 0.62})` } as CSSProperties}
            >
              <Pennant />
              <span className="words">
                <span className="h" lang="hi">
                  {flag.hi}
                </span>{' '}
                <span className="e">{flag.en}</span>
              </span>
            </a>
          ))}
          <Pic name="fish" sizes="55px" className="fish" />
        </div>
        <LinkButton words={main} href={`#${TICKET_ID}`} kind="main" />
        <LinkButton words={buttons.stockIt} href={stockIt} kind="second" />
      </div>

      {/* below 1280 px */}
      <div className="border-compact">
        <Pic name="fish" sizes="52px" className="fish" />
        <a className="wm" href="#pour">
          {site.wordmark}
        </a>
        <LinkButton words={main} href={`#${TICKET_ID}`} kind="main" />
        <ActionButton
          ref={mapButton}
          words={buttons.map}
          kind="second"
          className="map needs-script"
          aria-expanded={mapOpen}
          aria-controls="map-sheet"
          onClick={() => setMapOpen((open) => !open)}
        />
      </div>

      {mapOpen ? (
        <>
          <button type="button" className="map-veil" aria-label="Close the map" tabIndex={-1} onClick={() => setMapOpen(false)} />
          <div className="map-sheet" id="map-sheet" ref={sheet}>
            <span className="wm on-kagaz">{site.wordmark}</span>
            {flags.map((flag) => (
              <a key={flag.scene} className="map-row" href={`#${flag.scene}`} data-flag={flag.scene} onClick={() => setMapOpen(false)}>
                <Pennant />
                <span className="h" lang="hi">
                  {flag.hi}
                </span>{' '}
                <span className="e">{flag.en}</span>
                <Pic name="fish" sizes="56px" className="fish" />
              </a>
            ))}
            <div className="map-foot">
              <LinkButton words={buttons.stockIt} href={stockIt} kind="second" />
            </div>
          </div>
        </>
      ) : null}
    </nav>
  )
}

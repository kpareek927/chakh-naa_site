'use client'

import { useEffect, useRef, useState } from 'react'
import { WhatsAppButton } from '@/carriers/Button'
import { Pair } from '@/carriers/Words'
import { buttons, chrome, menu, pages, place, places, site, type Where } from '@/content/site'
import { messages } from '@/content/whatsapp'
import { Pic } from '@/pictures/Piece'

type Row = (typeof menu)[number]

/** Where a row of the menu leads, from the page it is drawn on. */
function hrefOf(row: Row, from: Where): string {
  return 'page' in row ? pages[row.page] : place(row.place, from)
}

/**
 * The menu across the top of every page. On a wide window it is written out; on a narrow one it folds into a
 * sheet. It marks the place you are at, and the fish on the seam under it keeps pace with the page. Its one
 * button is the site's main one: Get it, which opens WhatsApp.
 */
export function Header({ page, bare = false }: { page: Where; bare?: boolean }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const bar = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

  // the fish: how far down the page you are
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const far = document.documentElement.scrollHeight - window.innerHeight
      bar.current?.style.setProperty('--t', far > 0 ? Math.min(1, window.scrollY / far).toFixed(4) : '0')
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // the place you are at: whichever of the menu's places lies across the middle of the window
  useEffect(() => {
    if (page !== 'home') return
    const ids = menu.flatMap((row) => ('place' in row ? [row.place] : []))
    const across = new Set<string>()
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) across.add(entry.target.id)
          else across.delete(entry.target.id)
        }
        setCurrent(ids.findLast((id) => across.has(id)) ?? '')
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    for (const id of ids) {
      const section = document.getElementById(id)
      if (section) watcher.observe(section)
    }
    return () => watcher.disconnect()
  }, [page])

  // the sheet: holds the page still, takes the keyboard, and closes on Escape or when the window grows
  useEffect(() => {
    const root = document.documentElement
    if (!open) {
      delete root.dataset.menu
      return
    }
    root.dataset.menu = 'open'
    sheet.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const roomy = window.matchMedia('(min-width: 1180px)')
    const onRoomy = () => roomy.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    roomy.addEventListener('change', onRoomy)
    return () => {
      delete root.dataset.menu
      document.removeEventListener('keydown', onKey)
      roomy.removeEventListener('change', onRoomy)
    }
  }, [open])

  const rowProps = (row: Row) => ({
    href: hrefOf(row, page),
    'data-current': 'place' in row && row.place === current ? '' : undefined,
    'aria-current': 'page' in row && row.page === page ? ('page' as const) : undefined,
  })

  return (
    <>
      <header className="masthead on-syahi" ref={bar}>
        <a className="wm" href={page === 'home' ? `#${places.top}` : pages.home} aria-label={`${site.name}, ${buttons.home.en}`}>
          {site.wordmark}
        </a>
        {bare ? null : (
        <nav className="menu" aria-label={chrome.menuLabel}>
          {menu.map((row) => (
            <a key={row.id} {...rowProps(row)}>
              <Pair hi={row.hi} en={row.en} />
            </a>
          ))}
        </nav>
        )}
        <WhatsAppButton words={buttons.getIt} message={messages.getIt} className="cta" />
        <button
          ref={toggle}
          type="button"
          style={bare ? { display: 'none' } : undefined}
          className="btn second menu-toggle needs-script"
          aria-expanded={open}
          aria-controls="menu-sheet"
          onClick={() => setOpen((now) => !now)}
        >
          <Pair {...(open ? buttons.close : buttons.menu)} />
        </button>
        <div className="seam" aria-hidden="true">
          <Pic name="fish" sizes="46px" className="fish" />
        </div>
      </header>

      {open ? (
        <div className="menu-sheet" id="menu-sheet" ref={sheet}>
          <nav aria-label={chrome.menuLabel}>
            {menu.map((row) => (
              <a key={row.id} className="row" {...rowProps(row)} onClick={() => setOpen(false)}>
                <Pair hi={row.hi} en={row.en} />
              </a>
            ))}
          </nav>
          <div className="sheet-foot">
            <WhatsAppButton words={buttons.getIt} message={messages.getIt} onClick={() => setOpen(false)} />
            <WhatsAppButton words={buttons.stockIt} message={messages.stockIt} kind="second" onClick={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  )
}

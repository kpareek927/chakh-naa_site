import { Stamp } from '@/carriers/Stamp'
import { bikaner } from '@/content/home'
import { REVIEW, buttons, chrome, menu, pages, place, places, site, ticketForShop, type PageId } from '@/content/site'
import { Pic } from '@/pictures/Piece'

/**
 * The hem: every page ends like the bottom band of the label. The whole menu is written out again here, so a
 * page can be left from its foot as well as from its head. The company's name, address and food licence number
 * go under the last line once they exist. Nothing is written there until then.
 */
export function Footer({ page }: { page: PageId }) {
  const main = site.selling ? buttons.getIt : buttons.meFirst
  const links = [
    ...menu.map((row) => ({ id: row.id, hi: row.hi, en: row.en, href: 'page' in row ? pages[row.page] : place(row.place, page), kind: undefined })),
    { id: 'ticket', ...main, href: place(places.ticket, page), kind: undefined },
    { id: 'stock', ...buttons.stockIt, href: ticketForShop(page), kind: 'shop' as const },
  ]
  return (
    <footer className="hem on-syahi">
      <div className="hem-fish" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <Pic key={i} name="fish" sizes="58px" />
        ))}
      </div>
      <div className="hem-body">
        <div>
          <span className="wm big">{site.wordmark}</span>
          <p className="hem-line">{site.line}</p>
          <p className="hem-read">
            <span className="h" lang="hi">
              {site.nameRead.hi}
            </span>
            <span className="e">{site.nameRead.en}</span>
          </p>
        </div>
        <nav className="hem-nav" aria-label={chrome.footLabel}>
          <ul>
            {links.map((link) => (
              <li key={link.id}>
                <a href={link.href} data-ticket-kind={link.kind}>
                  <span className="h" lang="hi">
                    {link.hi}
                  </span>{' '}
                  <span className="e">{link.en}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hem-stamp">
          <Stamp top={bikaner.stamp.top} mid={bikaner.stamp.mid} ink="kagaz" />
        </div>
      </div>
      <p className="hem-small">
        {site.notYet}
        {REVIEW ? ' This is a review copy of the site: its sign-up slip is a test and sends nothing.' : ''}
      </p>
    </footer>
  )
}

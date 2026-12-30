import { Stamp } from '@/carriers/Stamp'
import { bikaner } from '@/content/home'
import { buttons, chrome, menu, pages, place, site, type Where } from '@/content/site'
import { messages, whatsappLink } from '@/content/whatsapp'

/**
 * The hem: every page ends like the bottom band of the label. The wordmark stands on the left with the name
 * read as an order under it. The whole menu is written out again well clear of it, so a page can be left from
 * its foot as well as from its head. The company's name, address and food licence number go under it once they
 * exist. Nothing is written there until then.
 */
export function Footer({ page }: { page: Where }) {
  const rows = menu.map((row) => ({ id: row.id, hi: row.hi, en: row.en, href: 'page' in row ? pages[row.page] : place(row.place, page) }))
  const out = [
    { id: 'get', ...buttons.getIt, href: whatsappLink(messages.getIt) },
    { id: 'stock', ...buttons.stockIt, href: whatsappLink(messages.stockIt) },
  ]
  return (
    <footer className="hem on-syahi">
      <div className="hem-body">
        <div className="hem-brand">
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
            {rows.map((link) => (
              <li key={link.id}>
                <a href={link.href}>
                  <span className="h" lang="hi">
                    {link.hi}
                  </span>{' '}
                  <span className="e">{link.en}</span>
                </a>
              </li>
            ))}
            {out.map((link, i) => (
              <li key={link.id} className={i === 0 ? 'apart' : undefined}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" data-whatsapp="">
                  <span className="h" lang="hi">
                    {link.hi}
                  </span>{' '}
                  <span className="e">{link.en}</span>
                  <span className="sr-only"> ({chrome.opens})</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hem-stamp">
          <Stamp top={bikaner.stamp.top} mid={bikaner.stamp.mid} ink="kagaz" />
        </div>
      </div>
    </footer>
  )
}

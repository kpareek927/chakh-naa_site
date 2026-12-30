import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ADDRESS, chrome, pages, share, site, titled, titles, type PageId } from '@/content/site'
import { Footer } from './Footer'
import { Header } from './Header'

/** What every page has round it: the way past the menu for a keyboard, the menu, and the hem. */
export function Shell({ page, children }: { page: PageId; children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">
        {chrome.skip}
      </a>
      <Header page={page} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer page={page} />
    </>
  )
}

/**
 * A page's name in the tab, what a search engine is told it is, and what comes up when its address is sent to
 * someone. Its address and the picture have to be given whole, so they wait until the site has an address.
 */
export function about(page: PageId, description: string): Metadata {
  return {
    title: titled(titles[page]),
    description,
    openGraph: {
      title: titles[page],
      description,
      siteName: site.name,
      type: 'website',
      locale: 'en_IN',
      ...(ADDRESS ? { url: pages[page], images: [{ url: share.file, width: share.width, height: share.height, alt: share.picture }] } : {}),
    },
    ...(ADDRESS ? { alternates: { canonical: pages[page] }, twitter: { card: 'summary_large_image' } } : {}),
  }
}

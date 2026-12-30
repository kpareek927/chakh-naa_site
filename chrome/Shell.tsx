import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { chrome, pages, site, titled, titles, type PageId } from '@/content/site'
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

/** A page's name in the tab, and what a search engine is told it is. */
export function about(page: PageId, description: string): Metadata {
  return {
    title: titled(titles[page]),
    description,
    ...(site.url && page !== 'home' ? { alternates: { canonical: pages[page] } } : {}),
  }
}

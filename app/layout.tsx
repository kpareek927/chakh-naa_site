import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { preload } from 'react-dom'
import { Arrivals } from '@/chrome/Arrivals'
import { ADDRESS, FILES, REVIEW, site, titled } from '@/content/site'
import './globals.css'

/**
 * Marks the page as scripted before the first paint, so that the one thing that only works with script (the
 * menu's sheet on a phone) is hidden without it and never flashes in and out, and so that what waits to be
 * seen before it changes (the names that turn to bhujia) is already changed where there is no script.
 */
const markScripted = `document.documentElement.classList.add("js")`

export const metadata: Metadata = {
  title: titled(site.title),
  description: site.description,
  // Until the site has an address of its own (site.url), search engines are asked to stay away. A review copy
  // always asks them to, whether the real site has an address or not.
  ...(ADDRESS ? { metadataBase: new URL(ADDRESS) } : { robots: { index: false, follow: false } }),
  openGraph: { title: site.title, description: site.description, siteName: site.name, type: 'website', locale: 'en_IN' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The real site runs to the edges of the screen. A review copy is often shown inside another app's frame,
  // with that app's own bar across the top, so it keeps to the safe area.
  ...(REVIEW ? {} : { viewportFit: 'cover' as const }),
  themeColor: '#6e1820',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  // the two files the first screen's largest words need
  for (const font of ['rozha-one-latin', 'rozha-one-devanagari']) {
    preload(`${FILES}/fonts/${font}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  }
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: markScripted }} />
      </head>
      <body>
        {children}
        <Arrivals />
      </body>
    </html>
  )
}

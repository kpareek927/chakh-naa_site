import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { preload } from 'react-dom'
import { FILES, REVIEW, site } from '@/content/site'
import './globals.css'

/**
 * The one rule that chooses the layout. A window at least 700 px wide and 540 px tall, landscape, with motion
 * allowed, gets the sideways travel. That takes in every laptop window, down to a 1280 by 720 screen with the
 * browser's own bars and one more bar above the page, and a window that shares the screen with another.
 * Everything else gets the downward layout, and so does every screen until this line has run. It runs before
 * the first paint, so the page never jumps from one layout to the other. It also marks the page as scripted,
 * so that the few things that only work with script can hide without it.
 */
const chooseLayout = `(function(){var m=matchMedia("(min-width:700px) and (min-height:540px) and (orientation:landscape) and (prefers-reduced-motion:no-preference)"),r=document.documentElement;r.classList.add("js");function s(){r.classList.toggle("wide",m.matches)}s();m.addEventListener("change",s)})()`

export const metadata: Metadata = {
  // a review copy says what it is in the tab, so it is never taken for the real site
  title: REVIEW ? `${site.title} (review build)` : site.title,
  description: site.description,
  // Until the site has an address of its own (site.url), search engines are asked to stay away from previews.
  ...(site.url ? { metadataBase: new URL(site.url), alternates: { canonical: '/' } } : { robots: { index: false, follow: false } }),
  openGraph: { title: site.title, description: site.description, siteName: site.name, type: 'website', locale: 'en_IN' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The real site runs to the edges of the screen and keeps its border clear of the home bar itself. A review copy
  // is often shown inside another app's frame, with that app's own bar across the top, so it keeps to the safe area.
  ...(REVIEW ? {} : { viewportFit: 'cover' as const }),
  themeColor: '#6e1820',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  // the two files the first screen's largest words need
  for (const font of ['rozha-one-devanagari', 'tiro-latin']) {
    preload(`${FILES}/fonts/${font}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  }
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: chooseLayout }} />
      </head>
      <body>{children}</body>
    </html>
  )
}

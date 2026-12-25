import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { preload } from 'react-dom'
import { site } from '@/content/site'
import './globals.css'

/**
 * The one rule that chooses the layout. A window at least 900 px wide and 640 px tall, landscape, with motion
 * allowed, gets the sideways travel. Everything else gets the downward layout, and so does every screen until
 * this line has run. It runs before the first paint, so the page never jumps from one layout to the other.
 * It also marks the page as scripted, so that the few things that only work with script can hide without it.
 */
const chooseLayout = `(function(){var m=matchMedia("(min-width:900px) and (min-height:640px) and (orientation:landscape) and (prefers-reduced-motion:no-preference)"),r=document.documentElement;r.classList.add("js");function s(){r.classList.toggle("wide",m.matches)}s();m.addEventListener("change",s)})()`

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  // Until the site has an address of its own (site.url), search engines are asked to stay away from previews.
  ...(site.url ? { metadataBase: new URL(site.url), alternates: { canonical: '/' } } : { robots: { index: false, follow: false } }),
  openGraph: { title: site.title, description: site.description, siteName: site.name, type: 'website', locale: 'en_IN' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#6e1820',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  // the two files the first screen's largest words need
  for (const font of ['rozha-one-devanagari', 'tiro-latin']) {
    preload(`/fonts/${font}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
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

import type { Metadata } from 'next'
import { Footer } from '@/chrome/Footer'
import { Header } from '@/chrome/Header'
import { chrome, site } from '@/content/site'
import { Bikaner } from '@/home/Bikaner'
import { Flavours } from '@/home/Flavours'
import { Hero } from '@/home/Hero'
import { LastStop } from '@/home/LastStop'
import { Sawari } from '@/home/Sawari'
import { Shops } from '@/home/Shops'
import { TheCan } from '@/home/TheCan'

export const metadata: Metadata = site.url ? { alternates: { canonical: '/' } } : {}

/**
 * The homepage. It runs downward like any page: what it is, why a can, the three flavours, where it is made,
 * the world it travels in, a word to shops, and the slip. Each section is its own composition, in its own
 * folder under home/. The founders are not here: they have a page of their own.
 */
export default function Home() {
  return (
    <>
      <a className="tag skip" href="#main">
        {chrome.skip}
      </a>
      <Header page="home" />
      <main id="main" tabIndex={-1}>
        <Hero />
        <TheCan />
        <Flavours />
        <Bikaner />
        <Sawari />
        <Shops />
        <LastStop />
      </main>
      <Footer page="home" />
    </>
  )
}

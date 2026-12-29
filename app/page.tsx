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
 * The homepage. It runs downward like any page, and it is one dictionary entry: the first screen prints the
 * word सवारी with its four meanings, and the sections take them in order. What is ridden: the can. The one who
 * rides: the three flavours. A procession: Bikaner, where it sets out, and everyone who comes along. An arrival:
 * the shelf, and then the table. Each section is its own composition, in its own file under home/. The founders
 * are not here: they have a page of their own.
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

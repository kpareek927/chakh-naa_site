import type { Metadata } from 'next'
import { ClothTitle } from '@/carriers/Banner'
import { Pair, Said } from '@/carriers/Words'
import { Footer } from '@/chrome/Footer'
import { Header } from '@/chrome/Header'
import { buttons, chrome, lost, pages, site, titled } from '@/content/site'
import { Pic } from '@/pictures/Piece'
import s from './not-found.module.css'

export const metadata: Metadata = { title: titled(`${lost.title.replace(/\.$/, '')} | ${site.name}`) }

/**
 * The page for an address that is not there. It has the menu and the hem like any other, says plainly that
 * nothing is at this address, and gives the way home. The camel is on it because the camel sets the pace, and
 * will not be hurried back.
 */
export default function NotFound() {
  return (
    <>
      <a className="tag skip" href="#main">
        {chrome.skip}
      </a>
      <Header page="lost" />
      <main id="main" tabIndex={-1}>
        <section className={`band grain ${s.lost}`} aria-labelledby="lost-title">
          <div className={`inner ${s.grid}`}>
            <div>
              <ClothTitle cloth="rain" words={lost.banner} />
              <h1 id="lost-title" className="title">
                <Said words={lost.banner} />
                {lost.title}
              </h1>
              <p className="lead">{lost.body}</p>
              <a className="btn main" href={pages.home}>
                <Pair {...buttons.home} />
              </a>
            </div>
            <Pic name="camel" sizes="(min-width: 900px) 300px, 200px" className={s.camel} />
          </div>
        </section>
      </main>
      <Footer page="lost" />
    </>
  )
}

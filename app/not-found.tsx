import type { Metadata } from 'next'
import { LinkButton } from '@/carriers/Button'
import { Footer } from '@/chrome/Footer'
import { Header } from '@/chrome/Header'
import { buttons, chrome, lost, pages, site, titled } from '@/content/site'
import { Pic } from '@/pictures/Piece'
import s from './not-found.module.css'

export const metadata: Metadata = { title: titled(`${lost.title.replace(/\.$/, '')} | ${site.name}`) }

/**
 * The page for an address that is not there. It has the menu and the hem like any other, says plainly that
 * nothing is at this address, and gives the way home. On a site where everything is bhujia, this is the one
 * place with none. The camel is on it because a camel is what is found where nothing else is.
 */
export default function NotFound() {
  return (
    <>
      <a className="skip" href="#main">
        {chrome.skip}
      </a>
      <Header page="lost" />
      <main id="main" tabIndex={-1}>
        <section className={`band grain ${s.lost}`} aria-labelledby="lost-title">
          <div className={`inner ${s.grid}`}>
            <div>
              <p className={`order ${s.order}`}>
                <span lang="hi">{lost.order.hi}</span>
              </p>
              <h1 id="lost-title" className="title">
                {lost.title}
              </h1>
              <p className="lead">{lost.body}</p>
              <LinkButton words={buttons.home} href={pages.home} />
            </div>
            <Pic name="camel" sizes="(min-width: 900px) 300px, 200px" className={s.camel} />
          </div>
        </section>
      </main>
      <Footer page="lost" />
    </>
  )
}

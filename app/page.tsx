import { Header } from '@/chrome/Header'
import { chrome } from '@/content/site'
import { Film } from '@/film/Film'
import { GetIt } from '@/home/GetIt'

/**
 * The homepage: one take. A can stays on the screen and scrolling pours it, and each pour turns out to be the
 * next flavour's world. This is the first stretch of it, built for Diksha to try before the rest of the site
 * is rebuilt the same way; the menu's rows and the other pages come with that.
 */
export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        {chrome.skip}
      </a>
      <Header page="home" bare />
      <main id="main" tabIndex={-1}>
        <Film />
        <GetIt />
      </main>
    </>
  )
}

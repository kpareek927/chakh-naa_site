import { Footer } from '@/chrome/Footer'
import { Header } from '@/chrome/Header'
import { chrome } from '@/content/site'
import { Bikaner } from '@/home/Bikaner'
import { GetIt } from '@/home/GetIt'
import { Hero } from '@/home/Hero'
import { OnEverything } from '@/home/OnEverything'
import { Scenes } from '@/home/Scenes'
import { Shops } from '@/home/Shops'
import { TheCan } from '@/home/TheCan'

/**
 * The homepage. Each section is one order from the can, or one scene from a label:
 * pour it straight, do not take it out, the three scenes, put it on everything, Bikaner, stock it, get it.
 */
export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        {chrome.skip}
      </a>
      <Header page="home" />
      <main id="main" tabIndex={-1}>
        <Hero />
        <TheCan />
        <Scenes />
        <OnEverything />
        <Bikaner />
        <Shops />
        <GetIt />
      </main>
      <Footer page="home" />
    </>
  )
}

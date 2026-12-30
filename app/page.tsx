import { Shell, about } from '@/chrome/Shell'
import { site } from '@/content/site'
import { Film } from '@/film/Film'
import { GetIt } from '@/home/GetIt'

export const metadata = about('home', site.description)

/**
 * The homepage: one take. A can stays on the screen and scrolling pours it, and each pour turns out to be the
 * next flavour's world. Every other page of the site opens the same way: with a pour.
 */
export default function Home() {
  return (
    <Shell page="home">
      <Film />
      <GetIt />
    </Shell>
  )
}

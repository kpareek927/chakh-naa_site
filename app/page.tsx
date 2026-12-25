import { Border } from '@/chrome/Border'
import { Hem } from '@/chrome/Hem'
import { Founders } from '@/painting/Founders'
import { Painting } from '@/painting/Painting'
import { Bikaner } from '@/painting/scenes/bikaner/Bikaner'
import { Pour } from '@/painting/scenes/pour/Pour'
import { Rain } from '@/painting/scenes/rain/Rain'
import { Road } from '@/painting/scenes/road/Road'
import { Table } from '@/painting/scenes/table/Table'

/**
 * The homepage: one painting of five scenes, then the founders, then the hem. The border is the navigation.
 * It is fixed to the foot of the window, and comes first in the page's order so that a keyboard or a screen
 * reader meets the flags before the painting.
 */
export default function Home() {
  return (
    <>
      <a className="tag skip" href="#pour-title">
        Skip to the first slip
      </a>
      <Border />
      <main>
        <Painting>
          <Pour />
          <i className="seam" />
          <Bikaner />
          <i className="seam" />
          <Road />
          <i className="seam" />
          <Rain />
          <i className="seam" />
          <Table />
        </Painting>
        <i className="seam only-down" />
        <Founders />
      </main>
      <Hem />
    </>
  )
}

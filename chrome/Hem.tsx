import { site } from '@/content/site'
import { Pic } from '@/pictures/Piece'

/**
 * The hem: the scroll ends like the bottom band of the label. The company's name, address and food licence
 * number go on the right once they exist. Nothing is written there until then.
 */
export function Hem() {
  return (
    <footer className="hem on-syahi">
      <div className="hem-fish" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <Pic key={i} name="fish" sizes="58px" />
        ))}
      </div>
      <div className="hem-body">
        <span className="wm">{site.wordmark}</span>
        <p>{site.madeIn}</p>
      </div>
    </footer>
  )
}

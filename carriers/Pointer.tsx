import { buttons } from '@/content/site'
import { Pic } from '@/pictures/Piece'

/** The pointer: a tag with a drawn arrow beside it. Tapping it travels to the next scene. */
export function Pointer({ href, className = '' }: { href: string; className?: string }) {
  return (
    <a className={`pointer ${className}`} href={href}>
      <span className="tag">
        <span className="h" lang="hi">
          {buttons.keepGoing.hi}
        </span>{' '}
        <span className="e">{buttons.keepGoing.en}</span>
      </span>
      <Pic name="arrow" sizes="58px" />
    </a>
  )
}

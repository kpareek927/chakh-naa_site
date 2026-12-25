import type { ReactNode } from 'react'

/** A tag: a label tied to a thing. One line, never two. A name is written in the heavier pen. */
export function Tag({ children, name = false, className = '' }: { children: ReactNode; name?: boolean; className?: string }) {
  return <span className={`tag ${className}`}>{name ? <b>{children}</b> : children}</span>
}

/** The string from a tag to its thing. The scene's stylesheet gives it its two ends; it finds its own length. */
export function Thread({ className = '' }: { className?: string }) {
  return <i className={`string ${className}`} aria-hidden="true" />
}

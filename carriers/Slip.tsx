import type { ReactNode } from 'react'

type Props = {
  title: string
  /** The first slip on a page carries the page's title. */
  as?: 'h1' | 'h2'
  id?: string
  /** One line of Hindi, under the English. */
  hindi?: string
  className?: string
  children: ReactNode
}

/** A slip: paper pinned to the painting. A title, up to thirty words, and one line of Hindi. */
export function Slip({ title, as: Title = 'h2', id, hindi, className = '', children }: Props) {
  return (
    <div className={`slip ${className}`}>
      <span className="pin" aria-hidden="true" />
      <Title id={id} className="slip-title">
        {title}
      </Title>
      <p>{children}</p>
      {hindi ? <p lang="hi">{hindi}</p> : null}
    </div>
  )
}

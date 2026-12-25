import type { ButtonHTMLAttributes, Ref } from 'react'
import type { Both } from '@/content/site'

type Common = {
  words: Both
  /** One main button to a screen: bhujia yellow. Every other button is the second kind: kagaz. */
  kind?: 'main' | 'second'
  className?: string
}

function Words({ words }: { words: Both }) {
  return (
    <>
      <span className="h" lang="hi">
        {words.hi}
      </span>{' '}
      <span className="e">{words.en}</span>
    </>
  )
}

/** A button that goes somewhere. When `href` is null the page it leads to is not built yet, and it is drawn disabled. */
export function LinkButton({ words, href, kind = 'main', className = '' }: Common & { href: string | null }) {
  if (href === null) {
    return (
      <span className={`btn ${kind} disabled ${className}`} role="link" aria-disabled="true">
        <Words words={words} />
      </span>
    )
  }
  return (
    <a className={`btn ${kind} ${className}`} href={href}>
      <Words words={words} />
    </a>
  )
}

/** A button that does something on this page. */
export function ActionButton({
  words,
  kind = 'main',
  className = '',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <button type="button" {...rest} className={`btn ${kind} ${className}`}>
      <Words words={words} />
    </button>
  )
}

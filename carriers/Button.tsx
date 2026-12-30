import { chrome, type Both } from '@/content/site'
import { whatsappLink } from '@/content/whatsapp'
import { Pair } from './Words'

type Common = {
  words: Both
  /**
   * `main` is bhujia yellow. `ink` is for a yellow ground, where a yellow button would not show: syahi, with
   * the words in kagaz. `second` is kagaz, for the one place two buttons stand together.
   */
  kind?: 'main' | 'ink' | 'second'
  className?: string
}

/** A button that goes somewhere on the site. */
export function LinkButton({ words, href, kind = 'main', className = '' }: Common & { href: string }) {
  return (
    <a className={`btn ${kind} ${className}`} href={href}>
      <Pair {...words} />
    </a>
  )
}

/**
 * A button that leaves the site for WhatsApp, with `message` already written. It opens beside the site, so the
 * page is still there afterwards. Someone who cannot see the page is told where it goes.
 */
export function WhatsAppButton({ words, message, kind = 'main', className = '', onClick }: Common & { message: string; onClick?: () => void }) {
  return (
    <a className={`btn ${kind} ${className}`} href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" data-whatsapp="" onClick={onClick}>
      <Pair {...words} />
      <span className="sr-only"> ({chrome.opens})</span>
    </a>
  )
}

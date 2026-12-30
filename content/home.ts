import type { Both } from './site'

/**
 * The words of the homepage: its first screen and its last order. The three worlds between them are the three
 * flavours, in cans.ts. The words of the other pages are in pages.ts.
 *
 * The world. On all three labels something ordinary has turned out to be bhujia: a moustache, the monsoon, a
 * tiger's drink. So the site is a place with more bhujia than there should be. There is no plot and no cast.
 * No page explains the idea, and nothing says what a picture shows: a pour turns into the picture, and the
 * visitor finds it.
 *
 * The voice. The can talks, and it only gives orders. Two of them are printed on every label: do not take it
 * out, pour it straight. The site carries on in the same voice, one order to a page, in Hindi, with the plain
 * English beside it. The brand's own name is one of them: go on, taste.
 *
 * Koustubh reads the Hindi before launch. The list of Hindi lines is in the design system.
 */

export const hero = {
  order: { hi: 'सीधा डालो', en: 'pour it straight' } satisfies Both,
  title: 'Bhujia that pours.',
  /** Diksha's own line, from the first site. */
  body: 'Bhujia in a can. One hand, straight onto the plate or into your mouth. No spoon, no oily fingers.',
  /** Beside the button, while there is something to pour. */
  hint: 'Scroll to pour',
} as const

export const getIt = {
  order: { hi: 'मँगाओ', en: 'Get it.' } satisfies Both,
  body: 'Message us on WhatsApp. Say which flavour, and where you are.',
  /** Before the number, written out so it can be read without pressing anything. */
  number: 'WhatsApp',
  /** The line for a shop, with the Stock it link after it. */
  shop: 'A shop or a distributor?',
  picture: 'Three small cans of Chakh-Naa, one of each flavour.',
} as const

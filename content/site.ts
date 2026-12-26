/** Words and switches that belong to the whole site. Hindi and English sit side by side wherever both are used. */
export type Both = { hi: string; en: string }

export const site = {
  name: 'Chakh-Naa',
  wordmark: 'CHAKH-NAA',
  title: 'Chakh-Naa: bhujia that pours',
  description:
    'Bhujia in a can. One hand, straight onto the plate or into your mouth. No spoon, no oily fingers. Made in Bikaner.',
  madeIn: 'Made in Bikaner',

  /** The site's own address, such as https://example.in, once it has one. While this is empty the pages ask
      search engines not to list them, so a preview address never ends up in search results. */
  url: '' as string,

  /** Turned on the day the goods exist. The main button then reads Get it and the ticket becomes the order slip. */
  selling: false,

  /** Pages that are built. A link to a page that is not built is drawn as a disabled button, never as a dead link. */
  built: { stockIt: false },
} as const

/**
 * A review build (`npm run review`) is a copy of the site made to be looked at before launch. It can be put at
 * any address and in any folder, so it reaches its own files by paths that start at the page, and its sign-up
 * ticket only pretends. See "Looking at it before launch" in the README.
 */
export const REVIEW = process.env.NEXT_PUBLIC_REVIEW === '1'

/** Where the site's own files are, seen from the page: the root of its address, except in a review build. */
export const FILES = REVIEW ? '.' : ''

/** The sign-up ticket's address on the page. The border's main button goes here. */
export const TICKET_ID = 'me-first'

export const buttons = {
  /** The main button until the goods exist. No word with the letter jha: the fat face draws it in an old shape. */
  meFirst: { hi: 'पहले मैं', en: 'Me first' },
  getIt: { hi: 'मँगाओ', en: 'Get it' },
  stockIt: { hi: 'दुकान में रखो', en: 'Stock it' },
  map: { hi: 'नक़्शा', en: 'Map' },
  send: { hi: 'भेजो', en: 'Send it' },
  keepGoing: { hi: 'आगे चलो', en: 'Keep going' },
} as const satisfies Record<string, Both>

/** The three flags in the border. Each stands where its scene falls on the painting. */
export const flags = [
  { scene: 'pour', hi: 'शुरू', en: 'Start' },
  { scene: 'bikaner', hi: 'बीकानेर', en: 'Bikaner' },
  { scene: 'rain', hi: 'डिब्बे', en: 'The cans' },
] as const

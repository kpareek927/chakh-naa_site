/** Words and switches that belong to the whole site. Hindi and English sit side by side wherever both are used. */
export type Both = { hi: string; en: string }

export const site = {
  name: 'Chakh-Naa',
  wordmark: 'CHAKH-NAA',
  title: 'Chakh-Naa: bhujia that pours',
  description:
    "Bikaner's bhujia in a can. One hand, straight onto the plate or into your mouth. No spoon, no oily fingers.",
  /** The line under the wordmark at the foot of every page. */
  line: 'Bikaner’s bhujia, in a can that pours.',
  /** The name, read as an order. Diksha has not confirmed this reading: see the README. */
  nameRead: { hi: 'चख ना', en: 'go on, taste' },
  madeIn: 'Made in Bikaner',
  /** The rubber stamp: capitals round the top, Hindi across the middle. Diksha: "Use made in bikaner". */
  stamp: { top: 'MADE IN BIKANER', mid: 'बीकानेर' },

  /** The site's own address, such as https://example.in, once it has one: no slash at the end. While this is empty
      the pages ask search engines not to list them, so a preview address never ends up in search results. Filling
      it in is the whole switch: see "Putting it on its own address" in the README. */
  url: '' as string,
} as const

/**
 * The WhatsApp number that every Get it and Stock it button opens. Diksha gave it on 30 December 2026.
 * It is public: anyone who opens the site can read it, and so can anyone who reads this file.
 */
export const whatsapp = {
  /** Country code and number, digits only: the form a wa.me address takes. */
  digits: '919251211854',
  /** The same number, written to be read. */
  shown: '+91 92512 11854',
} as const

/**
 * A review build (`npm run review`) is a copy of the site made to be looked at before launch. It can be put at
 * any address and in any folder, so it reaches its own files by paths that start at the page.
 * See "Looking at it before launch" in the README.
 */
export const REVIEW = process.env.NEXT_PUBLIC_REVIEW === '1'

/** The address the pages may give as their own. A review copy has none, even once the real site does. */
export const ADDRESS: string = REVIEW ? '' : site.url

/**
 * The picture that comes up with the address when it is sent to someone, as on WhatsApp. It is drawn by
 * tools/make-share-picture.mjs from the cans in art/cut-outs/.
 */
export const share = {
  file: '/share/three-cans.jpg',
  width: 1200,
  height: 630,
  picture: 'Three small cans of Chakh-Naa, one of each flavour.',
} as const

/** Where the site's own files are, seen from the page: the root of its address, except in a review build. */
export const FILES = REVIEW ? '.' : ''

/** A page's title in the tab. A review copy says what it is, so it is never taken for the real site. */
export function titled(title: string): string {
  return REVIEW ? `${title} (review build)` : title
}

/**
 * The pages. Every row of the menu is a page of its own: Diksha chose that on 30 December 2026, after a site
 * where one row was a page and the rest were places on the homepage. The real site names a page from the root
 * of its address. A review build may sit in any folder, so there every page is a file beside the others and
 * they name each other's files.
 */
const at = (name: string) => (REVIEW ? `./${name}.html` : `/${name}/`)
export const pages = {
  home: REVIEW ? './index.html' : '/',
  cans: at('cans'),
  everything: at('on-everything'),
  bikaner: at('bikaner'),
  founders: at('founders'),
  shops: at('shops'),
} as const
export type PageId = keyof typeof pages
/** Where a link is drawn: on one of the pages, or on the page shown for an address that is not there. */
export type Where = PageId | 'lost'

/** The two places on a page that a link can go to: its top, and the last order at its foot. */
export const places = { top: 'top', getIt: 'get-it' } as const

/** Every button on the site says one of these. They are the can's own orders, so each is a short command. */
export const buttons = {
  getIt: { hi: 'मँगाओ', en: 'Get it' },
  stockIt: { hi: 'दुकान में रखो', en: 'Stock it' },
  menu: { hi: 'मेन्यू', en: 'Menu' },
  close: { hi: 'बंद करो', en: 'Close' },
  home: { hi: 'होम', en: 'Home' },
} as const satisfies Record<string, Both>

/** The menu at the top of every page, in order. Each row is a page. */
export const menu = [
  { id: 'cans', hi: 'डिब्बे', en: 'The cans', page: 'cans' },
  { id: 'everything', hi: 'सब पर', en: 'On everything', page: 'everything' },
  { id: 'bikaner', hi: 'बीकानेर', en: 'Bikaner', page: 'bikaner' },
  { id: 'founders', hi: 'हम तीन', en: 'Founders', page: 'founders' },
  { id: 'shops', hi: 'दुकान', en: 'For shops', page: 'shops' },
] as const satisfies readonly ({ id: string; page: PageId } & Both)[]

/** What each page is called in the tab. */
export const titles: Record<PageId, string> = {
  home: 'Chakh-Naa: bhujia that pours',
  cans: 'The cans: Chakh-Naa',
  everything: 'On everything: Chakh-Naa',
  bikaner: 'Bikaner: Chakh-Naa',
  founders: 'Founders: Chakh-Naa',
  shops: 'For shops: Chakh-Naa',
}

/** The page shown for an address that is not there. */
export const lost = {
  order: { hi: 'ग़लत पता', en: 'wrong address' },
  title: 'No bhujia here.',
  body: 'Nothing is at this address.',
} as const

export const chrome = {
  skip: 'Skip to the page',
  menuLabel: 'Main',
  footLabel: 'The whole site',
  /** Said after the words of every button that leaves the site for WhatsApp, to someone who cannot see the page. */
  opens: 'opens WhatsApp',
} as const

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

  /** The site's own address, such as https://example.in, once it has one. While this is empty the pages ask
      search engines not to list them, so a preview address never ends up in search results. */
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

/** Where the site's own files are, seen from the page: the root of its address, except in a review build. */
export const FILES = REVIEW ? '.' : ''

/** A page's title in the tab. A review copy says what it is, so it is never taken for the real site. */
export function titled(title: string): string {
  return REVIEW ? `${title} (review build)` : title
}

/**
 * The pages. The real site names a page from the root of its address. A review build may sit in any folder,
 * so there every page is a file beside the others and they name each other's files.
 */
export const pages = {
  home: REVIEW ? './index.html' : '/',
  founders: REVIEW ? './founders.html' : '/founders/',
} as const
export type PageId = keyof typeof pages
/** Where a link is drawn: on one of the pages, or on the page shown for an address that is not there. */
export type Where = PageId | 'lost'

/** The places on the homepage that a link can go to. */
export const places = {
  top: 'top',
  theCan: 'the-can',
  cans: 'cans',
  everything: 'on-everything',
  bikaner: 'bikaner',
  shops: 'shops',
  getIt: 'get-it',
} as const
export type PlaceId = (typeof places)[keyof typeof places]

/** The address of a place on the homepage: a plain #id from the homepage itself, the homepage and the id from any other page. */
export function place(id: PlaceId, from: Where): string {
  return from === 'home' ? `#${id}` : `${pages.home}#${id}`
}

/** Every button on the site says one of these. They are the can's own orders, so each is a short command. */
export const buttons = {
  getIt: { hi: 'मँगाओ', en: 'Get it' },
  stockIt: { hi: 'दुकान में रखो', en: 'Stock it' },
  seeCans: { hi: 'डिब्बे देखो', en: 'See the cans' },
  menu: { hi: 'मेन्यू', en: 'Menu' },
  close: { hi: 'बंद करो', en: 'Close' },
  home: { hi: 'घर', en: 'Home' },
} as const satisfies Record<string, Both>

/** The menu at the top of every page, in order. A row goes to a place on the homepage or to a page of its own. */
export const menu = [
  { id: 'cans', hi: 'डिब्बे', en: 'The cans', place: places.cans },
  { id: 'everything', hi: 'सब पर', en: 'On everything', place: places.everything },
  { id: 'bikaner', hi: 'बीकानेर', en: 'Bikaner', place: places.bikaner },
  { id: 'founders', hi: 'हम तीन', en: 'Founders', page: 'founders' },
  { id: 'shops', hi: 'दुकान', en: 'For shops', place: places.shops },
] as const satisfies readonly ({ id: string } & Both & ({ place: PlaceId } | { page: PageId }))[]

/** The page shown for an address that is not there. */
export const lost = {
  order: { hi: 'गलत पता', en: 'wrong address' },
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

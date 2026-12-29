/** Words and switches that belong to the whole site. Hindi and English sit side by side wherever both are used. */
export type Both = { hi: string; en: string }

/** A sentence that carries Hindi inside it. Each Hindi part is marked, so it is printed and read out as Hindi. */
export type Rich = readonly (string | { hi: string })[]

export const site = {
  name: 'Chakh-Naa',
  wordmark: 'CHAKH-NAA',
  title: 'Chakh-Naa: bhujia that pours',
  description:
    "Bikaner's bhujia in a can. One hand, straight onto the plate or into your mouth. No spoon, no oily fingers.",
  /** The line under the wordmark at the foot of every page. */
  line: "Bikaner's bhujia, in a can that pours.",
  /** The name, read as an instruction. Diksha has not confirmed this reading: see the README. */
  nameRead: { hi: 'चख ना', en: 'go on, taste' },
  madeIn: 'Made in Bikaner',
  /**
   * What people say when a procession is coming down the street. It is the fourth sense of the word the site is
   * built on, and it is also the news: the cans have set out and have not arrived. Said at the foot of every
   * page, and at the head of the last section, in place of any notice that there is nothing to buy yet.
   */
  onItsWay: { hi: 'सवारी आ रही है.', en: 'The sawari is on its way.' },

  /** The site's own address, such as https://example.in, once it has one. While this is empty the pages ask
      search engines not to list them, so a preview address never ends up in search results. */
  url: '' as string,

  /** Turned on the day the goods exist. The main button then reads Get it and the ticket becomes the order slip. */
  selling: false,
} as const

/**
 * A review build (`npm run review`) is a copy of the site made to be looked at before launch. It can be put at
 * any address and in any folder, so it reaches its own files by paths that start at the page, and its sign-up
 * ticket only pretends. See "Looking at it before launch" in the README.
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
  bikaner: 'bikaner',
  sawari: 'sawari',
  shops: 'shops',
  lastStop: 'last-stop',
  /** The sign-up ticket. The main button goes here. */
  ticket: 'me-first',
} as const
export type PlaceId = (typeof places)[keyof typeof places]

/** The address of a place on the homepage: a plain #id from the homepage itself, the homepage and the id from any other page. */
export function place(id: PlaceId, from: Where): string {
  return from === 'home' ? `#${id}` : `${pages.home}#${id}`
}

/** The ticket, opened for a shop. From another page the choice rides in the address. */
export function ticketForShop(from: Where): string {
  return from === 'home' ? `#${places.ticket}` : `${pages.home}?for=shop#${places.ticket}`
}

export const buttons = {
  /** The main button until the goods exist. No word with the letter jha: the fat face draws it in an old shape. */
  meFirst: { hi: 'पहले मैं', en: 'Me first' },
  getIt: { hi: 'मँगाओ', en: 'Get it' },
  stockIt: { hi: 'दुकान में रखो', en: 'Stock it' },
  seeCans: { hi: 'डिब्बे देखो', en: 'See the cans' },
  menu: { hi: 'मेन्यू', en: 'Menu' },
  close: { hi: 'बंद करो', en: 'Close' },
  send: { hi: 'भेजो', en: 'Send it' },
  home: { hi: 'घर', en: 'Home' },
} as const satisfies Record<string, Both>

/** The menu at the top of every page, in order. A row goes to a place on the homepage or to a page of its own. */
export const menu = [
  { id: 'cans', hi: 'डिब्बे', en: 'The cans', place: places.cans },
  { id: 'bikaner', hi: 'बीकानेर', en: 'Bikaner', place: places.bikaner },
  { id: 'sawari', hi: 'सवारी', en: 'The sawari', place: places.sawari },
  { id: 'founders', hi: 'हम तीन', en: 'Founders', page: 'founders' },
  { id: 'shops', hi: 'दुकान', en: 'For shops', place: places.shops },
] as const satisfies readonly ({ id: string } & Both & ({ place: PlaceId } | { page: PageId }))[]

/** The page shown for an address that is not there. */
export const lost = {
  banner: { hi: 'गलत मोड़', en: 'a wrong turn' },
  title: 'The sawari did not come this way.',
  body: 'Nothing is at this address. It kept to the main road.',
} as const

export const chrome = {
  skip: 'Skip to the page',
  menuLabel: 'Main',
  footLabel: 'The whole site',
  /** How far down the page you are, told by the fish on the line under the menu. */
  fish: 'A small fish swims along the line under the menu as you go down the page.',
} as const

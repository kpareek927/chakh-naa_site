import type { PieceName } from '@/pictures/register'
import type { Both } from './site'

/**
 * The words of the five pages under the menu. Every page opens with a pour, and what the bhujia turns into is
 * the page, so each page needs few words: an order from the can, a title, and a sentence or two.
 *
 * The same rules hold as on the homepage (home.ts). The can talks in short orders, in Hindi, with plain English
 * beside it. Nothing says what a picture shows. A fact is something Diksha gave or that has a source; nothing
 * here gives a price, an ingredient, a shelf life or a date of sale, because none has been set.
 *
 * Koustubh reads the Hindi before launch.
 */

/** The cans. `note` on each flavour is in cans.ts. */
export const theCans = {
  order: { hi: 'निकालो मत', en: 'do not take it out' } satisfies Both,
  title: 'The can lives on the table.',
  body: 'The lid opens to pour and shuts after.',
  /** "की छुट्टी" is what is said of anything that has been let go. */
  excused: { hi: 'रबर बैंड और चम्मच की छुट्टी', en: 'The rubber band and the spoon are excused.' } satisfies Both,
  lineUp: 'Three flavours, two sizes.',
  picture: 'Six cans of Chakh-Naa stand in a row: Peri Peri, Pudina and Classic, each tall and short.',
} as const

/** On everything. Diksha, 30 December 2026: "Make it a big idea". */
export const everything = {
  order: { hi: 'सब पर डालो', en: 'Put it on everything.' } satisfies Both,
  /**
   * What it goes on. Each is a dish people already finish with a handful of sev or bhujia. Diksha has not yet
   * gone through this list.
   */
  dishes: [
    { hi: 'पोहा', en: 'poha' },
    { hi: 'चाट', en: 'chaat' },
    { hi: 'भेल', en: 'bhel' },
    { hi: 'खिचड़ी', en: 'khichdi' },
    { hi: 'दही-चावल', en: 'dahi-chawal' },
    { hi: 'उपमा', en: 'upma' },
    { hi: 'दाल-चावल', en: 'dal-chawal' },
    { hi: 'सैंडविच', en: 'a sandwich' },
  ] satisfies Both[],
  /** The last is not a dish, and nothing is poured on it. */
  last: { hi: 'सीधा मुँह में', en: 'or straight into the mouth' } satisfies Both,
} as const

export const bikaner = {
  order: { hi: 'बीकानेर में बनी', en: 'made in Bikaner' } satisfies Both,
  title: 'Fried in the town that fried it first.',
  /** The year is the page's picture. Source: the popular account, as told in CNN Travel's piece on Bikaneri
      bhujia and in the Wikipedia article "Bikaneri bhujia". It is told as the town's own claim, not as a record. */
  year: '1877',
  body: ['Bikaner says it fried the first bhujia in 1877, and nobody has argued.', 'Ours is fried there still. Only the can is new.'],
} as const

export const shops = {
  order: { hi: 'दुकान में रखो', en: 'stock it' } satisfies Both,
  title: 'For shops and distributors.',
  body: [
    'A can stands up on the shelf and faces the customer, which is more than a packet has ever managed.',
    'Three flavours, two sizes: 200 g and 100 g. Message us where your shelf is.',
  ],
  picture: 'Cans of Chakh-Naa stacked the way a shop stacks them: four tall ones along the bottom and short ones piled up to a point.',
} as const

/**
 * Founders: the only place on the site where the founders are named. There are three, and each is pictured by
 * the character on a label. `lore` is one thing that happened at the sitting: Diksha chose that voice on
 * 30 December 2026, in place of a caption saying which can each one is on. The founders have not yet seen
 * their lines. No roles and no words of their own have been given, so none are written.
 */
export const founders = {
  order: { hi: 'हम तीन', en: 'the three of us' } satisfies Both,
  title: 'The three of us.',
  lead: 'Three people and one stubborn idea: bhujia ought to pour.',
  people: [
    { name: 'Koustubh', piece: 'moustache-man', lore: 'Insists it is not a likeness.', picture: 'A man in a striped turban looks sideways over a moustache made of bhujia.' },
    { name: 'Sameer', piece: 'tiger', lore: 'Lay down for the portrait and stayed.', picture: 'A tiger in a pink turban lies back and pours bhujia into its open mouth.' },
    { name: 'Deepanshu', piece: 'rain-scene', lore: 'Brought his own umbrella.', picture: 'A man holds his umbrella upside down to catch a rain of bhujia.' },
  ],
} as const satisfies {
  order: Both
  title: string
  lead: string
  people: readonly { name: string; piece: PieceName; lore: string; picture: string }[]
}

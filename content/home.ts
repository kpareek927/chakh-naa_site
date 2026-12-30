import type { Both } from './site'

/**
 * The words of the homepage, section by section, in the order the page runs.
 *
 * The world. On all three labels something ordinary has turned out to be bhujia: a moustache, the monsoon, a
 * tiger's drink. So the site is a place with more bhujia than there should be, and each can is one scene from
 * it (`cans.ts`). There is no plot and no cast. The page never explains the idea: it shows the three scenes.
 *
 * The voice. The can talks, and it only gives orders. Two of them are printed on every label: do not take it
 * out, pour it straight. The site carries on in the same voice, one order to a section, in Hindi, with the plain
 * English beside it. The brand's own name is one of them: go on, taste.
 *
 * Two kinds of sentence are kept apart here. A fact is something Diksha gave or that has a source: the bhujia is
 * fried in Bikaner, there are three flavours and two weights. Everything else is the world, and is never
 * written as a claim about the company. Nothing here gives a price, an ingredient, a shelf life or a date,
 * because none has been set.
 *
 * Koustubh reads the Hindi before launch. The list of Hindi lines is in the design system.
 */

export const hero = {
  order: { hi: 'सीधा डालो', en: 'pour it straight' } satisfies Both,
  title: 'Bhujia that pours.',
  /** Diksha's own line, from the first site. */
  body: 'Bhujia in a can. One hand, straight onto the plate or into your mouth. No spoon, no oily fingers.',
  /** Under the buttons: what pressing Get it does. */
  hint: 'Opens WhatsApp. The message is already written.',
  picture: 'Three tall cans of Chakh-Naa stand side by side: Peri Peri in pink, Pudina in green and Classic in blue.',
} as const

export const theCan = {
  order: { hi: 'निकालो मत', en: 'Don’t take it out.' } satisfies Both,
  body: 'The lid opens to pour and shuts after. The can lives on the table.',
  /** "की छुट्टी" is what is said of anything that has been let go. */
  excused: { hi: 'रबर बैंड और चम्मच की छुट्टी', en: 'The rubber band and the spoon are excused.' } satisfies Both,
} as const

export const everything = {
  order: { hi: 'सब पर डालो', en: 'Put it on everything.' } satisfies Both,
  /**
   * What it goes on. Each is a dish people already finish with a handful of sev or bhujia. The last is not a
   * dish. Diksha has not yet gone through this list.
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
  last: { hi: 'सीधा मुँह में', en: 'or straight into the mouth' } satisfies Both,
  /** Read out in place of the wall of names. */
  said: 'Poha, chaat, bhel, khichdi, dahi-chawal, upma, dal-chawal, a sandwich. Or straight into the mouth.',
  picture: 'Bhujia falls across a night sky onto the names of the dishes, and the names turn to bhujia.',
} as const

export const bikaner = {
  order: { hi: 'बीकानेर में बनी', en: 'made in Bikaner' } satisfies Both,
  title: 'Fried in the town that fried it first.',
  body: [
    // Source for 1877: the popular account, as told in CNN Travel's piece on Bikaneri bhujia and in the
    // Wikipedia article "Bikaneri bhujia". It is told here as the town's own claim, not as a record.
    'Bikaner says it fried the first bhujia in 1877, and nobody has argued.',
    'Ours is fried there still. Only the can is new.',
  ],
  stamp: { top: 'MADE IN BIKANER', mid: 'बीकानेर' },
  picture:
    'A wide, empty desert sky. A large sun with a moustache rises behind a dune, a small camel carries three cans along the ridge, and a kadhai of bhujia sits on a flame.',
} as const

export const shops = {
  order: { hi: 'दुकान में रखो', en: 'stock it' } satisfies Both,
  title: 'For shops and distributors.',
  body: [
    'A can stands up on the shelf and faces the customer, which is more than a packet has ever managed.',
    'Three flavours, two sizes: 200 g and 100 g. Message us where your shelf is.',
  ],
  picture: 'A long shelf of Chakh-Naa cans runs past both edges of the page, every can facing forward.',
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

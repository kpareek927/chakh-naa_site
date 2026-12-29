import { site, type Both, type Rich } from './site'

/**
 * The words of the homepage, section by section, in the order the page runs.
 *
 * The page is one dictionary entry. सवारी means four things: what is ridden, the one who rides, a procession,
 * and an arrival. The first screen prints the entry, and the sections under it go through the four senses in a
 * dictionary's order: the can, the three flavours, Bikaner and the procession, the shelf and the table. Nothing
 * on the page says so. A section says as little as it can and leaves the rest to its picture.
 *
 * Two kinds of sentence are kept apart here. A fact is something Diksha gave or that has a source: the bhujia is
 * fried in Bikaner, there are three flavours and two weights. The world is the sawari, its two orders and its
 * six posts. It is written as a story and never as a claim about the company. Nothing here gives a price, an
 * ingredient, a shelf life or a date, because none has been set. And nothing says that the cans cannot be bought
 * yet: the fourth sense says they are on their way, and that is all a visitor is told.
 *
 * Koustubh reads the Hindi before launch. The list of Hindi lines is in the design system.
 */

/** A picture's words: its Hindi banner, the English beside it, and one sentence saying what the picture shows. */
type Banner = Both

export const hero = {
  banner: { hi: 'सीधा डालो', en: 'pour it straight' } satisfies Banner,
  title: 'Bhujia that pours.',
  /**
   * The slip beside the title: the word the whole site is built on, set out the way a dictionary sets out a
   * word. The meanings are the ones the Rekhta dictionary gives for सवारी, in a dictionary's order. The fourth
   * is given the way dictionaries give a usage, by the phrase it lives in.
   */
  entry: {
    word: { hi: 'सवारी', en: 'sawari' } satisfies Both,
    kind: 'noun',
    senses: [
      ['what is ridden'],
      ['the one who rides'],
      ['everyone who comes along'],
      [{ hi: 'सवारी आ रही है' }, ': it is on its way'],
    ] satisfies Rich[],
    /** Read out before the four meanings. */
    said: 'The word sawari, and its four meanings.',
  },
  picture:
    'A tiger in a pink turban lies back on a bolster and pours bhujia from a can into its open mouth. Its striped tail runs off both sides of the page. A can of Chakh-Naa stands in front of it.',
  /** The board at the foot of the first screen: what the bhujia is on at the moment. It turns like a cinema's. */
  board: {
    label: { hi: 'अभी', en: 'Now on' } satisfies Both,
    on: [
      { hi: 'पोहा', en: 'poha' },
      { hi: 'चाट', en: 'chaat' },
      { hi: 'खिचड़ी', en: 'khichdi' },
      { hi: 'दही-चावल', en: 'dahi-chawal' },
      { hi: 'उपमा', en: 'upma' },
      { hi: 'भेल', en: 'bhel' },
      { hi: 'कुछ नहीं', en: 'nothing at all' },
    ] satisfies Both[],
    /** Read out in place of the turning board. */
    all: 'It goes on poha, chaat, khichdi, dahi-chawal, upma and bhel, or on nothing at all.',
  },
} as const

export const theCan = {
  banner: { hi: 'निकालो मत', en: 'do not take it out' } satisfies Banner,
  title: 'What it rides in.',
  /** The answer, and the two ribbons that are printed on every label. */
  body: [
    'A can. It carries two orders: ',
    { hi: 'निकालो मत' },
    ', do not take it out, and ',
    { hi: 'सीधा डालो' },
    ', pour it straight.',
  ] satisfies Rich,
  /** A notice pinned under the reading. "की छुट्टी" is what is said of anything that has been let go. */
  notice: { hi: 'रबर बैंड और चम्मच की छुट्टी', en: 'The rubber band and the spoon are excused.' } satisfies Both,
  /** Pen notes tied to the can. One line each. */
  notes: {
    lid: 'opens to pour, shuts after',
    hand: 'one hand is enough',
    foot: 'lives on the table',
  },
  picture: 'A tall can of Chakh-Naa Classic stands against a night sky, with three handwritten notes tied to it.',
} as const

export const flavours = {
  banner: { hi: 'तीन स्वाद', en: 'three flavours' } satisfies Banner,
  title: 'Three ride.',
  choose: 'Choose a flavour',
  /** Before the post of the member who travels with a flavour: "travels with the herald". */
  with: 'travels with',
  /** Before what a flavour goes on. The board on the first screen says the same thing. */
  on: 'Goes on',
  weights: { big: '200 g', small: '100 g' },
} as const

export const bikaner = {
  banner: { hi: 'बीकानेर में बनी', en: 'made in Bikaner' } satisfies Banner,
  title: 'Fried in the town that fried it first.',
  body: [
    // Source for 1877: the popular account, as told in CNN Travel's piece on Bikaneri bhujia and in the
    // Wikipedia article "Bikaneri bhujia". It is told here as the town's own claim, not as a record.
    'Bikaner says it fried the first bhujia in 1877, and nobody has argued.',
    'Ours sets out from the same town.',
  ],
  stamp: { top: 'MADE IN BIKANER', mid: 'बीकानेर' },
  /** A pen note tied to the camel's load: one can of each flavour. */
  note: 'all three aboard',
  picture:
    'A wide, empty desert sky. A large sun with a moustache rises behind a dune, a small camel carries three cans along the ridge, and a kadhai of bhujia sits on a flame.',
} as const

export const sawari = {
  banner: { hi: 'सवारी', en: 'the procession' } satisfies Banner,
  title: 'Everyone who comes along.',
  rail: {
    label: 'The procession, member by member',
    back: { hi: 'पीछे', en: 'Back' } satisfies Both,
    on: { hi: 'आगे', en: 'On' } satisfies Both,
    /** The line is met from its tail, and travelled up to its head. */
    hint: 'from the back of the line to the front',
  },
} as const

export const shops = {
  banner: { hi: 'दुकान में रखो', en: 'stock it' } satisfies Banner,
  title: 'For shops and distributors.',
  body: [
    'A can stands up on the shelf and faces the customer, which is more than a packet has ever managed.',
    'Three flavours, two sizes: 200 g and 100 g. Tell us where your shelf is, and the price list comes to you.',
  ],
  /** A pen note pinned to the cloud. It is the one law of the world that this picture shows. */
  note: 'where it halts, it rains',
  picture:
    'Bhujia falls like rain from a band of dark cloud over a pink city, where a man holds his umbrella upside down to catch it, beside a peacock. In front of the city a stall holds three cans of Chakh-Naa.',
} as const

export const lastStop = {
  title: 'The last stop is your table.',
  lead: [{ hi: site.onItsWay.hi }, ' It is on its way. Tell it where to stop.'] satisfies Rich,
  picture: 'Night. A large steel plate of bhujia, with the last strands of the rain falling onto it.',
  enquiries: {
    title: { hi: 'पूछताछ', en: 'Enquiries' } satisfies Both,
    asked: [
      {
        q: 'When does it reach me?',
        a: 'When it does, the list hears first.',
      },
      {
        q: 'Where will it be sold?',
        a: 'Wherever it is wanted. The sawari is not attached to any one city.',
      },
      {
        q: 'Is the bhujia really from Bikaner?',
        a: 'Yes. Fried in Bikaner. Only the can is new.',
      },
    ],
  },
} as const

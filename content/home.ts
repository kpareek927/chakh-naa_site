import type { Both, Rich } from './site'

/**
 * The words of the homepage, section by section, in the order the page runs.
 *
 * Two kinds of sentence are kept apart here. A fact is something Diksha gave or that has a source: the bhujia is
 * fried in Bikaner, there are three flavours and two weights, the cans are not out yet. The world is the sawari:
 * a procession, its two rules and its cast. It is written as a story and never as a claim about the company.
 * Nothing here gives a price, an ingredient, a shelf life or a date, because none has been set.
 *
 * Koustubh reads the Hindi before launch. The list of Hindi lines is in the design system.
 */

/** A picture's words: its Hindi banner, the English beside it, and one sentence saying what the picture shows. */
type Banner = Both

export const hero = {
  banner: { hi: 'सीधा डालो', en: 'pour it straight' } satisfies Banner,
  title: 'Bhujia that pours.',
  lead: "Bikaner's bhujia, put in a can instead of a packet. Tip it and it pours, onto the poha or straight into your mouth. Stand it up and it stops. The spoon can go back in the drawer.",
  picture:
    'A tiger in a pink turban lies back on a bolster and pours bhujia from a can into its open mouth. Its striped tail runs off both sides of the page. A can of Chakh-Naa stands in front of it.',
  /** The board at the foot of the first screen. The procession's stops are the things bhujia gets poured on. */
  nextStop: {
    label: { hi: 'अगला पड़ाव', en: 'Next stop' } satisfies Both,
    stops: [
      { hi: 'पोहा', en: 'poha' },
      { hi: 'चाट', en: 'chaat' },
      { hi: 'खिचड़ी', en: 'khichdi' },
      { hi: 'दही-चावल', en: 'dahi-chawal' },
      { hi: 'उपमा', en: 'upma' },
      { hi: 'भेल', en: 'bhel' },
    ] satisfies Both[],
    /** Read out in place of the turning board. */
    all: 'The stops on the way: poha, chaat, khichdi, dahi-chawal, upma and bhel.',
  },
} as const

export const theCan = {
  banner: { hi: 'निकालो मत', en: 'do not take it out' } satisfies Banner,
  title: 'Two rules, printed on every can.',
  body: [
    [
      "Bhujia has left Bikaner in a packet for decades, and at every table the packet becomes somebody's problem: torn at one corner, folded over twice, held shut with whatever rubber band the kitchen can spare.",
    ],
    [
      'The can settles it with two rules. ',
      { hi: 'निकालो मत' },
      ': do not take it out. Not into a bowl, not into a steel dabba, not into your palm. ',
      { hi: 'सीधा डालो' },
      ': pour it straight, from the can to wherever it is going. Between them the two rules retire the spoon and the bowl you would have had to wash. They also keep the oil off your phone.',
    ],
  ] satisfies Rich[],
  /** Pen notes tied to the can. One line each. */
  notes: {
    lid: 'opens to pour, shuts after',
    hand: 'one hand is enough',
    foot: 'lives on the table',
    weight: '200 g, or 100 g',
  },
  picture: 'A tall can of Chakh-Naa Classic stands against a night sky, with four handwritten notes tied to it.',
  /** The packet and the can, side by side. */
  ledger: {
    caption: { hi: 'हिसाब', en: 'The account' } satisfies Both,
    packet: { hi: 'पैकेट', en: 'The packet' } satisfies Both,
    can: { hi: 'डिब्बा', en: 'The can' } satisfies Both,
    rows: [
      ['Opened with scissors, or teeth.', 'Opened with a thumb.'],
      ['Shut with a clothes peg and good intentions.', 'Shuts.'],
      ['Emptied into a bowl.', 'Poured.'],
      ['Kept in a cupboard, behind the dal.', 'Kept on the table.'],
    ] satisfies [string, string][],
  },
} as const

export const flavours = {
  banner: { hi: 'तीन स्वाद', en: 'three flavours' } satisfies Banner,
  /** Two sentences, kept apart because each stands on a line of its own. */
  title: ['Three flavours.', 'Each has its rider.'],
  choose: 'Choose a flavour',
  rider: 'Its rider',
  poursOn: 'Pours best on',
  weights: { big: '200 g', small: '100 g' },
  /** Under every flavour, until the goods exist. */
  status: 'Not on sale yet. The first lot is still to be packed.',
} as const

export const bikaner = {
  banner: { hi: 'बीकानेर में बनी', en: 'made in Bikaner' } satisfies Banner,
  title: 'Fried in the town that fried it first.',
  body: [
    // Source for 1877 and Dungar Singh: the popular account, as told in CNN Travel's piece on Bikaneri bhujia
    // and in the Wikipedia article "Bikaneri bhujia". It is told here as a story the town tells, not as a record.
    'The story Bikaner tells is that in 1877 its maharaja, Dungar Singh, asked the palace kitchen for something new to set before his guests, and the kitchen sent out bhujia. The town has been frying it ever since.',
    'Ours is fried there too. We did not move the kadhai. We only changed what the bhujia travels in.',
  ],
  stamp: { top: 'MADE IN BIKANER', mid: 'बीकानेर' },
  /** A pen note tied to the camel. */
  note: 'three cans a trip',
  picture:
    'A wide, empty desert sky. A large sun with a moustache rises behind a dune, a small camel carries three cans along the ridge, and a kadhai of bhujia sits on a flame.',
} as const

export const sawari = {
  banner: { hi: 'सवारी', en: 'the procession' } satisfies Banner,
  title: 'Every can travels in procession.',
  body: [
    'In Rajasthan a sawari is the procession that comes down the street on a festival evening, and it is also whoever is riding in it. Ours set out from Bikaner with a camel, a tiger and two men who have never been introduced.',
    'It stops wherever somebody puts down a plate, which is why it has not yet arrived anywhere for good.',
  ],
  /** The band with the one large face. */
  road: {
    picture:
      'One large face in a striped turban. Its moustache is made of bhujia and runs off both sides of the page, with six small cans riding along it.',
  },
  rail: {
    label: 'The procession, member by member',
    back: { hi: 'पीछे', en: 'Back' } satisfies Both,
    on: { hi: 'आगे', en: 'On' } satisfies Both,
    hint: 'Swipe, or use the arrows',
  },
} as const

export const shops = {
  banner: { hi: 'दुकान में रखो', en: 'stock it' } satisfies Banner,
  title: 'For shops and distributors.',
  body: [
    'A can stands up on the shelf and faces the customer, which is more than a packet has ever managed.',
    'Chakh-Naa comes in three flavours and two sizes, 200 g and 100 g. The first lot is not packed yet. Tell us where your shop is, and the price list will reach you as soon as there is one.',
  ],
  picture: 'Six cans of Chakh-Naa stand in a row on a shelf: Peri Peri, Pudina and Classic, each in 200 g and 100 g.',
} as const

export const lastStop = {
  title: 'The last stop is your table.',
  body: 'The procession ends wherever a plate is put down. Put your name on the list and it will know where to find you.',
  rain: {
    picture:
      'Bhujia falls like rain from a band of dark cloud over a pink city. A man holds his umbrella upside down to catch it, beside a peacock.',
  },
  picture: 'Night. A large steel plate of bhujia, with the last strands of the rain falling onto it.',
  enquiries: {
    title: { hi: 'पूछताछ', en: 'Enquiries' } satisfies Both,
    asked: [
      {
        q: 'When can I buy a can?',
        a: 'Not yet. The first lot is still to be packed. People on the list hear first.',
      },
      {
        q: 'Where will it be sold?',
        a: 'Wherever we can get it to. The procession is not attached to any one city.',
      },
      {
        q: 'What will it cost?',
        a: 'The price is not fixed yet. It will be on this page before the cans are on a shelf.',
      },
      {
        q: 'Is the bhujia really from Bikaner?',
        a: 'Yes. It is fried in Bikaner. Only the can is new.',
      },
    ],
  },
} as const

import type { PieceName } from '@/pictures/register'

/**
 * The Founders page. This is the only place on the site where the founders are named.
 *
 * What is known: there are three, Koustubh, Sameer and Deepanshu, and each is pictured by the character on a
 * label. No roles and no words of their own have been given, so none are written here. `note` is null until a
 * founder supplies a note in his own words; the page then shows a marked gap, never an invented sentence.
 */
export const founders = {
  banner: { hi: 'हम तीन', en: 'the three of us' },
  title: 'The three of us.',
  lead: 'Chakh-Naa is three people and one stubborn idea: that bhujia ought to pour. There are no photographs of us yet, so the label has lent each of us a character.',
  why: {
    title: 'Why a can.',
    body: [
      'Bhujia is the most reached-for thing on the table. It goes on the poha in the morning and beside the tea in the evening, and for decades it has come in a packet that has to be torn, folded, clipped and then hunted for.',
      'We wanted it to stand on the table and pour with one hand. So the bhujia comes from Bikaner, where it has always come from, and the can is being built around it.',
    ],
  },
  people: [
    {
      name: 'Koustubh',
      piece: 'moustache-man',
      can: 'Peri Peri',
      as: 'the man with the moustache',
      picture: 'A man in a striped turban with a moustache made of bhujia: the character on the Peri Peri can.',
      note: null,
    },
    {
      name: 'Sameer',
      piece: 'tiger',
      can: 'Pudina',
      as: 'the tiger',
      picture: 'A tiger in a pink turban pouring a can into its mouth: the character on the Pudina can.',
      note: null,
    },
    {
      name: 'Deepanshu',
      piece: 'umbrella-man',
      can: 'Classic',
      as: 'the man with the umbrella',
      picture: 'A man holding an upturned umbrella full of bhujia: the character on the Classic can.',
      note: null,
    },
  ],
  /** How a founder's line reads: "On the Peri Peri can, as the man with the moustache." */
  on: (can: string, as: string) => `On the ${can} can, as ${as}.`,
  /** Shown where a founder's own note will go. */
  gap: (name: string) => `${name}'s own note goes here.`,
  close: {
    title: 'A can for your table, or for your shelf?',
    body: 'The first lot is not packed yet. Put your name down and you will hear when it is.',
  },
} as const satisfies {
  banner: { hi: string; en: string }
  title: string
  lead: string
  why: { title: string; body: readonly string[] }
  people: readonly { name: string; piece: PieceName; can: string; as: string; picture: string; note: string | null }[]
  on: (can: string, as: string) => string
  gap: (name: string) => string
  close: { title: string; body: string }
}

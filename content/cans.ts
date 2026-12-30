import type { PieceName } from '@/pictures/register'
import type { Both } from './site'

/**
 * The three flavours. Each can is one scene from its own label, and in each scene something ordinary has turned
 * out to be bhujia. That is the whole world of the site: nobody says "everything here is bhujia", the three
 * scenes say it one after another.
 *
 * `scene` is what the label shows, said flat. `note` is what the flavour's name promises and nothing more exact:
 * nobody has tasted from a can yet. Rewrite the notes from the first real batch. Prices, ingredients and
 * nutrition are not set.
 */
export const cans = [
  {
    id: 'peri-peri',
    name: { hi: 'पेरी पेरी', en: 'Peri Peri' },
    big: 'can-peri-peri-200g',
    small: 'can-peri-peri-100g',
    scene: 'The moustache is bhujia.',
    lore: 'He was asked to trim it once.',
    note: 'The hot one.',
    picture: 'A man in a striped turban looks sideways over a moustache made of bhujia. It curls far past both of his ears.',
  },
  {
    id: 'pudina',
    name: { hi: 'पुदीना', en: 'Pudina' },
    big: 'can-pudina-200g',
    small: 'can-pudina-100g',
    scene: 'The tiger drinks bhujia.',
    lore: 'He was offered a spoon once.',
    note: 'Mint, with a cool edge.',
    picture: 'A tiger in a pink turban lies back on a bolster and pours bhujia from a can straight into its open mouth.',
  },
  {
    id: 'classic',
    name: { hi: 'क्लासिक', en: 'Classic' },
    big: 'can-classic-200g',
    small: 'can-classic-100g',
    scene: 'The rain is bhujia.',
    lore: 'He was told it never rains in Bikaner.',
    note: 'The way Bikaner fries it.',
    picture:
      'Bhujia falls like rain from a dark cloud over a pink city. A man holds his umbrella upside down to catch it, and a peacock watches.',
  },
] as const satisfies readonly {
  id: string
  name: Both
  big: PieceName
  small: PieceName
  scene: string
  /** One thing that happened to the figure on the label, which the picture does not show. Diksha chose this voice on 30 December 2026. */
  lore: string
  note: string
  picture: string
}[]

export type CanId = (typeof cans)[number]['id']

/** The two weights every flavour comes in. */
export const weights = { big: '200 g', small: '100 g', both: '200 g and 100 g' } as const

export const canWords = {
  /** What a picture of a can is called for someone who cannot see it. */
  label: (name: string, weight: string) => `A can of Chakh-Naa ${name}, ${weight}`,
} as const

import type { PieceName } from '@/pictures/register'
import type { MemberId } from './cast'
import type { Both } from './site'

/**
 * The three flavours. A name, two weights, the member of the retinue who travels with it, a note on how it eats
 * and what it goes on.
 *
 * The notes were written before anyone had a can to taste from: they describe what the flavour's name promises
 * and nothing more exact. Rewrite them from the first real batch. Prices, ingredients and nutrition are not set.
 */
export const cans = [
  {
    id: 'peri-peri',
    name: { hi: 'पेरी पेरी', en: 'Peri Peri' },
    big: 'can-peri-peri-200g',
    small: 'can-peri-peri-100g',
    escort: 'moustache',
    note: 'The hot one. The heat arrives politely and declines to leave.',
    on: 'dahi-chawal, bhel',
  },
  {
    id: 'pudina',
    name: { hi: 'पुदीना', en: 'Pudina' },
    big: 'can-pudina-200g',
    small: 'can-pudina-100g',
    escort: 'tiger',
    note: 'Mint, with a cool edge. The next handful starts to look like a sensible decision.',
    on: 'chaat, khichdi, a cut cucumber',
  },
  {
    id: 'classic',
    name: { hi: 'क्लासिक', en: 'Classic' },
    big: 'can-classic-200g',
    small: 'can-classic-100g',
    escort: 'umbrella',
    note: 'Bhujia the way Bikaner fries it, before anybody thought to improve it.',
    on: 'poha, upma, or nothing at all',
  },
] as const satisfies readonly {
  id: string
  name: Both
  big: PieceName
  small: PieceName
  escort: MemberId
  note: string
  on: string
}[]

export type CanId = (typeof cans)[number]['id']

export const canWords = {
  /** What a picture of a can is called for someone who cannot see it. */
  label: (name: string, weight: string) => `A can of Chakh-Naa ${name}, ${weight}`,
} as const

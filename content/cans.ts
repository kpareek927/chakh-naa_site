import type { PieceName } from '@/pictures/register'
import type { Both } from './site'

/**
 * The three flavours. A name, two weights, the character who rides with it, and a note on how it eats.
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
    note: 'The hot one. The heat arrives politely and then declines to leave. Its rider is the man with the moustache, who heads the procession and looks at nobody.',
    on: 'dahi-chawal, bhel, and anything that was being too well behaved',
  },
  {
    id: 'pudina',
    name: { hi: 'पुदीना', en: 'Pudina' },
    big: 'can-pudina-200g',
    small: 'can-pudina-100g',
    note: 'Mint, with a cool edge that makes the next handful look like a sensible decision. The tiger rides with this one, on his back, pouring without looking.',
    on: 'chaat, khichdi, a cut cucumber',
  },
  {
    id: 'classic',
    name: { hi: 'क्लासिक', en: 'Classic' },
    big: 'can-classic-200g',
    small: 'can-classic-100g',
    note: 'The plain one: bhujia the way Bikaner fries it, before anybody thought to improve it. The other two are measured against it. Its rider carries his umbrella upside down, to catch what falls.',
    on: 'poha, upma, or nothing at all',
  },
] as const satisfies readonly { id: string; name: Both; big: PieceName; small: PieceName; note: string; on: string }[]

export type CanId = (typeof cans)[number]['id']

export const canWords = {
  /** What a picture of a can is called for someone who cannot see it. */
  label: (name: string, weight: string) => `A can of Chakh-Naa ${name}, ${weight}`,
} as const

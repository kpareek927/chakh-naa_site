import type { PieceName } from '@/pictures/register'

/** The three flavours. Names and weights only: prices, ingredients and nutrition are not set yet. */
export const cans = [
  { id: 'peri-peri', name: 'Peri Peri', big: 'can-peri-peri-200g', small: 'can-peri-peri-100g' },
  { id: 'pudina', name: 'Pudina', big: 'can-pudina-200g', small: 'can-pudina-100g' },
  { id: 'classic', name: 'Classic', big: 'can-classic-200g', small: 'can-classic-100g' },
] as const satisfies readonly { id: string; name: string; big: PieceName; small: PieceName }[]

export type CanId = (typeof cans)[number]['id']

export const canWords = {
  weights: 'In cans of 200\u00A0g and 100\u00A0g.',
  label: (name: string) => `${name}, 200 g can`,
} as const

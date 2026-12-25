import type { PieceName } from '@/pictures/register'

/** The three founders, each pictured by the character on a label. Names only: no roles have been given. */
export const founders = {
  title: { hi: 'हम तीन', en: 'The three of us' },
  line: 'Chakh-Naa has three founders. Each one is on a can.',
  people: [
    { name: 'Koustubh', piece: 'moustache-man', on: 'Peri Peri' },
    { name: 'Sameer', piece: 'tiger', on: 'Pudina' },
    { name: 'Deepanshu', piece: 'umbrella-man', on: 'Classic' },
  ],
} as const satisfies {
  title: { hi: string; en: string }
  line: string
  people: readonly { name: string; piece: PieceName; on: string }[]
}

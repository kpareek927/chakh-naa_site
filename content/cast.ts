import type { Both } from './site'

/**
 * The cast of the sawari: the figures drawn on the labels, written up as members of a procession. This is the
 * site's world. None of it is about a real person: the founders have a page of their own, and their names appear
 * nowhere else. `with` is the flavour a member rides with, where it has one.
 */
export const cast = {
  /** Heads the procession. He has the band with the large face to himself. */
  moustache: {
    name: { hi: 'मूँछ वाले', en: 'The man with the moustache' },
    with: 'Peri Peri',
    text: 'Heads the procession. The moustache is bhujia from end to end and long enough for the cans to ride on. He has not blinked since Bikaner.',
    picture: 'A man in a striped turban whose moustache is made of bhujia.',
  },
  /** The rest, in the order they pass. */
  rail: [
    {
      id: 'tiger',
      name: { hi: 'बाघ', en: 'The tiger' },
      with: 'Pudina',
      text: 'The only member excused from walking, on account of the bolster. He pours without looking and has not missed yet.',
      picture: 'A tiger in a pink turban, lying on its back against a bolster and pouring a can into its mouth.',
    },
    {
      id: 'umbrella',
      name: { hi: 'छाते वाले', en: 'The man with the umbrella' },
      with: 'Classic',
      text: 'Carries his umbrella upside down. Where he comes from it rains bhujia, and he thinks it wasteful to keep it off.',
      picture: 'A man in a pink turban holding an upturned umbrella heaped with bhujia.',
    },
    {
      id: 'camel',
      name: { hi: 'ऊँट', en: 'The camel' },
      with: null,
      text: 'Freight. Three cans a trip, one of each, and no opinion on any of them.',
      picture: 'A camel with three cans strapped to its back.',
    },
    {
      id: 'fish',
      name: { hi: 'मछली', en: 'The fish' },
      with: null,
      text: 'Swim along the bottom edge of every label. Nobody has said which river.',
      picture: 'Three painted fish, swimming in a line.',
    },
    {
      id: 'sun',
      name: { hi: 'सूरज', en: 'The sun' },
      with: null,
      text: 'Rises over Bikaner wearing a moustache. The procession has agreed not to mention it.',
      picture: 'A large sun with a face and a curled moustache.',
    },
  ],
  ridesWith: 'rides with',
} as const satisfies {
  moustache: Member
  rail: readonly (Member & { id: string })[]
  ridesWith: string
}

type Member = { name: Both; with: string | null; text: string; picture: string }

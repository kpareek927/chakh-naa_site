import type { Both } from './site'

/**
 * The retinue of the sawari: the figures drawn on the labels, each written up as the holder of a post in a
 * procession. This is the site's world. None of it is about a real person: the founders have a page of their
 * own, and their names appear nowhere else.
 *
 * Every member is entered the same way: a name, a post, the flavour it travels with where it has one, and one
 * line. Nobody has a section, a band or a size to himself. The order here is the order a visitor meets them
 * in, from the back of the line to the front. The order of march, front to back, is the reverse.
 *
 * What stands behind three of the posts. The fish: Mughal emperors gave their highest allies a fish standard,
 * the Mahi Maratib, to be carried in procession; the maharajas of Bikaner held one, and Junagarh Fort shows it
 * (Live History India, "The Rohu Fish & the Mughals"). The tiger: the brand's name is inside his post, चख. The
 * man with the umbrella: Morton Salt's umbrella girl of 1914 keeps the rain off while her salt pours; he turns
 * the umbrella over and keeps the rain.
 */
export const cast = {
  members: [
    {
      id: 'tiger',
      name: { hi: 'बाघ', en: 'The tiger' },
      post: { hi: 'चखने वाला', en: 'Taster' },
      with: 'Pudina',
      text: 'Appointed himself. Tastes lying down and has sent nothing back.',
      picture: 'A tiger in a pink turban, lying on its back against a bolster and pouring a can into its mouth.',
    },
    {
      id: 'umbrella',
      name: { hi: 'छाते वाले', en: 'The man with the umbrella' },
      post: { hi: 'बरसात', en: 'Rain' },
      with: 'Classic',
      text: 'Holds it the wrong way up. It fills faster.',
      picture: 'A man in a pink turban holding an upturned umbrella heaped with bhujia.',
    },
    {
      id: 'camel',
      name: { hi: 'ऊँट', en: 'The camel' },
      post: { hi: 'सवारी', en: 'Mount' },
      with: null,
      text: 'Carries all three and sets the pace. The pace is not discussed.',
      picture: 'A camel with three cans strapped to its back.',
    },
    {
      id: 'moustache',
      name: { hi: 'मूँछ वाले', en: 'The man with the moustache' },
      post: { hi: 'नक़ीब', en: 'Herald' },
      with: 'Peri Peri',
      text: 'Says nothing. The turban does the announcing.',
      picture: 'A man whose striped turban reads BHUJIA and whose moustache is made of bhujia.',
    },
    {
      id: 'fish',
      name: { hi: 'मछली', en: 'The fish' },
      post: { hi: 'निशान', en: 'Standard' },
      with: null,
      text: 'Go in front. The fort at Bikaner still keeps a fish for the purpose.',
      picture: 'Three painted fish, swimming in a line.',
    },
    {
      id: 'sun',
      name: { hi: 'सूरज', en: 'The sun' },
      post: { hi: 'घड़ी', en: 'Clock' },
      with: null,
      text: "Keeps the time. Wears the herald's moustache, or the herald wears his.",
      picture: 'A large sun with a face and a curled moustache.',
    },
  ],
  /** Before a flavour: "with Pudina". */
  with: 'with',
} as const satisfies { members: readonly Member[]; with: string }

type Member = { id: string; name: Both; post: Both; with: string | null; text: string; picture: string }

export type MemberId = (typeof cast.members)[number]['id']

/** A member's post, for a line elsewhere on the site that names the post and not the member. */
export function postOf(id: MemberId): Both {
  return cast.members.find((member) => member.id === id)!.post
}
